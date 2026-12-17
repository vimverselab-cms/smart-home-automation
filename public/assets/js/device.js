/* ==========================================================================
   device.js — device detail page (/device?id=...)
   Tabs, sticky qty card, related devices, recently viewed, not-found state.
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;
  var esc = Smart.esc;
  var money = SmartQuote.format;

  var params = new URLSearchParams(location.search);
  var deviceId = params.get("id");
  var device = deviceId ? SmartQuote.deviceById(deviceId) : null;

  function protocolName(id) {
    var p = PROTOCOLS.filter(function (x) { return x.id === id; })[0];
    return p ? p.name : id;
  }

  function notFound() {
    document.title = "Device not found — " + C.brandName;
    var root = document.getElementById("ddRoot");
    root.innerHTML = '<div class="empty-state">' +
      '<span class="empty-icon"><i data-lucide="package-x"></i></span>' +
      '<h3>That device is not in the catalogue</h3>' +
      '<p>The link may be from an older theme version, or the ID was mistyped. Every device we fit is listed in the catalogue.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' +
      '<a class="btn btn--primary btn--sm" href="/#devices">Browse the catalogue</a>' +
      '<a class="btn btn--ghost btn--sm" href="/configure">Open the configurator</a>' +
      '</div></div>';
    document.getElementById("relatedSection").hidden = true;
    document.getElementById("ddHeading").textContent = "Device not found";
    document.getElementById("ddLede").textContent = "Check the link or browse all 24 devices.";
    Smart.icons();
  }

  /* ---------- recently viewed ---------- */
  function rememberView(id) {
    var list = Smart.storage.read("sh.recent.v1", []);
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (x) { return x !== id; });
    list.unshift(id);
    Smart.storage.write("sh.recent.v1", list.slice(0, 6));
  }

  function recentDevices(excludeId) {
    var list = Smart.storage.read("sh.recent.v1", []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (id) { return id !== excludeId; })
      .map(function (id) { return SmartQuote.deviceById(id); })
      .filter(Boolean).slice(0, 5);
  }

  /* ---------- related ---------- */
  function relatedFor(d) {
    var sameCat = DEVICES.filter(function (x) { return x.id !== d.id && x.category === d.category; });
    var sameRoom = DEVICES.filter(function (x) {
      return x.id !== d.id && x.category !== d.category &&
        x.rooms.some(function (r) { return d.rooms.indexOf(r) !== -1; });
    });
    return sameCat.concat(sameRoom).slice(0, 4);
  }

  function cardMini(d) {
    return '<article class="device-card">' +
      '<div class="dc-media"><img class="img-fade" src="' + d.image + '" alt="' + esc(d.name) + '" width="480" height="360" loading="lazy" data-fallback="/assets/img/fallback.svg"></div>' +
      '<div class="dc-body">' +
      '<span class="dc-cat">' + esc(CATEGORY_LABEL[d.category]) + '</span>' +
      '<h3 class="dc-name"><a href="/device?id=' + d.id + '">' + esc(d.name) + '</a></h3>' +
      '<div class="dc-foot"><span class="dc-price">' + money(d.price) + '<small>per ' + esc(d.unit) + '</small></span></div>' +
      '</div></article>';
  }

  function render(d) {
    document.title = d.name + " — " + C.brandName;
    document.getElementById("crumbCurrent").textContent = d.name;
    document.getElementById("ddHeading").textContent = d.name;
    document.getElementById("ddLede").textContent = d.summary;

    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", d.name + " in Dhaka: " + d.summary + " Indicative price " + money(d.price) + ", installation estimate " + money(d.installFee) + ".");

    var proto = PROTOCOLS.filter(function (p) { return p.id === d.protocol; })[0];
    var roomsText = d.rooms.map(function (r) { return SmartQuote.roomById(r).name; }).join(", ");

    var needs = [];
    if (d.needsHub) needs.push({ text: "A compatible Zigbee or Matter hub (we can supply one)", warn: true });
    if (d.category === "switch" || d.category === "lighting") needs.push({ text: "Neutral wire in the switch box for switches and dimmers", warn: true });
    if (d.protocol === "wifi") needs.push({ text: "2.4 GHz Wi-Fi coverage in that room", warn: false });
    if (d.protocol === "ir") needs.push({ text: "Clear line of sight from the blaster to the AC or TV", warn: false });
    if (d.category === "curtain") needs.push({ text: "A 220–240 V socket near one end of the track", warn: true });
    if (!needs.length) needs.push({ text: "No hub required — connects directly to your router", warn: false });

    var root = document.getElementById("ddRoot");
    root.innerHTML =
      '<div class="device-detail">' +
      '<div>' +
      '<div class="dd-media">' +
      '<img class="img-fade" src="' + d.image + '" alt="' + esc(d.name) + '" width="960" height="720" data-fallback="/assets/img/fallback.svg">' +
      '<div class="dd-badge">' +
      '<span class="chip"><i data-lucide="radio"></i>' + esc(protocolName(d.protocol)) + '</span>' +
      (d.needsHub ? '<span class="chip chip--accent"><i data-lucide="router"></i>Needs a hub</span>' : '<span class="chip chip--sage">No hub needed</span>') +
      '</div></div>' +

      '<div class="tabs" role="tablist" aria-label="Device information">' +
      '<button class="tab" role="tab" id="tab-overview" aria-controls="panel-overview" aria-selected="true">Overview</button>' +
      '<button class="tab" role="tab" id="tab-specs" aria-controls="panel-specs" aria-selected="false">Specs</button>' +
      '<button class="tab" role="tab" id="tab-install" aria-controls="panel-install" aria-selected="false">Installation</button>' +
      '<button class="tab" role="tab" id="tab-warranty" aria-controls="panel-warranty" aria-selected="false">Warranty</button>' +
      '</div>' +

      '<div class="tab-panel" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview">' +
      '<p style="font-size:.9rem;color:var(--text-soft);line-height:1.75">' + esc(d.summary) + ' It suits ' + esc(roomsText) + '. Installation is quoted separately and the final scope is confirmed at the site visit.</p>' +
      '<h3 style="margin-top:18px;font-size:.95rem">What it needs</h3>' +
      '<ul class="check-list" style="margin-top:10px">' +
      needs.map(function (n) {
        return '<li' + (n.warn ? ' class="is-warn"' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 12 5 5L20 7"/></svg>' + esc(n.text) + '</li>';
      }).join("") +
      '</ul>' +
      '<div class="callout" style="margin-top:16px">' +
      '<strong style="color:var(--text)">Compatibility note</strong>' +
      'Protocol behaviour varies by model and firmware. We confirm what will work in your flat at the site visit — we do not claim compatibility with a named brand ecosystem.' +
      '</div>' +
      '<h3 style="margin-top:18px;font-size:.95rem">Compatible rooms</h3>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">' +
      d.rooms.map(function (r) {
        var room = SmartQuote.roomById(r);
        return '<a class="chip" href="/configure?room=' + r + '"><i data-lucide="' + room.icon + '"></i>' + esc(room.name) + '</a>';
      }).join("") +
      '</div></div>' +

      '<div class="tab-panel" role="tabpanel" id="panel-specs" aria-labelledby="tab-specs" hidden>' +
      '<table class="spec-table"><caption class="sr-only">Technical specifications</caption><tbody>' +
      d.specs.map(function (s) {
        return '<tr><th scope="row">' + esc(s[0]) + '</th><td>' + esc(s[1]) + '</td></tr>';
      }).join("") +
      '<tr><th scope="row">Hub required</th><td>' + (d.needsHub ? "Yes" : "No") + '</td></tr>' +
      '<tr><th scope="row">Unit</th><td>Sold per ' + esc(d.unit) + '</td></tr>' +
      '</tbody></table>' +
      '<p style="font-size:.72rem;color:var(--muted);margin-top:12px">' + esc(protocolName(d.protocol)) + ': ' + esc(proto ? proto.note : "") + ' Specifications are indicative and may change with manufacturer revisions; the site visit confirms the exact model supplied.</p>' +
      '</div>' +

      '<div class="tab-panel" role="tabpanel" id="panel-install" aria-labelledby="tab-install" hidden>' +
      '<div class="buy-row" style="margin-bottom:12px"><span style="font-size:.84rem;color:var(--muted)">Installation estimate, per unit</span>' +
      '<span class="mono" style="font-size:1rem">' + money(d.installFee) + '</span></div>' +
      '<p style="font-size:.88rem;color:var(--text-soft);line-height:1.75">Roughly ' + d.installMinutes + ' minutes per unit for a standard brick-wall switch box in good condition. Time increases for concrete walls, deep chases or a new cable run.</p>' +
      '<h3 style="margin-top:16px;font-size:.95rem">What is in the box</h3>' +
      '<ul class="check-list" style="margin-top:10px">' +
      d.includes.map(function (i) {
        return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 12 5 5L20 7"/></svg>' + esc(i) + '</li>';
      }).join("") +
      '</ul>' +
      '<div class="min-note" style="margin-top:16px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v.01M11 12h1v5h1"/></svg>' +
      '<span>Minimum installation job is ' + money(C.install.minimumJob) + '. Small single-device jobs are grouped or adjusted at the site visit.</span></div>' +
      '</div>' +

      '<div class="tab-panel" role="tabpanel" id="panel-warranty" aria-labelledby="tab-warranty" hidden>' +
      '<p style="font-size:.88rem;color:var(--text-soft);line-height:1.75">Installation labour carries a ' + C.warranty.installationMonths + '-month warranty covering loose connections, mounting, alignment and scene programming. The device itself carries a ' + C.warranty.deviceMonths + '-month manufacturer warranty against hardware failure, handled through us as your point of contact.</p>' +
      '<ul class="check-list" style="margin-top:12px">' +
      '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 12 5 5L20 7"/></svg>Covered: hardware failure, fitting faults, track misalignment</li>' +
      '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m5 12 5 5L20 7"/></svg>Covered: scene programming corrections in the first 30 days</li>' +
      '<li class="is-warn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v.01M11 12h1v5h1"/></svg>Not covered: water damage, voltage spikes, physical breakage</li>' +
      '</ul>' +
      '<p style="margin-top:12px"><a class="link-under" href="/policy#warranty">Read the full installation and warranty terms</a></p>' +
      '</div>' +
      '</div>' +

      '<div>' +
      '<div class="buy-card">' +
      '<div><div class="mono" style="font-size:.6rem;letter-spacing:.14em;color:var(--muted)">INDICATIVE PRICE</div>' +
      '<div class="dd-price-row" style="margin-top:4px">' +
      '<span class="dd-price">' + money(d.price) + '</span>' +
      '<small style="font-size:.72rem;color:var(--muted)">per ' + esc(d.unit) + '</small>' +
      '</div></div>' +
      '<div class="buy-row">' +
      '<div class="stepper stepper--lg" role="group" aria-label="Quantity">' +
      '<button type="button" data-qty-minus aria-label="Decrease quantity"><i data-lucide="minus"></i></button>' +
      '<span class="qty" id="ddQty" aria-live="polite">1</span>' +
      '<button type="button" data-qty-plus aria-label="Increase quantity"><i data-lucide="plus"></i></button>' +
      '</div>' +
      '<div style="text-align:right"><div class="mono" style="font-size:1.05rem" id="ddLineTotal">' + money(d.price) + '</div>' +
      '<div style="font-size:.62rem;color:var(--muted)">devices only</div></div>' +
      '</div>' +
      '<hr class="dashed-rule">' +
      '<div class="buy-line"><span>Installation per unit (est.)</span><span class="mono">' + money(d.installFee) + '</span></div>' +
      '<div class="buy-line"><span>Device subtotal</span><span class="mono" id="ddDeviceTotal">' + money(d.price) + '</span></div>' +
      '<label class="field">' +
      '<span class="field-label">Add to which room?</span>' +
      '<select class="input" id="ddRoom">' +
      d.rooms.map(function (r) {
        return '<option value="' + r + '">' + esc(SmartQuote.roomById(r).name) + '</option>';
      }).join("") +
      '</select></label>' +
      '<button class="btn btn--primary btn--block" type="button" id="ddAdd">Add to my setup</button>' +
      '<button class="btn btn--ghost btn--block" type="button" id="ddAsk">Ask on WhatsApp</button>' +
      '<p class="qs-note">Nothing is charged here. The quote stays indicative until a site survey confirms wiring and switch-box conditions.</p>' +
      '</div>' +
      '</div>' +
      '</div>';

    Smart.icons();

    /* tabs */
    var tabs = root.querySelectorAll(".tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.setAttribute("aria-selected", String(t === tab));
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = t !== tab;
        });
      });
      tab.addEventListener("keydown", function (e) {
        var arr = Array.prototype.slice.call(tabs);
        var i = arr.indexOf(tab);
        if (e.key === "ArrowRight") { arr[(i + 1) % arr.length].focus(); e.preventDefault(); }
        if (e.key === "ArrowLeft") { arr[(i - 1 + arr.length) % arr.length].focus(); e.preventDefault(); }
      });
    });

    /* qty */
    var qty = 1;
    var qtyEl = document.getElementById("ddQty");
    var lineEl = document.getElementById("ddLineTotal");
    var devEl = document.getElementById("ddDeviceTotal");

    function paint() {
      qtyEl.textContent = qty;
      lineEl.textContent = money(d.price * qty);
      devEl.textContent = money(d.price * qty);
      root.querySelector("[data-qty-minus]").disabled = qty <= 1;
      root.querySelector("[data-qty-plus]").disabled = qty >= C.limits.maxQtyPerDevice;
    }
    root.querySelector("[data-qty-minus]").addEventListener("click", function () { qty = Math.max(1, qty - 1); paint(); });
    root.querySelector("[data-qty-plus]").addEventListener("click", function () { qty = Math.min(C.limits.maxQtyPerDevice, qty + 1); paint(); });
    paint();

    document.getElementById("ddAdd").addEventListener("click", function () {
      var roomId = document.getElementById("ddRoom").value;
      var cfg = Smart.sanitise(Smart.configData);
      var room = cfg.rooms.filter(function (r) { return r.id === roomId; })[0];
      if (!room) {
        if (cfg.rooms.length >= C.limits.maxRooms) {
          Smart.toast("Room limit reached. Remove a room first.", { type: "error" });
          return;
        }
        room = { id: roomId, items: [] };
        cfg.rooms.push(room);
      }
      var existing = room.items.filter(function (i) { return i.id === d.id; })[0];
      if (existing) {
        if (existing.qty + qty > C.limits.maxQtyPerDevice) {
          Smart.toast("Maximum " + C.limits.maxQtyPerDevice + " per room.", { type: "error" });
          return;
        }
        existing.qty += qty;
      } else {
        room.items.push({ id: d.id, qty: qty });
      }
      Smart.saveConfig(cfg);
      Smart.toast(qty + " × " + d.name + " added to " + SmartQuote.roomById(roomId).name, {
        type: "success", actionLabel: "Open plan", onAction: function () { location.href = "/configure"; }
      });
    });

    document.getElementById("ddAsk").addEventListener("click", function () {
      Smart.whatsapp("Assalamu alaikum, I want to know more about the " + d.name + " (" + money(d.price) + " per " + d.unit + "). Is it suitable for my flat in Dhaka?");
    });

    /* related */
    var related = relatedFor(d);
    var relSection = document.getElementById("relatedSection");
    var relGrid = document.getElementById("relatedGrid");
    if (related.length) {
      relGrid.innerHTML = related.map(cardMini).join("");
      relSection.hidden = false;
    }

    Smart.initImageFade(document);
    rememberView(d.id);
    renderRecent(d.id);
  }

  function renderRecent(excludeId) {
    var list = recentDevices(excludeId);
    if (!list.length) return;
    var host = document.getElementById("relatedSection");
    if (!host) return;
    var wrap = document.createElement("div");
    wrap.style.marginTop = "28px";
    wrap.innerHTML = '<span class="eyebrow" style="margin-bottom:12px;display:inline-flex">Recently viewed</span>' +
      '<div class="related-strip" style="margin-top:10px">' + list.map(function (d) {
        var room = SmartQuote.roomById(d.rooms[0]);
        return '<a class="teaser-row" href="/device?id=' + d.id + '" style="text-decoration:none">' +
          '<img src="' + d.image + '" alt="" width="36" height="36" loading="lazy" style="width:36px;height:36px;border-radius:6px;object-fit:cover" data-fallback="/assets/img/fallback.svg">' +
          '<span class="tr-n">' + esc(d.name) + '</span><span class="tr-p">' + money(d.price) + '</span></a>';
      }).join("") + "</div>";
    host.appendChild(wrap);
    Smart.initImageFade(wrap);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!device) { notFound(); return; }
    render(device);
  });
})();
