/* ==========================================================================
   book.js — installation booking: setup, visit type, details, review, send.
   Builds the WhatsApp message and a reference ID. Nothing is charged.
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;
  var esc = Smart.esc;
  var money = SmartQuote.format;

  var DISTRICTS = [
    { name: "Dhaka", areas: ["Gulshan", "Banani", "Baridhara", "Dhanmondi", "Mohammadpur", "Uttara", "Bashundhara", "Mirpur", "Tejgaon", "Motijheel", "Other Dhaka area"] },
    { name: "Chattogram", areas: ["Agrabad", "Khulshi", "Pahartali", "Other Chattogram area"] },
    { name: "Sylhet", areas: ["Zindabazar", "Subid Bazar", "Other Sylhet area"] },
    { name: "Outside Bangladesh", areas: ["Other country"] }
  ];

  var AREA_OUTSIDE_COVER = "Other Dhaka area";

  var state = {
    step: 1,
    setupMode: "saved",     // saved | package | none
    packageId: "",
    visitType: "survey",    // survey | install | advise
    details: {},
    slot: "",
    acknowledgment: false,
    errors: []
  };

  var STEPS = [
    { n: 1, label: "Setup" },
    { n: 2, label: "Visit type" },
    { n: 3, label: "Details" },
    { n: 4, label: "Review" }
  ];

  function cfg() { return Smart.sanitise(Smart.configData); }
  function savedTotals() { return SmartQuote.totals(cfg()); }
  function hasSavedPlan() { return savedTotals().deviceCount >= 1; }

  function packageById(id) {
    return PACKAGES.filter(function (p) { return p.id === id; })[0] || null;
  }

  function packageTotals(pkg) {
    if (!pkg) return null;
    var buckets = {};
    pkg.deviceList.forEach(function (e) {
      var d = SmartQuote.deviceById(e.id);
      if (!d) return;
      var room = d.rooms[0] || "living";
      if (!buckets[room]) buckets[room] = [];
      buckets[room].push({ id: e.id, qty: e.qty });
    });
    var config = { rooms: Object.keys(buckets).map(function (r) { return { id: r, items: buckets[r] }; }) };
    return SmartQuote.totals(config);
  }

  function activeTotals() {
    if (state.setupMode === "package") return packageTotals(packageById(state.packageId));
    if (state.setupMode === "saved") return savedTotals();
    return null;
  }

  function activeRooms() {
    if (state.setupMode === "package") {
      var pkg = packageById(state.packageId);
      if (!pkg) return [];
      var buckets = {};
      pkg.deviceList.forEach(function (e) {
        var d = SmartQuote.deviceById(e.id);
        if (!d) return;
        var room = d.rooms[0] || "living";
        if (!buckets[room]) buckets[room] = [];
        buckets[room].push({ id: e.id, qty: e.qty });
      });
      return Object.keys(buckets).map(function (r) { return { id: r, items: buckets[r] }; });
    }
    if (state.setupMode === "saved") return cfg().rooms;
    return [];
  }

  function zoneFee(area) {
    if (!area) return null;
    if (C.zones.covered.indexOf(area) !== -1) return 0;
    return C.zones.visitFeeOutside;
  }

  /* ---------- step bar ---------- */
  function renderSteps() {
    var bar = document.getElementById("stepBar");
    bar.innerHTML = STEPS.map(function (s, i) {
      var cls = "step-pill" + (state.step === s.n ? " is-active" : (state.step > s.n ? " is-done" : ""));
      return '<span class="' + cls + '"' + (state.step === s.n ? ' aria-current="step"' : '') + '>' +
        '<span class="n">' + (state.step > s.n ? "✓" : s.n) + '</span>' + s.label + '</span>' +
        (i < STEPS.length - 1 ? '<span class="step-sep" aria-hidden="true"></span>' : "");
    }).join("");
  }

  /* ---------- step 1: setup ---------- */
  function step1() {
    var t = activeTotals();
    var saved = savedTotals();
    var packages = PACKAGES.map(function (p) {
      var pt = packageTotals(p);
      var selected = state.setupMode === "package" && state.packageId === p.id;
      return '<label class="radio-card' + (selected ? " is-selected" : "") + '">' +
        '<input type="radio" name="setupMode" value="package:' + p.id + '"' + (selected ? " checked" : "") + '>' +
        '<span style="flex:1"><span class="rc-title">' + esc(p.name) + '</span>' +
        '<span class="rc-desc">' + pt.deviceCount + ' devices · ' + esc(p.bestFor) + '</span></span>' +
        '<span class="rc-fee">' + money(pt.total) + '</span></label>';
    }).join("");

    return '<div class="panel" style="padding:18px">' +
      '<h2 style="font-size:1.15rem;margin-bottom:6px">What should we visit for?</h2>' +
      '<p style="font-size:.82rem;color:var(--muted);margin-bottom:14px">Your saved plan comes with you. You can also send a package, or book without a setup and decide at the visit.</p>' +

      (saved.deviceCount
        ? '<label class="radio-card' + (state.setupMode === "saved" ? " is-selected" : "") + '" style="margin-bottom:8px">' +
          '<input type="radio" name="setupMode" value="saved"' + (state.setupMode === "saved" ? " checked" : "") + '>' +
          '<span style="flex:1"><span class="rc-title">My saved setup</span>' +
          '<span class="rc-desc">' + saved.roomCount + " room" + (saved.roomCount === 1 ? "" : "s") + " · " + saved.deviceCount + ' devices</span></span>' +
          '<span class="rc-fee">' + money(saved.total) + '</span></label>'
        : '<div class="empty-state" style="margin-bottom:10px;padding:16px;justify-items:start;text-align:left">' +
          '<p style="font-size:.8rem;color:var(--muted);text-align:left">No saved setup on this device yet. Build one in the configurator, pick a package below, or continue without a setup.</p>' +
          '<a class="btn btn--ghost btn--sm" href="/configure">Open the configurator</a></div>') +

      packages +

      '<label class="radio-card' + (state.setupMode === "none" ? " is-selected" : "") + '" style="margin-top:8px">' +
      '<input type="radio" name="setupMode" value="none"' + (state.setupMode === "none" ? " checked" : "") + '>' +
      '<span style="flex:1"><span class="rc-title">No setup yet — advise me</span>' +
      '<span class="rc-desc">We will bring a device list to the survey and plan it with you.</span></span></label>' +

      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px">' +
      '<button class="btn btn--primary" type="button" data-next="2">Continue to visit type <i data-lucide="arrow-right"></i></button>' +
      '</div>' +
      (t ? '<p style="font-size:.7rem;color:var(--muted);margin-top:10px">Selected estimate: ' + money(t.total) + ' — indicative until the survey.</p>' : "") +
      '</div>';
  }

  /* ---------- step 2: visit type ---------- */
  function step2() {
    var area = state.details.area || "";
    var fee = zoneFee(area);
    var options = [
      { id: "survey", title: "Site survey", desc: "Wiring, switch boxes, Wi-Fi and curtain fixing points checked. Free inside covered zones.", fee: "Free" },
      { id: "install", title: "Installation visit", desc: "We already surveyed and you want the work done. Final quote confirmed before starting.", fee: "Quoted" },
      { id: "advise", title: "Not sure — advise me", desc: "We will look at the flat and propose options without any commitment.", fee: "Free" }
    ];

    return '<div class="panel" style="padding:18px">' +
      '<h2 style="font-size:1.15rem;margin-bottom:6px">What kind of visit?</h2>' +
      '<p style="font-size:.82rem;color:var(--muted);margin-bottom:14px">A survey is free inside ' + esc(C.zones.covered.slice(0, 5).join(", ")) + ' and other covered zones.</p>' +
      '<div style="display:grid;gap:8px">' +
      options.map(function (o) {
        var selected = state.visitType === o.id;
        return '<label class="radio-card' + (selected ? " is-selected" : "") + '">' +
          '<input type="radio" name="visitType" value="' + o.id + '"' + (selected ? " checked" : "") + '>' +
          '<span style="flex:1"><span class="rc-title">' + o.title + '</span>' +
          '<span class="rc-desc">' + o.desc + '</span></span>' +
          '<span class="rc-fee">' + o.fee + '</span></label>';
      }).join("") +
      '</div>' +
      '<div class="min-note" style="margin-top:14px"><i data-lucide="info"></i><span>Outside the covered zones a visit fee of ' + money(C.zones.visitFeeOutside) + ' applies. The fee is credited against the installation if you proceed.</span></div>' +
      (fee !== null && fee > 0 ? '<div class="error-box" style="margin-top:12px;color:var(--accent);background:var(--accent-soft);border-color:color-mix(in srgb, var(--accent) 45%, transparent)"><i data-lucide="map-pin"></i><span>' + esc(area) + ' is outside the covered list, so a ' + money(fee) + ' visit fee applies.</span></div>' : "") +
      '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:18px;flex-wrap:wrap">' +
      '<button class="btn btn--ghost" type="button" data-back="1"><i data-lucide="arrow-left"></i> Back</button>' +
      '<button class="btn btn--primary" type="button" data-next="3">Continue to details <i data-lucide="arrow-right"></i></button>' +
      '</div></div>';
  }

  /* ---------- step 3: details ---------- */
  function districtsOptions() {
    var d = state.details.district || "Dhaka";
    return DISTRICTS.map(function (x) {
      return '<option value="' + esc(x.name) + '"' + (x.name === d ? " selected" : "") + '>' + esc(x.name) + '</option>';
    }).join("");
  }

  function areaOptions() {
    var d = state.details.district || "Dhaka";
    var district = DISTRICTS.filter(function (x) { return x.name === d; })[0] || DISTRICTS[0];
    var current = state.details.area || "";
    return district.areas.map(function (a) {
      return '<option value="' + esc(a) + '"' + (a === current ? " selected" : "") + '>' + esc(a) + '</option>';
    }).join("");
  }

  /* Local calendar date as YYYY-MM-DD. Never use toISOString() here: in a
     +06:00 timezone (Asia/Dhaka) it shifts early-morning dates a day back. */
  function isoLocal(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function dateOptions() {
    var out = [];
    var today = new Date();
    for (var i = 1; i <= 14; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      var iso = isoLocal(d);
      var label = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
      out.push('<option value="' + iso + '"' + (state.details.date === iso ? " selected" : "") + '>' + label + '</option>');
    }
    return out.join("");
  }

  function step3() {
    var d = state.details;
    return '<div class="panel" style="padding:18px">' +
      '<h2 style="font-size:1.15rem;margin-bottom:6px">Where and how to reach you</h2>' +
      '<p style="font-size:.82rem;color:var(--muted);margin-bottom:14px">We only use this to arrange the visit and reply on WhatsApp. Nothing is shared with anyone else.</p>' +
      '<div class="form-grid form-grid--2">' +
      '<label class="field"><span class="field-label">Full name <span class="req">*</span></span>' +
      '<input class="input" id="fName" type="text" autocomplete="name" value="' + esc(d.name || "") + '" aria-required="true"></label>' +
      '<label class="field"><span class="field-label">Mobile number <span class="req">*</span></span>' +
      '<input class="input" id="fPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" value="' + esc(d.phone || "") + '" aria-required="true">' +
      '<span class="hint">Bangladeshi mobile, 11 digits starting with 01.</span></label>' +
      '<label class="field"><span class="field-label">District <span class="req">*</span></span>' +
      '<select class="input" id="fDistrict">' + districtsOptions() + '</select></label>' +
      '<label class="field"><span class="field-label">Area <span class="req">*</span></span>' +
      '<select class="input" id="fArea">' + areaOptions() + '</select></label>' +
      '<label class="field" style="grid-column:1/-1"><span class="field-label">Full address <span class="req">*</span></span>' +
      '<textarea class="textarea" id="fAddress" autocomplete="street-address" placeholder="House, road, block, floor and flat number">' + esc(d.address || "") + '</textarea></label>' +
      '<label class="field"><span class="field-label">Flat type</span>' +
      '<select class="input" id="fFlat">' +
      ['Owned', 'Rented'].map(function (v) { return '<option value="' + v + '"' + (d.flat === v ? " selected" : "") + '>' + v + '</option>'; }).join("") +
      '</select></label>' +
      '<label class="field"><span class="field-label">Building lift</span>' +
      '<select class="input" id="fLift">' +
      ['Yes', 'No', 'Not sure'].map(function (v) { return '<option value="' + v + '"' + (d.lift === v ? " selected" : "") + '>' + v + '</option>'; }).join("") +
      '</select></label>' +
      '<label class="field"><span class="field-label">Preferred date <span class="req">*</span></span>' +
      '<select class="input" id="fDate">' + dateOptions() + '</select></label>' +
      '<label class="field"><span class="field-label">Landmark</span>' +
      '<input class="input" id="fLandmark" type="text" placeholder="e.g. beside ABC school" value="' + esc(d.landmark || "") + '"></label>' +
      '</div>' +

      '<div class="field" style="margin-top:14px"><span class="field-label">Preferred slot <span class="req">*</span></span>' +
      '<div class="slot-grid" role="radiogroup" aria-label="Preferred time slot">' +
      [["10-1", "Morning", "10:00 – 13:00"], ["3-6", "Afternoon", "15:00 – 18:00"]].map(function (s) {
        var sel = state.slot === s[0];
        return '<button class="slot' + (sel ? " is-selected" : "") + '" type="button" role="radio" aria-checked="' + (sel ? "true" : "false") + '" data-slot="' + s[0] + '">' +
          '<span class="sl-t">' + s[1] + '</span><span class="sl-s">' + s[2] + '</span></button>';
      }).join("") +
      '</div><span class="hint">We confirm the exact time on WhatsApp. Nothing is locked in by this form.</span></div>' +

      '<label class="field" style="margin-top:14px"><span class="field-label">Anything we should know? (optional)</span>' +
      '<textarea class="textarea" id="fNote" placeholder="No neutral wire, false ceiling already done, need to keep existing switches...">' + esc(d.note || "") + '</textarea></label>' +

      '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:18px;flex-wrap:wrap">' +
      '<button class="btn btn--ghost" type="button" data-back="2"><i data-lucide="arrow-left"></i> Back</button>' +
      '<button class="btn btn--primary" type="button" data-next="4">Review request <i data-lucide="arrow-right"></i></button>' +
      '</div></div>';
  }

  /* ---------- step 4: review ---------- */
  function step4() {
    var t = activeTotals();
    var d = state.details;
    var fee = zoneFee(d.area);
    var slotLabel = state.slot === "10-1" ? "10:00 – 13:00" : (state.slot === "3-6" ? "15:00 – 18:00" : "Not chosen");
    var dateLabel = d.date ? new Date(d.date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "Not chosen";
    var visitLabel = state.visitType === "survey" ? "Site survey" : (state.visitType === "install" ? "Installation" : "Advise me");

    var rooms = activeRooms();
    var roomLines = rooms.slice(0, 4).map(function (r) {
      var meta = SmartQuote.roomById(r.id);
      var names = r.items.map(function (i) {
        return SmartQuote.deviceById(i.id).name.toLowerCase() + " ×" + i.qty;
      }).join(", ");
      return '<li style="display:flex;gap:7px;font-size:.78rem;color:var(--text-soft);align-items:flex-start">' +
        '<i data-lucide="' + meta.icon + '" style="width:13px;height:13px;flex:none;margin-top:3px;color:var(--muted)"></i>' +
        '<span><strong style="color:var(--text)">' + esc(meta.name) + '</strong> — ' + esc(names) + '</span></li>';
    }).join("");
    if (rooms.length > 4) roomLines += '<li style="font-size:.74rem;color:var(--muted)">+' + (rooms.length - 4) + ' more rooms</li>';

    return '<div class="panel" style="padding:18px">' +
      '<h2 style="font-size:1.15rem;margin-bottom:12px">Review and send</h2>' +

      '<div style="display:grid;gap:12px">' +
      '<div class="callout"><strong style="color:var(--text)">Visit</strong><br>' + visitLabel + ' · ' + esc(dateLabel) + ', ' + slotLabel + '</div>' +

      '<div><div class="qs-group-title" style="margin-bottom:6px">Setup</div>' +
      (rooms.length ? '<ul style="list-style:none;margin:0;padding:0;display:grid;gap:6px">' + roomLines + '</ul>'
        : '<p style="font-size:.8rem;color:var(--muted)">No setup attached — we will plan it at the visit.</p>') +
      '</div>' +

      '<div><div class="qs-group-title" style="margin-bottom:6px">Contact</div>' +
      '<p style="font-size:.82rem;color:var(--text-soft);line-height:1.7">' + esc(d.name || "—") + ' · ' + esc(d.phone || "—") + '<br>' +
      esc(d.address || "—") + '<br>' + esc(d.area || "—") + ', ' + esc(d.district || "—") + ' · ' + esc(d.flat || "—") + ' flat · lift: ' + esc(d.lift || "—") + '</p></div>' +

      '<div><div class="qs-group-title" style="margin-bottom:6px">Estimate</div>' +
      (t ? '<div class="buy-line"><span>Devices (est.)</span><span class="mono">' + money(t.deviceTotal) + '</span></div>' +
        '<div class="buy-line"><span>Installation (est.)</span><span class="mono">' + money(t.installTotal + t.hubTotal) + '</span></div>' : "") +
      '<div class="buy-line"><span>Zone visit fee</span><span class="mono">' + (fee === null ? "—" : (fee === 0 ? "Free" : money(fee))) + '</span></div>' +
      (t ? '<div class="buy-row" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border)"><span style="font-size:.76rem;color:var(--muted)">Indicative total</span><span class="mono" style="font-size:1.05rem">' + money(t.total + (fee || 0)) + '</span></div>' : "") +
      '</div>' +

      '<label class="radio-card" style="align-items:flex-start">' +
      '<input type="checkbox" id="fAck"' + (state.acknowledgment ? " checked" : "") + '>' +
      '<span><span class="rc-title">I understand the quote is indicative</span>' +
      '<span class="rc-desc">The final price and scope are confirmed after the site survey, once wiring, switch-box depth and curtain lengths are checked. Nothing is charged by this form.</span></span></label>' +
      '</div>' +

      '<div style="display:flex;gap:8px;justify-content:space-between;margin-top:18px;flex-wrap:wrap">' +
      '<button class="btn btn--ghost" type="button" data-back="3"><i data-lucide="arrow-left"></i> Back</button>' +
      '<button class="btn btn--primary" type="button" id="sendBooking"><i data-lucide="message-circle"></i> Send on WhatsApp</button>' +
      '</div>' +
      '<p style="font-size:.68rem;color:var(--muted);margin-top:10px">Nothing is charged here. Opening WhatsApp does not send anything until you press send there. See the <a class="link-under" href="/policy#warranty">installation terms</a> and <a class="link-under" href="/policy#refunds">refund policy</a>.</p>' +
      '</div>';
  }

  /* ---------- summary ---------- */
  function renderSummary() {
    var host = document.getElementById("summaryHost");
    var t = activeTotals();
    var fee = zoneFee(state.details.area);
    var d = state.details;

    host.innerHTML = '<div class="qs-head"><span class="empty-icon" style="width:28px;height:28px;border-radius:7px" aria-hidden="true"><i data-lucide="calendar-check"></i></span>' +
      '<div><div style="font-size:.86rem;font-weight:600">Visit summary</div>' +
      '<div class="mono" style="font-size:.58rem">NOTHING IS BOOKED YET</div></div></div>' +
      '<div class="qs-body">' +
      (t ? '<div class="qs-counts"><span class="chip"><i data-lucide="layout-grid"></i>' + t.roomCount + " room" + (t.roomCount === 1 ? "" : "s") + '</span>' +
        '<span class="chip"><i data-lucide="cpu"></i>' + t.deviceCount + " device" + (t.deviceCount === 1 ? "" : "s") + '</span></div>' : '<p style="font-size:.78rem;color:var(--muted)">No setup attached yet.</p>') +
      '<div class="qs-sum">' +
      (t ? '<div class="qs-line"><span class="lbl">Devices</span><span class="val">' + money(t.deviceTotal) + '</span></div>' +
        '<div class="qs-line"><span class="lbl">Installation</span><span class="val">' + money(t.installTotal + t.hubTotal) + '</span></div>' : "") +
      '<div class="qs-line"><span class="lbl">Zone fee</span><span class="val">' + (fee === null ? "Select area" : (fee === 0 ? "Free" : money(fee))) + '</span></div>' +
      '<div class="qs-total"><span class="tl">Indicative total</span><span class="tv">' + (t ? money(t.total + (fee || 0)) : "—") + '</span></div>' +
      '</div>' +
      '<div class="min-note"><i data-lucide="info"></i><span>Free survey inside ' + esc(C.zones.covered.slice(0, 3).join(", ")) + '. Final quote confirmed after the survey.</span></div>' +
      (d.name ? '<p style="font-size:.72rem;color:var(--muted)">' + esc(d.name) + (d.phone ? " · " + esc(d.phone) : "") + '</p>' : "") +
      '</div>';
    Smart.icons();
  }

  /* ---------- render ---------- */
  function render(flashErrors) {
    // Capture anything already typed before re-rendering, so changing the
    // district or picking a slot never wipes the rest of the form.
    if (document.getElementById("fName")) readDetails();

    renderSteps();
    var host = document.getElementById("stepHost");
    if (state.step === 1) host.innerHTML = step1();
    else if (state.step === 2) host.innerHTML = step2();
    else if (state.step === 3) host.innerHTML = step3();
    else host.innerHTML = step4();

    renderSummary();

    var box = document.getElementById("stepError");
    if (flashErrors && state.errors.length) {
      box.hidden = false;
      box.className = "error-box";
      box.style.marginBottom = "14px";
      box.innerHTML = '<i data-lucide="alert-circle"></i><span><strong>Please check these:</strong><ul>' +
        state.errors.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + '</ul></span>';
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      box.hidden = true;
      box.innerHTML = "";
    }
    Smart.icons();
  }

  /* ---------- validation ---------- */
  function readDetails() {
    var d = state.details;
    var name = document.getElementById("fName");
    if (name) d.name = name.value.trim();
    var phone = document.getElementById("fPhone");
    if (phone) d.phone = phone.value.trim();
    var district = document.getElementById("fDistrict");
    if (district) d.district = district.value;
    var area = document.getElementById("fArea");
    if (area) d.area = area.value;
    var address = document.getElementById("fAddress");
    if (address) d.address = address.value.trim();
    var flat = document.getElementById("fFlat");
    if (flat) d.flat = flat.value;
    var lift = document.getElementById("fLift");
    if (lift) d.lift = lift.value;
    var date = document.getElementById("fDate");
    if (date) d.date = date.value;
    var landmark = document.getElementById("fLandmark");
    if (landmark) d.landmark = landmark.value.trim();
    var note = document.getElementById("fNote");
    if (note) d.note = note.value.trim();
    var ack = document.getElementById("fAck");
    if (ack) state.acknowledgment = ack.checked;
  }

  function validateDetails() {
    var d = state.details;
    var errors = [];
    if (!d.name || d.name.length < 2) errors.push("Enter your full name.");
    if (!/^01[3-9]\d{8}$/.test(d.phone || "")) errors.push("Enter a valid mobile number in the form 01XXXXXXXXX (11 digits).");
    if (!d.district) errors.push("Choose a district.");
    if (!d.area) errors.push("Choose an area.");
    if (!d.address || d.address.length < 8) errors.push("Enter your full address with house, road and flat number.");
    if (!d.date) errors.push("Choose a preferred date.");
    if (!state.slot) errors.push("Choose a preferred time slot.");
    return errors;
  }

  /* ---------- WhatsApp message ---------- */
  function buildMessage(ref) {
    var d = state.details;
    var t = activeTotals();
    var rooms = activeRooms();
    var fee = zoneFee(d.area) || 0;
    var lines = [];

    lines.push("🏠 SMART HOME REQUEST — Ref: " + ref);
    lines.push("");
    lines.push("👤 Customer: " + (d.name || "-") + " · 📞 " + (d.phone || "-"));
    lines.push("📍 Area: " + (d.area || "-") + ", " + (d.district || "-") + " · Flat: " + (d.flat || "-") + " · Lift: " + (d.lift || "-"));
    lines.push("🏠 Address: " + (d.address || "-") + (d.landmark ? " (near " + d.landmark + ")" : ""));

    if (rooms.length && t) {
      var hasHub = rooms.some(function (r) { return r.items.some(function (i) { return i.id.indexOf("hub") === 0; }); });
      lines.push("🧩 Setup: " + t.roomCount + " rooms · " + t.deviceCount + " devices · Hub: " + (hasHub ? "included" : "check on site"));
      rooms.slice(0, 4).forEach(function (r) {
        var meta = SmartQuote.roomById(r.id);
        var names = r.items.map(function (i) {
          return SmartQuote.deviceById(i.id).name.toLowerCase() + " ×" + i.qty;
        }).join(", ");
        lines.push("   • " + meta.name + " — " + names);
      });
      if (rooms.length > 4) lines.push("   • +" + (rooms.length - 4) + " more rooms");
    } else {
      lines.push("🧩 Setup: no setup attached — advise on site");
    }

    var visitLabel = state.visitType === "survey" ? "Site survey" : (state.visitType === "install" ? "Installation" : "Advise me");
    var dateLabel = d.date ? new Date(d.date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : "-";
    lines.push("🔧 Visit: " + visitLabel + " · " + dateLabel + ", " + (state.slot === "10-1" ? "10–1" : "3–6"));
    if (t) {
      lines.push("💰 Devices (est.) " + money(t.deviceTotal) + " · Install (est.) " + money(t.installTotal + t.hubTotal) + " · Zone fee " + money(fee) + " · Indicative total " + money(t.total + fee));
    } else {
      lines.push("💰 Zone fee " + money(fee) + " · Quote after survey");
    }
    if (d.note) lines.push("📝 Note: " + d.note);
    lines.push("✅ Understood: final quote after site survey");

    var msg = lines.join("\n");
    if (msg.length > 1750) msg = msg.slice(0, 1750) + "\n… (trimmed)";
    return msg;
  }

  function saveDraft() {
    Smart.saveDraft({
      step: state.step,
      setupMode: state.setupMode,
      packageId: state.packageId,
      visitType: state.visitType,
      details: state.details,
      slot: state.slot,
      savedAt: Date.now()
    });
  }

  function restoreDraft() {
    var draft = Smart.draft || {};
    if (!draft || !draft.details || !Object.keys(draft.details).length) return false;
    if (!draft.details.name && !draft.details.phone) return false;
    var chip = document.getElementById("resumeChip");
    chip.hidden = false;
    chip.innerHTML = '<div class="panel panel--flat" style="padding:11px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--surface-2)">' +
      '<i data-lucide="history" style="width:16px;height:16px;color:var(--accent);flex:none"></i>' +
      '<span style="font-size:.78rem;flex:1;min-width:200px">You started a booking earlier' + (draft.details.name ? " as " + esc(draft.details.name) : "") + '. Resume it?</span>' +
      '<button class="btn btn--ghost btn--sm" type="button" id="resumeYes">Resume</button>' +
      '<button class="btn btn--quiet btn--sm" type="button" id="resumeNo">Start fresh</button></div>';
    Smart.icons();

    document.getElementById("resumeYes").addEventListener("click", function () {
      state.step = Math.min(4, Math.max(1, draft.step || 1));
      state.setupMode = draft.setupMode || state.setupMode;
      state.packageId = draft.packageId || "";
      state.visitType = draft.visitType || "survey";
      state.details = draft.details || {};
      state.slot = draft.slot || "";
      chip.hidden = true;
      render();
      Smart.toast("Booking draft restored.", { type: "info" });
    });
    document.getElementById("resumeNo").addEventListener("click", function () {
      Smart.saveDraft({});
      chip.hidden = true;
      render();
    });
    return true;
  }

  /* ---------- success ---------- */
  function successScreen(ref, message) {
    var host = document.getElementById("stepHost");
    document.getElementById("stepBar").innerHTML = "";
    document.getElementById("stepError").hidden = true;
    document.getElementById("resumeChip").hidden = true;

    // The summary is still on screen; reflect that a request now exists.
    var summary = document.getElementById("summaryHost");
    if (summary) {
      summary.innerHTML = '<div class="qs-head"><span class="empty-icon" style="width:28px;height:28px;border-radius:7px" aria-hidden="true"><i data-lucide="check"></i></span>' +
        '<div><div style="font-size:.86rem;font-weight:600">Request prepared</div>' +
        '<div class="mono" style="font-size:.58rem">SENT ONLY WHEN YOU PRESS SEND</div></div></div>' +
        '<div class="qs-body">' +
        '<div class="ref-box" style="width:100%;justify-content:space-between"><span style="font-size:.66rem;color:var(--muted)">Reference</span>' +
        '<span class="mono" style="font-size:.82rem">' + esc(ref) + '</span></div>' +
        '<p style="font-size:.74rem;color:var(--muted);line-height:1.6">Keep this ID for follow-up. Nothing is confirmed until we reply on WhatsApp.</p>' +
        '<p style="font-size:.7rem;color:var(--muted)">See the <a class="link-under" href="/policy#warranty">installation terms</a> and <a class="link-under" href="/policy#refunds">refund policy</a>.</p>' +
        '</div>';
      Smart.icons();
    }

    host.innerHTML = '<div class="panel" style="padding:0"><div class="success-wrap">' +
      '<span class="check-ring" aria-hidden="true"><i data-lucide="check"></i></span>' +
      '<h2 style="font-size:1.4rem">Request ready to send</h2>' +
      '<p style="font-size:.84rem;color:var(--muted);max-width:48ch">Nothing has reached the studio yet. WhatsApp should have opened in a new tab — press send there and we will reply to confirm the visit.</p>' +
      '<div class="ref-box"><span style="font-size:.68rem;color:var(--muted)">Reference</span>' +
      '<span class="mono">' + esc(ref) + '</span>' +
      '<button class="copy-btn" type="button" data-copy="' + esc(ref) + '" aria-label="Copy reference id"><i data-lucide="copy"></i></button></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px">' +
      '<button class="btn btn--primary" type="button" id="againWa"><i data-lucide="message-circle"></i> Open WhatsApp again</button>' +
      '<button class="btn btn--ghost" type="button" id="printQuote"><i data-lucide="printer"></i> Print my quote</button>' +
      '<a class="btn btn--ghost" href="/#devices">Back to devices</a>' +
      '</div>' +
      '<p style="font-size:.7rem;color:var(--muted);margin-top:6px">Keep the reference ID for any follow-up. We confirm every visit manually — nothing is booked automatically.</p>' +
      '</div></div>';

    var again = document.getElementById("againWa");
    if (again) again.addEventListener("click", function () { Smart.whatsapp(message); });
    var print = document.getElementById("printQuote");
    if (print) print.addEventListener("click", function () { window.print(); });
    Smart.icons();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- events ---------- */
  function wire() {
    document.addEventListener("change", function (e) {
      var input = e.target;

      if (input.name === "setupMode") {
        state.setupMode = input.value.indexOf("package:") === 0 ? "package" : input.value;
        state.packageId = input.value.indexOf("package:") === 0 ? input.value.slice(8) : "";
        render();
        saveDraft();
        return;
      }

      if (input.name === "visitType") {
        state.visitType = input.value;
        render();
        saveDraft();
        return;
      }

      if (input.id === "fDistrict") {
        readDetails();
        state.details.area = (DISTRICTS.filter(function (x) { return x.name === input.value; })[0] || DISTRICTS[0]).areas[0];
        render();
        saveDraft();
        return;
      }

      if (input.id === "fAck") {
        state.acknowledgment = input.checked;
        return;
      }

      if (["fName", "fPhone", "fArea", "fAddress", "fFlat", "fLift", "fDate", "fLandmark", "fNote"].indexOf(input.id) !== -1) {
        readDetails();
        renderSummary();
        saveDraft();
      }
    });

    document.addEventListener("input", function (e) {
      var id = e.target.id;
      if (["fName", "fPhone", "fAddress", "fLandmark", "fNote"].indexOf(id) !== -1) {
        readDetails();
        saveDraft();
      }
    });

    document.addEventListener("click", function (e) {
      var next = e.target.closest("[data-next]");
      if (next) {
        var target = parseInt(next.dataset.next, 10);
        if (state.step === 3) {
          readDetails();
          var errs = validateDetails();
          if (errs.length) { state.errors = errs; render(true); return; }
          state.errors = [];
        }
        state.step = target;
        render();
        saveDraft();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      var back = e.target.closest("[data-back]");
      if (back) {
        state.step = parseInt(back.dataset.back, 10);
        render();
        saveDraft();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      var slot = e.target.closest("[data-slot]");
      if (slot) {
        state.slot = slot.dataset.slot;
        render();
        saveDraft();
        return;
      }

      if (e.target.closest("#sendBooking")) {
        readDetails();
        state.errors = [];
        if (!state.acknowledgment) {
          state.errors = ["Please tick the acknowledgement that the quote is indicative."];
          render(true);
          return;
        }
        if (state.step !== 4) return;

        var ref = Smart.referenceId();
        var message = buildMessage(ref);
        var t = activeTotals();

        Smart.addBooking({
          ref: ref,
          createdAt: new Date().toISOString(),
          setupMode: state.setupMode,
          packageId: state.packageId,
          visitType: state.visitType,
          slot: state.slot,
          details: state.details,
          deviceCount: t ? t.deviceCount : 0,
          roomCount: t ? t.roomCount : 0,
          indicativeTotal: t ? t.total : 0,
          zoneFee: zoneFee(state.details.area) || 0
        });
        Smart.saveDraft({});
        Smart.whatsapp(message);
        successScreen(ref, message);
      }
    });
  }

  function boot() {
    // Prefill from saved profile
    var profile = Smart.profile || {};
    if (profile.name) state.details.name = profile.name;
    if (profile.phone) state.details.phone = profile.phone;

    var params = new URLSearchParams(location.search);
    var pkgId = params.get("package");
    if (pkgId && packageById(pkgId)) {
      state.setupMode = "package";
      state.packageId = pkgId;
    } else if (!hasSavedPlan()) {
      state.setupMode = "none";
    }

    restoreDraft();
    render();
    wire();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
