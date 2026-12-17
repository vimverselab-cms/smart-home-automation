/* ==========================================================================
   dashboard.js — SIMULATED home dashboard.
   Everything here is a visual simulation: no network calls, no device state
   persisted across visits, and no claim that a device reacted.
   ========================================================================== */
'use strict';

(function () {
  var esc = Smart.esc;

  var SAMPLE = {
    rooms: [
      { id: "living", items: [{ id: "sw-2gang", qty: 2 }, { id: "dimmer-1gang", qty: 1 }, { id: "curtain-motor", qty: 1 }, { id: "ac-controller", qty: 1 }] },
      { id: "bedroom", items: [{ id: "sw-2gang", qty: 1 }, { id: "curtain-motor", qty: 1 }, { id: "motion-sensor", qty: 1 }] },
      { id: "kitchen", items: [{ id: "sw-1gang", qty: 1 }, { id: "leak-sensor", qty: 1 }] }
    ]
  };

  // Default on/off pattern, purely cosmetic.
  var DEFAULT_ON = {
    "sw-2gang": true,
    "dimmer-1gang": true,
    "curtain-motor": false,
    "ac-controller": true,
    "motion-sensor": true,
    "sw-1gang": false,
    "leak-sensor": true
  };

  var state = {
    config: SAMPLE,
    source: "sample",
    on: {},
    scene: "evening",
    energyBase: 0
  };

  function rehydrate() {
    var saved = Smart.sanitise(Smart.configData);
    if (SmartQuote.totals(saved).deviceCount >= 3) {
      state.config = saved;
      state.source = "saved";
    } else {
      state.config = SAMPLE;
      state.source = "sample";
    }
    state.on = {};
    state.config.rooms.forEach(function (r) {
      r.items.forEach(function (i) {
        state.on[r.id + ":" + i.id] = DEFAULT_ON[i.id] !== undefined ? DEFAULT_ON[i.id] : false;
      });
    });
  }

  function deviceName(id) {
    var d = SmartQuote.deviceById(id);
    return d ? d.name : id;
  }

  function isControllable(id) {
    var d = SmartQuote.deviceById(id);
    return !!d;
  }

  function renderRooms() {
    var host = document.getElementById("dashRooms");
    var empty = document.getElementById("dashEmpty");
    var rooms = state.config.rooms.filter(function (r) { return r.items.length > 0; });

    if (!rooms.length) {
      host.innerHTML = "";
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;

    host.innerHTML = rooms.map(function (r) {
      var meta = SmartQuote.roomById(r.id);
      var onCount = r.items.filter(function (i) { return state.on[r.id + ":" + i.id]; }).length;
      return '<article class="dash-room' + (onCount ? " is-active" : "") + '" data-dash-room="' + r.id + '">' +
        '<div class="dr2-head">' +
        '<i data-lucide="' + meta.icon + '"></i>' +
        '<h3>' + esc(meta.name) + '</h3>' +
        '<span class="dr2-count">' + onCount + "/" + r.items.length + '</span>' +
        '</div>' +
        '<div class="dr2-devices">' +
        r.items.map(function (i) {
          var on = !!state.on[r.id + ":" + i.id];
          return '<div class="dr2-dev' + (on ? " is-on" : "") + '">' +
            '<button class="switch" type="button" role="switch" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + esc(deviceName(i.id)) + ' in ' + esc(meta.name) + ' (demo toggle)" data-toggle="' + r.id + ":" + i.id + '"></button>' +
            '<span class="dname">' + esc(deviceName(i.id)) + (i.qty > 1 ? " ×" + i.qty : "") + '</span>' +
            '<span class="dstate">' + (on ? "ON" : "OFF") + '</span>' +
            '</div>';
        }).join("") +
        '</div></article>';
    }).join("");

    Smart.icons();
  }

  function renderHeader() {
    var rooms = state.config.rooms.filter(function (r) { return r.items.length > 0; });
    var devices = rooms.reduce(function (s, r) { return s + r.items.reduce(function (a, i) { return a + i.qty; }, 0); }, 0);
    var on = Object.keys(state.on).filter(function (k) { return state.on[k]; }).length;

    document.getElementById("dashTitle").textContent = "Good evening, Flat 5B";
    document.getElementById("dashMeta").textContent = "SIMULATED · " + rooms.length + " ROOM" + (rooms.length === 1 ? "" : "S") + " · " + devices + " DEVICES";
    var chip = document.getElementById("dashOnChip");
    if (chip) chip.innerHTML = '<i data-lucide="activity"></i>' + on + " on";
    var src = document.getElementById("dashSourceChip");
    if (src) {
      src.textContent = state.source === "saved" ? "From your saved plan" : "Sample setup";
    }
    Smart.icons();
  }

  /* ---------- energy ring (simulated) ---------- */
  function renderEnergy() {
    var onCount = Object.keys(state.on).filter(function (k) { return state.on[k]; }).length;
    var total = Object.keys(state.on).length;
    // Simulated placeholder: 0.4–3.1 kWh scaled by how many toggles are on.
    var max = 3.2;
    var val = total === 0 ? 0 : Math.round((0.35 + (onCount / Math.max(1, total)) * 2.4) * 10) / 10;
    var ring = document.getElementById("ringFill");
    var label = document.getElementById("ringValue");
    var circumference = 2 * Math.PI * 50;
    var pct = Math.max(0, Math.min(1, val / max));
    if (ring) {
      ring.style.strokeDasharray = circumference;
      ring.style.strokeDashoffset = circumference * (1 - pct);
    }
    if (label) {
      Smart.countUp(label, Number(label.dataset.v || 0), val, function (n) { return n.toFixed(1); }, 600);
      label.dataset.v = val;
    }
  }

  function renderScenes() {
    var host = document.getElementById("sceneList");
    host.innerHTML = SCENES.map(function (s) {
      return '<button class="scene-btn' + (state.scene === s.id ? " is-active" : "") + '" type="button" data-scene="' + s.id + '">' +
        '<i data-lucide="' + s.icon + '"></i>' +
        '<span><span class="sn">' + esc(s.name) + '</span><br><span class="sd">' + esc(s.steps[0]) + '</span></span>' +
        '</button>';
    }).join("") +
      '<button class="scene-btn" type="button" data-scene="">' +
      '<i data-lucide="circle-slash"></i><span><span class="sn">Clear scene</span><br><span class="sd">No scene selected</span></span></button>';
    Smart.icons();
  }

  function renderAll() {
    renderRooms();
    renderHeader();
    renderEnergy();
    renderScenes();
  }

  document.addEventListener("click", function (e) {
    var toggle = e.target.closest("[data-toggle]");
    if (toggle) {
      var key = toggle.dataset.toggle;
      state.on[key] = !state.on[key];
      var roomId = key.split(":")[0];
      renderRooms();
      renderHeader();
      renderEnergy();
      // keep focus on the same toggle after re-render
      var again = document.querySelector('[data-toggle="' + key + '"]');
      if (again) again.focus();
      return;
    }

    var sceneBtn = e.target.closest("[data-scene]");
    if (sceneBtn) {
      var id = sceneBtn.dataset.scene;
      if (!id) {
        state.scene = "";
        renderScenes();
        Smart.toast("Demo scene cleared. Nothing changed on a real device.", { type: "info" });
        return;
      }
      state.scene = id;
      var scene = SCENES.filter(function (s) { return s.id === id; })[0];
      renderScenes();

      // Cosmetic: flip toggles in a plausible direction for this scene.
      Object.keys(state.on).forEach(function (k) {
        var devId = k.split(":")[1];
        if (id === "away" || id === "night") state.on[k] = false;
        else if (id === "movie") state.on[k] = devId === "dimmer-1gang" || devId === "ac-controller";
        else state.on[k] = true;
      });
      renderRooms();
      renderHeader();
      renderEnergy();
      Smart.toast("Demo scene applied: " + scene.name + " (simulated only)", { type: "success" });
      return;
    }

    if (e.target.closest("#resetDemo") || e.target.closest("#emptyReset")) {
      rehydrate();
      state.scene = "";
      renderAll();
      Smart.toast("Demo reset to the sample flat.", { type: "info" });
      return;
    }

    if (e.target.closest("#allOff")) {
      Object.keys(state.on).forEach(function (k) { state.on[k] = false; });
      renderRooms();
      renderHeader();
      renderEnergy();
      Smart.toast("All demo toggles set to off.", { type: "info" });
      return;
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    rehydrate();
    renderAll();
  });
})();
