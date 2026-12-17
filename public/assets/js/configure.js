/* ==========================================================================
   configure.js — room configurator UI + live quote.
   All pricing comes from SmartQuote. All state comes from Smart (store.js).
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;
  var esc = Smart.esc;
  var money = SmartQuote.format;

  var lastTotal = 0;
  var firstPaint = true;
  var restoredBanner = null;

  /* ---------- helpers ---------- */
  function roomById(id) { return SmartQuote.roomById(id); }
  function deviceById(id) { return SmartQuote.deviceById(id); }

  function protocolLabel(id) {
    var p = PROTOCOLS.filter(function (x) { return x.id === id; })[0];
    return p ? p.name : id;
  }

  function configOf() { return Smart.sanitise(Smart.configData); }

  /* ---------- rooms list ---------- */
  function deviceRow(roomId, item) {
    var d = deviceById(item.id);
    if (!d) return "";
    var subtotal = d.price * item.qty;
    var atMax = item.qty >= C.limits.maxQtyPerDevice;
    return '<div class="dev-row" data-row="' + d.id + '">' +
      '<div class="dr-thumb"><img src="' + d.image + '" alt="" width="42" height="42" loading="lazy" data-fallback="/assets/img/fallback.svg"></div>' +
      '<div class="dr-main">' +
      '<div class="dr-name">' + esc(d.name) + '</div>' +
      '<div class="dr-meta"><span>' + esc(protocolLabel(d.protocol)) + '</span>' +
      (d.needsHub ? '<span class="warn">needs hub</span>' : '') +
      '<span>' + money(d.price) + ' ea</span></div>' +
      '</div>' +
      '<div class="dr-price">' + money(subtotal) + '</div>' +
      '<div class="stepper" role="group" aria-label="Quantity for ' + esc(d.name) + '">' +
      '<button type="button" data-set-qty="' + d.id + '" data-room="' + roomId + '" data-delta="-1" aria-label="Decrease ' + esc(d.name) + '"><i data-lucide="minus"></i></button>' +
      '<span class="qty" aria-live="polite">' + item.qty + '</span>' +
      '<button type="button" data-set-qty="' + d.id + '" data-room="' + roomId + '" data-delta="1" aria-label="Increase ' + esc(d.name) + '"' + (atMax ? ' disabled aria-disabled="true"' : '') + '><i data-lucide="plus"></i></button>' +
      '</div>' +
      '<button class="dr-remove" type="button" data-remove-device="' + d.id + '" data-room="' + roomId + '" aria-label="Remove ' + esc(d.name) + '"><i data-lucide="x"></i></button>' +
      '</div>';
  }

  function roomPanel(room, cfgRoom, index) {
    var items = (cfgRoom && cfgRoom.items) || [];
    var subtotal = SmartQuote.roomSubtotal({ rooms: [cfgRoom || { id: room.id, items: [] }] }, room.id);
    var missing = room.suggested.filter(function (id) {
      return !items.some(function (i) { return i.id === id; });
    });

    return '<section class="room-panel" data-room-panel="' + room.id + '">' +
      '<header class="rp-head">' +
      '<span class="rp-icon" aria-hidden="true"><i data-lucide="' + room.icon + '"></i></span>' +
      '<div style="min-width:0">' +
      '<div class="rp-title">' + esc(room.name) + '</div>' +
      '<div class="rp-sub">' + items.length + ' device type' + (items.length === 1 ? '' : 's') + ' · ' + (index + 1) + ' of ' + C.limits.maxRooms + '</div>' +
      '</div>' +
      '<div class="rp-total">' + money(subtotal) + '<small>devices</small></div>' +
      '<button class="dr-remove" type="button" data-remove-room="' + room.id + '" aria-label="Remove ' + esc(room.name) + ' from plan" title="Remove room"><i data-lucide="trash-2"></i></button>' +
      '</header>' +
      '<div class="rp-body">' +
      (items.length ? items.map(function (i) { return deviceRow(room.id, i); }).join("")
        : '<p style="font-size:.78rem;color:var(--muted);padding:10px 10px 4px">No devices in this room yet. Add the suggested set or pick individual devices below.</p>') +
      (missing.length ? '<div class="suggest-box">' +
        '<div class="sb-top"><i data-lucide="sparkles"></i><span>Suggested for a ' + esc(room.name.toLowerCase()) + '</span></div>' +
        '<div class="suggest-chips">' +
        missing.slice(0, 4).map(function (id) {
          var d = deviceById(id);
          return '<button class="suggest-chip" type="button" data-add-device="' + id + '" data-room="' + room.id + '"><i data-lucide="plus"></i>' + esc(d.name) + '</button>';
        }).join("") +
        (missing.length > 1 ? '<button class="suggest-chip" type="button" data-add-suggested="' + room.id + '"><i data-lucide="plus-circle"></i>Add all suggested</button>' : '') +
        '</div></div>' : '') +
      '</div></section>';
  }

  function renderRooms() {
    var host = document.getElementById("roomsHost");
    var cfg = configOf();
    var roomsHTML = cfg.rooms.map(function (r, i) {
      var meta = roomById(r.id);
      if (!meta) return "";
      return roomPanel(meta, r, i);
    }).join("");

    if (!cfg.rooms.length) {
      host.innerHTML = emptyStateHTML();
      Smart.icons();
      return;
    }

    host.innerHTML = roomsHTML;
    Smart.icons();
    Smart.initImageFade(host);
  }

  function emptyStateHTML() {
    var presets = [
      { id: "living", label: "Living room", devices: ["sw-2gang", "dimmer-1gang", "hub-gateway"] },
      { id: "bedroom", label: "Bedroom", devices: ["sw-2gang", "curtain-motor"] },
      { id: "whole", label: "Whole flat", devices: ["hub-gateway", "sw-2gang", "dimmer-1gang", "curtain-motor", "motion-sensor", "ac-controller"] }
    ];
    return '<div class="empty-state" style="text-align:left;justify-items:start;padding:clamp(20px,3vw,32px)">' +
      '<span class="empty-icon"><i data-lucide="layout-panel-left"></i></span>' +
      '<h3>Your plan is empty</h3>' +
      '<p style="text-align:left">Add a room to begin, or start from one of these presets. You can change every device afterwards — nothing here is a commitment.</p>' +
      '<div style="display:grid;gap:8px;width:100%;margin-top:6px">' +
      presets.map(function (p) {
        return '<button class="radio-card" type="button" data-preset="' + p.id + '" style="width:100%;text-align:left">' +
          '<span style="flex:1;display:grid;gap:2px"><span class="rc-title">' + esc(p.label) + '</span>' +
          '<span class="rc-desc">' + p.devices.length + ' devices</span></span>' +
          '<span class="rc-fee">→</span></button>';
      }).join("") +
      '</div>' +
      '<p style="font-size:.7rem;color:var(--muted)">Pricing is indicative and shown as you build.</p>' +
      '</div>';
  }

  /* ---------- add-room bar ---------- */
  function renderAddRoom() {
    var bar = document.getElementById("addRoomBar");
    var counter = document.getElementById("roomCounter");
    var limitNote = document.getElementById("roomLimitNote");
    var cfg = configOf();
    var used = cfg.rooms.map(function (r) { return r.id; });
    var remaining = C.limits.maxRooms - used.length;

    bar.innerHTML = ROOMS.map(function (room) {
      var already = used.indexOf(room.id) !== -1;
      return '<button class="add-room-btn" type="button" data-add-room="' + room.id + '"' +
        (already ? ' disabled aria-disabled="true" title="Already in your plan"' : (remaining <= 0 ? ' disabled aria-disabled="true" title="Room limit reached"' : '')) + '>' +
        '<i data-lucide="' + (already ? "check" : "plus") + '"></i>' + esc(room.name) + '</button>';
    }).join("");

    if (counter) counter.textContent = cfg.rooms.length + " / " + C.limits.maxRooms + " rooms";
    if (limitNote) {
      limitNote.hidden = remaining > 0;
      limitNote.style.display = remaining > 0 ? "none" : "flex";
    }
    var limitRooms = document.getElementById("limitRooms");
    if (limitRooms) limitRooms.textContent = C.limits.maxRooms;
    Smart.icons();
  }

  /* ---------- quote sheet ---------- */
  function lineHTML(label, value, id, zero) {
    return '<div class="qs-line' + (zero ? " is-zero" : "") + '"' + (id ? ' data-line="' + id + '"' : '') + '>' +
      '<span class="lbl">' + esc(label) + '</span><span class="val">' + value + '</span></div>';
  }

  function renderQuote() {
    var host = document.getElementById("quoteHost");
    var cfg = configOf();
    var t = SmartQuote.totals(cfg);
    var l = SmartQuote.lines(cfg);
    var hubMissing = SmartQuote.needsHub(cfg);
    var hubDevice = SmartQuote.hubDevice(cfg);
    var atCap = cfg.rooms.length >= C.limits.maxRooms;

    var deviceLines = l.devices.length
      ? '<div class="qs-group"><div class="qs-group-title">Devices</div>' +
        l.devices.map(function (x) {
          return lineHTML(x.name + " ×" + x.qty, money(x.amount), "d-" + x.id, false);
        }).join("") + "</div>"
      : '<p style="font-size:.78rem;color:var(--muted)">No devices yet — add a room to start.</p>';

    var installLines = (l.installation.length || l.hub.length || l.extras.length)
      ? '<div class="qs-group"><div class="qs-group-title">Installation</div>' +
        l.installation.map(function (x) {
          return lineHTML(x.name + " ×" + x.qty, money(x.amount), "i-" + x.id, false);
        }).join("") +
        l.hub.map(function (x) {
          return lineHTML(x.name, money(x.amount), "h-" + x.id, false);
        }).join("") +
        l.extras.map(function (x) {
          return lineHTML(x.name, money(x.amount), "e-" + x.id, false);
        }).join("") +
        "</div>"
      : "";

    host.innerHTML = '<div class="quote-sheet">' +
      '<div class="qs-head">' +
      '<span class="empty-icon" style="width:28px;height:28px;border-radius:7px" aria-hidden="true"><i data-lucide="receipt-text"></i></span>' +
      '<div><div style="font-size:.86rem;font-weight:600">Indicative quote</div>' +
      '<div class="mono" style="font-size:.58rem">LIVE · NOT A FINAL PRICE</div></div>' +
      '<span class="mono" id="quoteRef">' + esc(C.refPrefix) + '-DRAFT</span>' +
      '</div>' +
      '<div class="qs-body">' +
      '<div class="qs-counts">' +
      '<span class="chip"><i data-lucide="layout-grid"></i>' + t.roomCount + ' room' + (t.roomCount === 1 ? '' : 's') + '</span>' +
      '<span class="chip"><i data-lucide="cpu"></i>' + t.deviceCount + ' device' + (t.deviceCount === 1 ? '' : 's') + '</span>' +
      '</div>' +
      (hubMissing ? '<div class="hub-warn" role="status">' +
        '<div class="hw-top"><i data-lucide="triangle-alert"></i>' +
        '<span>This setup needs a hub. Zigbee devices cannot connect without one.</span></div>' +
        '<button class="btn btn--primary btn--sm" type="button" data-add-hub="' + hubDevice.id + '">Add ' + esc(hubDevice.name) + ' · ' + money(hubDevice.price) + '</button>' +
        '<span style="font-size:.66rem;color:var(--muted)">Or we can include one at the site visit.</span>' +
        '</div>' : '') +
      deviceLines +
      installLines +
      '<div class="qs-sum">' +
      lineHTML("Devices", money(t.deviceTotal), "sum-devices", false) +
      lineHTML("Installation", money(t.installTotal), "sum-install", t.installTotal === 0) +
      lineHTML("Hub setup", money(t.hubTotal), "sum-hub", t.hubTotal === 0) +
      lineHTML("Survey fee (inside covered zones)", t.surveyFee === 0 ? "Free" : money(t.surveyFee), "sum-survey", false) +
      '<div class="qs-total"><span class="tl">Indicative total<br><span style="font-size:.62rem">incl. estimated installation</span></span>' +
      '<span class="tv" id="quoteTotal">' + money(t.total) + '</span></div>' +
      '</div>' +
      (t.minimalNote ? '<div class="min-note"><i data-lucide="info"></i>' +
        '<span>Minimum job ' + money(C.install.minimumJob) + '. Your quote will be adjusted at the site visit — we never hide the minimum.</span></div>' : '') +
      '</div>' +
      '<div class="qs-foot">' +
      '<div class="qs-actions">' +
      '<a class="btn btn--primary btn--block" href="/book"><i data-lucide="calendar-check"></i> Book a site visit</a>' +
      '<button class="btn btn--ghost btn--block" type="button" data-send-wa><i data-lucide="message-circle"></i> Send this setup on WhatsApp</button>' +
      '<div style="display:flex;gap:8px">' +
      '<button class="btn btn--quiet btn--sm" type="button" data-save style="flex:1"><i data-lucide="hard-drive-download"></i> Save</button>' +
      '<button class="btn btn--quiet btn--sm" type="button" data-print style="flex:1"><i data-lucide="printer"></i> Print</button>' +
      '<button class="btn btn--quiet btn--sm" type="button" data-clear style="flex:1"><i data-lucide="rotate-ccw"></i> Clear</button>' +
      '</div>' +
      '</div>' +
      '<p class="qs-note">Survey is free inside ' + esc(C.zones.covered.slice(0, 4).join(", ")) + ' and other covered areas. Outside zones: ' + money(C.zones.visitFeeOutside) + ' visit fee. Nothing is charged on this page.</p>' +
      '</div></div>' +
      (atCap ? '<p style="font-size:.68rem;color:var(--accent);margin-top:8px;display:flex;gap:6px"><i data-lucide="info" style="width:12px;height:12px;flex:none;margin-top:2px"></i>Room limit reached (' + C.limits.maxRooms + '). This is a plan-size limit, not a technical one.</p>' : '');

    Smart.icons();

    var totalEl = document.getElementById("quoteTotal");
    if (totalEl && !firstPaint && t.total !== lastTotal) {
      Smart.countUp(totalEl, lastTotal, t.total, money, 520);
    } else if (totalEl) {
      totalEl.textContent = money(t.total);
    }
    lastTotal = t.total;
    firstPaint = false;

    var refEl = document.getElementById("quoteRef");
    if (refEl && !refEl.dataset.fixed) refEl.textContent = Smart.referenceId();

    var mbMeta = document.getElementById("mbMeta");
    var mbTotal = document.getElementById("mbTotal");
    if (mbMeta) mbMeta.textContent = t.roomCount + " room" + (t.roomCount === 1 ? "" : "s") + " · " + t.deviceCount + " device" + (t.deviceCount === 1 ? "" : "s");
    if (mbTotal) mbTotal.textContent = money(t.total);
  }

  /* ---------- scene summary ---------- */
  function renderSceneSummary() {
    var host = document.getElementById("sceneSummary");
    var cfg = configOf();
    var items = SmartQuote.sceneSummary(cfg);
    var t = SmartQuote.totals(cfg);
    host.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:2px">' +
      '<span class="eyebrow" style="font-size:.6rem">What this setup can do</span>' +
      '<span class="mono" style="font-size:.58rem;color:var(--muted);margin-left:auto">' + t.deviceCount + ' devices</span>' +
      '</div><ul>' + items.map(function (s) {
        return '<li><i data-lucide="check"></i><span>' + esc(s) + '</span></li>';
      }).join("") + '</ul>' +
      '<p style="font-size:.66rem;color:var(--muted);margin-top:2px">Scene capability depends on the specific models fitted. Not every device supports every scene — confirmed at the site visit.</p>';
    Smart.icons();
  }

  /* ---------- render all ---------- */
  function renderAll(flashRoomId) {
    renderRooms();
    renderAddRoom();
    renderQuote();
    renderSceneSummary();
    renderRestoreBanner();
    if (flashRoomId) {
      var panel = document.querySelector('[data-room-panel="' + flashRoomId + '"]');
      if (panel) {
        panel.classList.add("is-new");
        setTimeout(function () { panel.classList.remove("is-new"); }, 700);
      }
    }
  }

  /* ---------- restore banner ---------- */
  function renderRestoreBanner() {
    var host = document.getElementById("restoreBanner");
    if (!host) return;
    if (!restoredBanner) { host.hidden = true; host.innerHTML = ""; return; }
    host.hidden = false;
    host.innerHTML = '<div class="panel" style="padding:11px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--surface-2)">' +
      '<i data-lucide="history" style="width:16px;height:16px;color:var(--accent);flex:none"></i>' +
      '<span style="font-size:.78rem;flex:1;min-width:200px">A previous plan was restored from this device.</span>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-undo-restore>Undo restore</button>' +
      '<button class="btn btn--quiet btn--sm" type="button" data-dismiss-restore>Dismiss</button>' +
      '</div>';
    Smart.icons();
  }

  /* ---------- WhatsApp message ---------- */
  function buildMessage() {
    var cfg = configOf();
    var t = SmartQuote.totals(cfg);
    var l = SmartQuote.lines(cfg);
    var hasHub = l.devices.some(function (d) { return d.category === "hub"; });
    var ref = Smart.referenceId();
    var lines = [];

    lines.push("🏠 SMART HOME REQUEST — Ref: " + ref);
    lines.push("");
    lines.push("🧩 Setup: " + t.roomCount + " rooms · " + t.deviceCount + " devices · Hub: " + (hasHub ? "included" : (SmartQuote.needsHub(cfg) ? "needed" : "not required")));

    var shown = cfg.rooms.slice(0, 5);
    shown.forEach(function (r) {
      var room = roomById(r.id);
      var names = r.items.map(function (i) {
        var d = deviceById(i.id);
        return d.name.toLowerCase().replace(" smart switch", " switch") + " ×" + i.qty;
      });
      lines.push("   • " + room.name + " — " + names.join(", "));
    });
    if (cfg.rooms.length > shown.length) {
      lines.push("   • +" + (cfg.rooms.length - shown.length) + " more rooms");
    }

    lines.push("");
    lines.push("💰 Devices (est.) " + money(t.deviceTotal) + " · Install (est.) " + money(t.installTotal + t.hubTotal) + " · Survey " + (t.surveyFee ? money(t.surveyFee) : "free") + " · Indicative total " + money(t.total));
    lines.push("✅ Understood: final quote after site survey");

    var msg = lines.join("\n");
    if (msg.length > 1750) {
      msg = msg.slice(0, 1750) + "\n… (trimmed — full list on request)";
    }
    return { ref: ref, message: msg };
  }

  /* ---------- actions ---------- */
  var pendingUndo = null;

  function handleClick(e) {
    var t = e.target;

    var addRoomBtn = t.closest("[data-add-room]");
    if (addRoomBtn && !addRoomBtn.disabled) {
      var roomId = addRoomBtn.dataset.addRoom;
      var cfg = configOf();
      if (cfg.rooms.some(function (r) { return r.id === roomId; })) {
        Smart.toast("That room is already in your plan.", { type: "error" });
        return;
      }
      if (cfg.rooms.length >= C.limits.maxRooms) {
        Smart.toast("Room limit reached (" + C.limits.maxRooms + "). Remove a room first.", { type: "error" });
        return;
      }
      cfg.rooms.push({ id: roomId, items: [] });
      Smart.saveConfig(cfg);
      renderAll(roomId);
      return;
    }

    var removeRoomBtn = t.closest("[data-remove-room]");
    if (removeRoomBtn) {
      var rid = removeRoomBtn.dataset.removeRoom;
      var room = roomById(rid);
      var cfg2 = configOf();
      var snapshot = JSON.parse(JSON.stringify(cfg2));
      cfg2.rooms = cfg2.rooms.filter(function (r) { return r.id !== rid; });
      Smart.saveConfig(cfg2);
      pendingUndo = snapshot;
      renderAll();
      Smart.toast(room.name + " removed", {
        type: "info",
        actionLabel: "Undo",
        onAction: function () { Smart.saveConfig(pendingUndo); renderAll(); }
      });
      return;
    }

    var qtyBtn = t.closest("[data-set-qty]");
    if (qtyBtn) {
      var delta = parseInt(qtyBtn.dataset.delta, 10);
      var roomId2 = qtyBtn.dataset.room;
      var deviceId = qtyBtn.dataset.setQty;
      var cfg3 = configOf();
      var target = cfg3.rooms.filter(function (r) { return r.id === roomId2; })[0];
      if (!target) return;
      var item = target.items.filter(function (i) { return i.id === deviceId; })[0];
      if (!item) return;
      var next = item.qty + delta;
      var d = deviceById(deviceId);

      if (next > C.limits.maxQtyPerDevice) {
        Smart.toast("Maximum " + C.limits.maxQtyPerDevice + " of this device per room.", { type: "error" });
        return;
      }
      if (next <= 0) {
        var removed = { qty: item.qty };
        target.items = target.items.filter(function (i) { return i.id !== deviceId; });
        Smart.saveConfig(cfg3);
        renderAll();
        Smart.toast(d.name + " removed from " + roomById(roomId2).name, {
          type: "info",
          actionLabel: "Undo",
          onAction: function () {
            var back = configOf();
            var r2 = back.rooms.filter(function (r) { return r.id === roomId2; })[0];
            if (!r2) { back.rooms.push({ id: roomId2, items: [{ id: deviceId, qty: removed.qty }] }); }
            else { r2.items.push({ id: deviceId, qty: removed.qty }); }
            Smart.saveConfig(back);
            renderAll();
          }
        });
        return;
      }
      item.qty = next;
      Smart.saveConfig(cfg3);
      renderAll();
      flashLine("d-" + deviceId);
      return;
    }

    var addDeviceBtn = t.closest("[data-add-device]");
    if (addDeviceBtn) {
      addDeviceToRoom(addDeviceBtn.dataset.addDevice, addDeviceBtn.dataset.room);
      return;
    }

    var addSuggestedBtn = t.closest("[data-add-suggested]");
    if (addSuggestedBtn) {
      var rid2 = addSuggestedBtn.dataset.addSuggested;
      var cfg4 = configOf();
      var roomTarget = cfg4.rooms.filter(function (r) { return r.id === rid2; })[0];
      var meta = roomById(rid2);
      if (!roomTarget || !meta) return;
      var added = 0;
      meta.suggested.forEach(function (id) {
        if (!roomTarget.items.some(function (i) { return i.id === id; })) {
          roomTarget.items.push({ id: id, qty: 1 });
          added++;
        }
      });
      if (!added) { Smart.toast("All suggested devices are already in this room.", { type: "info" }); return; }
      Smart.saveConfig(cfg4);
      renderAll();
      Smart.toast(added + " suggested device" + (added === 1 ? "" : "s") + " added to " + meta.name, { type: "success" });
      return;
    }

    var removeDeviceBtn = t.closest("[data-remove-device]");
    if (removeDeviceBtn) {
      var cfg5 = configOf();
      var rm = cfg5.rooms.filter(function (r) { return r.id === removeDeviceBtn.dataset.room; })[0];
      if (!rm) return;
      var dev = deviceById(removeDeviceBtn.dataset.removeDevice);
      var entry = rm.items.filter(function (i) { return i.id === dev.id; })[0];
      if (!entry) return;
      rm.items = rm.items.filter(function (i) { return i.id !== dev.id; });
      Smart.saveConfig(cfg5);
      renderAll();
      Smart.toast(dev.name + " removed", {
        type: "info",
        actionLabel: "Undo",
        onAction: function () {
          var back = configOf();
          var r3 = back.rooms.filter(function (r) { return r.id === rm.id; })[0];
          if (r3) { r3.items.push({ id: dev.id, qty: entry.qty }); Smart.saveConfig(back); renderAll(); }
        }
      });
      return;
    }

    var addHubBtn = t.closest("[data-add-hub]");
    if (addHubBtn) {
      var hub = deviceById(addHubBtn.dataset.addHub);
      var cfg6 = configOf();
      if (!cfg6.rooms.length) cfg6.rooms.push({ id: "living", items: [] });
      var living = cfg6.rooms.filter(function (r) { return r.id === "living"; })[0] || cfg6.rooms[0];
      var existing = living.items.filter(function (i) { return i.id === hub.id; })[0];
      if (existing) existing.qty += 1;
      else living.items.push({ id: hub.id, qty: 1 });
      Smart.saveConfig(cfg6);
      renderAll();
      Smart.toast(hub.name + " added — the hub warning is cleared.", { type: "success" });
      return;
    }

    var presetBtn = t.closest("[data-preset]");
    if (presetBtn) {
      applyPreset(presetBtn.dataset.preset);
      return;
    }

    if (t.closest("[data-undo-restore]")) {
      Smart.clearConfig();
      restoredBanner = null;
      renderAll();
      Smart.toast("Restore undone — plan cleared.", { type: "info" });
      return;
    }
    if (t.closest("[data-dismiss-restore]")) {
      restoredBanner = null;
      renderRestoreBanner();
      return;
    }

    if (t.closest("[data-send-wa]")) {
      if (SmartQuote.totals(configOf()).deviceCount === 0) {
        Smart.toast("Add at least one device before sending.", { type: "error" });
        return;
      }
      var built = buildMessage();
      Smart.whatsapp(built.message);
      return;
    }

    if (t.closest("[data-save]")) {
      var saved = Smart.saveConfig(configOf());
      Smart.storage.write(C.storageKeys.config, saved);
      Smart.toast("Saved on this device. It will be here when you return.", { type: "success" });
      return;
    }

    if (t.closest("[data-print]")) {
      window.print();
      return;
    }

    if (t.closest("[data-clear]")) {
      if (window.confirm("Start over? This clears every room and device in your plan.")) {
        Smart.clearConfig();
        restoredBanner = null;
        renderAll();
        Smart.toast("Plan cleared.", { type: "info" });
      }
      return;
    }
  }

  function addDeviceToRoom(deviceId, roomId) {
    var d = deviceById(deviceId);
    if (!d) return;
    var cfg = configOf();
    var room = cfg.rooms.filter(function (r) { return r.id === roomId; })[0];
    if (!room) {
      if (cfg.rooms.length >= C.limits.maxRooms) { Smart.toast("Room limit reached.", { type: "error" }); return; }
      room = { id: roomId, items: [] };
      cfg.rooms.push(room);
    }
    var item = room.items.filter(function (i) { return i.id === deviceId; })[0];
    if (item) {
      if (item.qty >= C.limits.maxQtyPerDevice) { Smart.toast("Maximum " + C.limits.maxQtyPerDevice + " per room.", { type: "error" }); return; }
      item.qty += 1;
    } else {
      room.items.push({ id: deviceId, qty: 1 });
    }
    Smart.saveConfig(cfg);
    renderAll();
    flashLine("d-" + deviceId);
  }

  function flashLine(id) {
    var el = document.querySelector('[data-line="' + id + '"]');
    if (!el) return;
    el.classList.remove("is-flash");
    void el.offsetWidth;
    el.classList.add("is-flash");
    setTimeout(function () { el.classList.remove("is-flash"); }, 800);
  }

  function applyPreset(name) {
    var cfg = { rooms: [] };
    if (name === "whole") {
      cfg.rooms = [
        { id: "living", items: [{ id: "hub-gateway", qty: 1 }, { id: "sw-2gang", qty: 2 }, { id: "dimmer-1gang", qty: 1 }, { id: "curtain-motor", qty: 1 }, { id: "ac-controller", qty: 1 }] },
        { id: "bedroom", items: [{ id: "sw-2gang", qty: 1 }, { id: "curtain-motor", qty: 1 }, { id: "motion-sensor", qty: 1 }] },
        { id: "kitchen", items: [{ id: "sw-1gang", qty: 1 }, { id: "leak-sensor", qty: 1 }] }
      ];
    } else if (name === "bedroom") {
      cfg.rooms = [{ id: "bedroom", items: [{ id: "sw-2gang", qty: 1 }, { id: "curtain-motor", qty: 1 }, { id: "motion-sensor", qty: 1 }] }];
    } else {
      cfg.rooms = [{ id: "living", items: [{ id: "hub-gateway", qty: 1 }, { id: "sw-2gang", qty: 2 }, { id: "dimmer-1gang", qty: 1 }] }];
    }
    Smart.saveConfig(cfg);
    renderAll(cfg.rooms[0].id);
    Smart.toast("Preset added — change anything you like.", { type: "success" });
  }

  /* ---------- query params: package / room ---------- */
  function applyQuery() {
    var params = new URLSearchParams(location.search);
    var pkgId = params.get("package");
    var roomId = params.get("room");
    var cfg = configOf();
    var changed = false;

    if (pkgId) {
      var pkg = PACKAGES.filter(function (p) { return p.id === pkgId; })[0];
      if (pkg) {
        // distribute package devices across rooms they suit, maxing 3 rooms
        var buckets = {};
        pkg.deviceList.forEach(function (entry) {
          var d = deviceById(entry.id);
          if (!d) return;
          var room = d.rooms[0] || "living";
          if (!buckets[room]) buckets[room] = [];
          buckets[room].push({ id: entry.id, qty: entry.qty });
        });
        cfg.rooms = Object.keys(buckets).slice(0, C.limits.maxRooms).map(function (r) {
          return { id: r, items: buckets[r] };
        });
        changed = true;
        Smart.saveConfig(cfg);
        history.replaceState(null, "", "/configure");
      }
    }

    if (roomId && SmartQuote.roomById(roomId)) {
      var exists = cfg.rooms.some(function (r) { return r.id === roomId; });
      if (!exists && cfg.rooms.length < C.limits.maxRooms) {
        cfg.rooms.push({ id: roomId, items: [] });
        Smart.saveConfig(cfg);
        changed = true;
      }
      history.replaceState(null, "", "/configure");
    }

    if (changed) renderAll();
  }

  /* ---------- boot ---------- */
  function boot() {
    var cfg = configOf();
    if (cfg.rooms.length) restoredBanner = true;

    var minJob = document.getElementById("minJobText");
    if (minJob) minJob.textContent = money(C.install.minimumJob);

    renderAll();
    applyQuery();
    document.body.classList.add("has-mobile-bar");

    document.addEventListener("click", handleClick);

    var startOver = document.getElementById("btnStartOver");
    if (startOver) startOver.addEventListener("click", function () {
      if (window.confirm("Start over? This clears every room and device.")) {
        Smart.clearConfig();
        restoredBanner = null;
        renderAll();
        Smart.toast("Plan cleared.", { type: "info" });
      }
    });

    var mbContinue = document.getElementById("mbContinue");
    if (mbContinue) mbContinue.addEventListener("click", function () {
      var host = document.getElementById("quoteHost");
      if (window.matchMedia("(max-width: 1023px)").matches) {
        host.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    Smart.onChange(function () { renderQuote(); });
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
