/* ==========================================================================
   quote.js — THE single source of truth for pricing.
   No other file may re-implement these calculations.

   window.SmartQuote = {
     lines(config), totals(config), needsHub(config), hubDevice(config),
     sceneSummary(config), roomSubtotal(config, roomId), format(value)
   }
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;

  function money(v) {
    var n = Math.round(Number(v) || 0);
    return C.currency + n.toLocaleString("en-IN");
  }

  function deviceById(id) {
    for (var i = 0; i < DEVICES.length; i++) if (DEVICES[i].id === id) return DEVICES[i];
    return null;
  }

  function roomById(id) {
    for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i];
    return null;
  }

  /* Normalised config: { rooms: [ { id, items: [ { id, qty } ] } ] } */
  function normalise(config) {
    var out = { rooms: [] };
    if (!config || !Array.isArray(config.rooms)) return out;
    config.rooms.forEach(function (room) {
      var meta = roomById(room && room.id);
      if (!meta) return;
      var items = [];
      if (room.items && room.items.length) {
        room.items.forEach(function (item) {
          var d = deviceById(item && item.id);
          if (!d) return;
          var qty = parseInt(item.qty, 10);
          if (!qty || qty < 1) return;
          qty = Math.min(qty, C.limits.maxQtyPerDevice);
          var existing = null;
          for (var k = 0; k < items.length; k++) if (items[k].id === d.id) existing = items[k];
          if (existing) existing.qty = Math.min(existing.qty + qty, C.limits.maxQtyPerDevice);
          else items.push({ id: d.id, qty: qty });
        });
      }
      out.rooms.push({ id: meta.id, items: items });
    });
    return out;
  }

  function allItems(config) {
    var n = normalise(config), map = {}, order = [];
    n.rooms.forEach(function (room) {
      room.items.forEach(function (item) {
        if (!map[item.id]) { map[item.id] = { id: item.id, qty: 0 }; order.push(item.id); }
        map[item.id].qty += item.qty;
      });
    });
    return order.map(function (id) { return map[id]; });
  }

  function deviceCount(config) {
    return allItems(config).reduce(function (s, i) { return s + i.qty; }, 0);
  }

  function roomCount(config) {
    var n = normalise(config);
    return n.rooms.filter(function (r) { return r.items.length > 0; }).length;
  }

  function needsHub(config) {
    var items = allItems(config);
    if (!items.length) return false;
    var hasHub = items.some(function (i) {
      var d = deviceById(i.id);
      return d && d.category === "hub";
    });
    if (hasHub) return false;
    return items.some(function (i) {
      var d = deviceById(i.id);
      return d && d.needsHub;
    });
  }

  function hubDevice(config) {
    var items = allItems(config);
    var zigbeeHubs = items.filter(function (i) {
      var d = deviceById(i.id);
      return d && d.category === "hub" && d.protocol === "zigbee";
    });
    if (zigbeeHubs.length) return deviceById(zigbeeHubs[0].id);
    var anyHub = items.filter(function (i) {
      var d = deviceById(i.id);
      return d && d.category === "hub";
    });
    if (anyHub.length) return deviceById(anyHub[0].id);
    return deviceById("hub-gateway");
  }

  /* Build priced line items grouped by category. */
  function lines(config) {
    var devices = [], installation = [], hub = [], extras = [];
    var hubSetupCharged = false;
    var curtainUnits = 0;
    var curtainFee = 0;

    allItems(config).forEach(function (item) {
      var d = deviceById(item.id);
      if (!d) return;
      var line = {
        id: d.id,
        name: d.name,
        qty: item.qty,
        unitPrice: d.price,
        amount: d.price * item.qty,
        unit: d.unit,
        category: d.category
      };

      if (d.category === "hub") {
        devices.push(line);
        if (!hubSetupCharged) {
          hub.push({ id: "hub-setup", name: "Hub pairing and scene programming", qty: 1, amount: C.install.hubSetup });
          hubSetupCharged = true;
        }
        return;
      }

      devices.push(line);

      if (d.category === "curtain") {
        curtainUnits += item.qty;
        curtainFee += (d.installFee != null ? d.installFee : C.install.curtainMotorPerUnit) * item.qty;
        return;
      }

      var fee = d.installFee != null ? d.installFee : C.install.perPoint;
      installation.push({
        id: d.id,
        name: d.name,
        qty: item.qty,
        unitPrice: fee,
        amount: fee * item.qty
      });
    });

    if (curtainUnits > 0) {
      installation.push({
        id: "curtain-install",
        name: "Curtain motor fitting and calibration",
        qty: curtainUnits,
        unitPrice: Math.round(curtainFee / curtainUnits),
        amount: curtainFee
      });
    }

    if (installation.length && C.install.minimumJob > 0) {
      var installSum = installation.reduce(function (s, l) { return s + l.amount; }, 0);
      if (installSum < C.install.minimumJob) {
        extras.push({
          id: "minimum-job",
          name: "Minimum job adjustment",
          qty: 1,
          amount: C.install.minimumJob - installSum
        });
      }
    }

    return {
      devices: devices,
      installation: installation,
      hub: hub,
      extras: extras
    };
  }

  function totals(config) {
    var l = lines(config);
    var deviceTotal = l.devices.reduce(function (s, x) { return s + x.amount; }, 0);
    var installTotal = l.installation.reduce(function (s, x) { return s + x.amount; }, 0);
    var hubTotal = l.hub.reduce(function (s, x) { return s + x.amount; }, 0);
    var extrasTotal = l.extras.reduce(function (s, x) { return s + x.amount; }, 0);
    var subtotal = deviceTotal + installTotal + hubTotal + extrasTotal;
    var surveyFee = C.install.surveyFee || 0;
    var total = subtotal + surveyFee;
    var count = deviceCount(config);

    return {
      deviceTotal: deviceTotal,
      installTotal: installTotal,
      hubTotal: hubTotal,
      extrasTotal: extrasTotal,
      subtotal: subtotal,
      surveyFee: surveyFee,
      total: total,
      deviceCount: count,
      roomCount: roomCount(config),
      belowMinimum: count > 0 && installTotal < C.install.minimumJob,
      minimalNote: count > 0 && total < C.install.minimumJob
    };
  }

  function roomSubtotal(config, roomId) {
    var n = normalise(config);
    var total = 0;
    n.rooms.forEach(function (room) {
      if (room.id !== roomId) return;
      room.items.forEach(function (item) {
        var d = deviceById(item.id);
        if (d) total += d.price * item.qty;
      });
    });
    return total;
  }

  /* Plain-language scene capabilities based on what is actually selected. */
  function sceneSummary(config) {
    var items = allItems(config);
    var hooks = {};
    items.forEach(function (item) {
      var d = deviceById(item.id);
      if (!d) return;
      (d.sceneHooks || []).forEach(function (h) { hooks[h] = true; });
    });

    var out = [];
    if (hooks["brightness"] || hooks["on-off"]) {
      out.push("Switch lights on a schedule, and dim them for evening scenes.");
    }
    if (hooks["open-close"]) {
      out.push("Open and close curtains at sunrise, sunset or with one button.");
    }
    if (hooks["motion"]) {
      out.push("Turn on a light when someone walks past, and off again after a delay.");
    }
    if (hooks["away"]) {
      out.push("One 'Away' button that switches off what you choose and arms sensors.");
    }
    if (hooks["climate"]) {
      out.push("Set the AC temperature as part of a scene or a daily schedule.");
    }
    if (hooks["alert"]) {
      out.push("Get a phone notification when a door, leak or smoke sensor trips.");
    }
    if (hooks["camera"]) {
      out.push("Put cameras into a recording mode when nobody is home.");
    }
    if (hooks["lock"]) {
      out.push("Lock the main door from a scene and keep a log of openings.");
    }
    if (!out.length) {
      out.push("Add a device to see what your setup can do.");
    }
    return out;
  }

  window.SmartQuote = {
    lines: lines,
    totals: totals,
    needsHub: needsHub,
    hubDevice: hubDevice,
    sceneSummary: sceneSummary,
    roomSubtotal: roomSubtotal,
    normalise: normalise,
    allItems: allItems,
    deviceById: deviceById,
    roomById: roomById,
    deviceCount: deviceCount,
    roomCount: roomCount,
    format: money
  };
})();
