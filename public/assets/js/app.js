/* ==========================================================================
   app.js — landing page UI. Reads everything from data.js + SmartQuote.
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;
  var esc = Smart.esc;
  var money = SmartQuote.format;

  /* ---------- hero photo + parallax ---------- */
  function initHero() {
    var bg = document.getElementById("heroBg");
    if (bg) bg.style.backgroundImage = 'url("' + ASSETS.hero + '")';

    var card = document.getElementById("planCard");
    var chip = document.getElementById("planChip");
    if (!card || !chip) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    var raf = null;
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        card.style.transform = "perspective(900px) rotateX(" + (py * -2.2) + "deg) rotateY(" + (px * 2.6) + "deg)";
        chip.style.transform = "translate(" + (px * 14) + "px," + (py * 10) + "px)";
      });
    });
    card.addEventListener("mouseleave", function () {
      card.style.transform = "";
      chip.style.transform = "";
    });
  }

  /* ---------- floor plan highlight sequence ---------- */
  function initPlanCycle() {
    var shapes = document.querySelectorAll("[data-room-shape]");
    if (!shapes.length) return;
    var labels = document.querySelectorAll(".plan-svg .room-label");
    var chipLabel = document.getElementById("planChipLabel");
    var chipValue = document.getElementById("planChipValue");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var sequence = ROOMS.map(function (room) {
      var suggested = room.suggested.slice(0, 4);
      var cfg = { rooms: [{ id: room.id, items: suggested.map(function (id) { return { id: id, qty: 1 }; }) }] };
      var t = SmartQuote.totals(cfg);
      return { id: room.id, name: room.name, devices: t.deviceCount, total: t.total };
    });

    var i = 0;
    function apply(index) {
      shapes.forEach(function (s) {
        var on = s.dataset.roomShape === sequence[index].id;
        s.classList.toggle("is-on", on);
      });
      labels.forEach(function (l) {
        var on = l.textContent.trim().toLowerCase().indexOf(sequence[index].name.split(" ")[0].toLowerCase()) === 0;
        l.classList.toggle("is-on", on);
      });
      if (chipLabel) chipLabel.textContent = sequence[index].name;
      if (chipValue) chipValue.textContent = sequence[index].devices + " devices · " + money(sequence[index].total);
      var chip = document.getElementById("planChip");
      if (chip) {
        chip.classList.remove("pop-in");
        void chip.offsetWidth;
        chip.classList.add("pop-in");
      }
    }

    apply(0);
    if (reduce) return;
    setInterval(function () {
      i = (i + 1) % sequence.length;
      apply(i);
    }, 3200);
  }

  /* ---------- marquee ---------- */
  function initMarquee() {
    var track = document.getElementById("marqueeTrack");
    if (!track) return;
    var items = TRUST_LINES.concat(TRUST_LINES);
    track.innerHTML = items.map(function (t) {
      return '<span class="marquee-item"><i data-lucide="' + t.icon + '"></i>' + esc(t.text) + "</span>";
    }).join("");
    Smart.icons();
  }

  /* ---------- rooms ---------- */
  var PLAN_GLYPH = {
    sofa: '<rect x="14" y="30" width="92" height="30" rx="4"/><rect x="14" y="22" width="92" height="10" rx="3"/><rect x="20" y="60" width="14" height="34" rx="3"/><rect x="86" y="60" width="14" height="34" rx="3"/><rect x="44" y="66" width="32" height="22" rx="2" stroke-dasharray="2 3"/>',
    bed: '<rect x="16" y="26" width="88" height="66" rx="3"/><rect x="16" y="26" width="88" height="16" rx="3"/><rect x="26" y="32" width="26" height="8" rx="2"/><rect x="68" y="32" width="26" height="8" rx="2"/><path d="M16 56h88"/>',
    kitchen: '<rect x="14" y="22" width="92" height="24" rx="2"/><rect x="14" y="74" width="52" height="24" rx="2"/><circle cx="86" cy="86" r="12"/><path d="M24 22v24M40 22v24"/>',
    bath: '<rect x="16" y="52" width="66" height="30" rx="8"/><circle cx="86" cy="34" r="12"/><path d="M30 52v-8a10 10 0 0 1 20 0"/>',
    balcony: '<path d="M14 24h92v18H14z"/><path d="M20 42v52M106 42v52M20 60h86" stroke-dasharray="3 3"/><circle cx="44" cy="72" r="8"/><circle cx="76" cy="76" r="6"/>',
    desk: '<rect x="18" y="46" width="84" height="20" rx="2"/><rect x="50" y="66" width="8" height="28"/><rect x="34" y="94" width="44" height="6" rx="2"/><rect x="30" y="26" width="28" height="16" rx="2"/>'
  };

  function planGlyph(name) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><g class="rp-line" stroke-linecap="round" stroke-linejoin="round">' +
      (PLAN_GLYPH[name] || PLAN_GLYPH.sofa) + "</g></svg>";
  }

  function initRooms() {
    var grid = document.getElementById("roomGrid");
    if (!grid) return;
    grid.innerHTML = ROOMS.map(function (room) {
      return '<button class="room-tile reveal" type="button" data-add-room="' + room.id + '">' +
        '<span class="rt-plus" aria-hidden="true"><i data-lucide="plus"></i></span>' +
        '<span class="rt-plan">' + planGlyph(room.plan) + '</span>' +
        '<span>' +
        '<h3>' + esc(room.name) + '</h3>' +
        '<span class="rt-meta">' + room.suggested.length + ' suggested</span>' +
        '</span>' +
        '</button>';
    }).join("");

    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-add-room]");
      if (!btn) return;
      var id = btn.dataset.addRoom;
      var ok = Smart.addRoom(id);
      if (!ok) {
        Smart.toast("Your plan already has " + C.limits.maxRooms + " rooms. Remove one to add another.", { type: "error" });
        return;
      }
      var room = SmartQuote.roomById(id);
      Smart.toast(room.name + " added to your plan", { type: "success", actionLabel: "Open", onAction: function () { location.href = "/configure"; } });
      setTimeout(function () { location.href = "/configure?room=" + id; }, 550);
    });
    Smart.icons();
  }

  /* ---------- packages ---------- */
  function initPackages() {
    var grid = document.getElementById("pkgGrid");
    if (!grid) return;
    grid.innerHTML = PACKAGES.map(function (pkg) {
      var cfg = { rooms: [{ id: "living", items: pkg.deviceList }] };
      var t = SmartQuote.totals(cfg);
      var featured = pkg.id === "whole-home";
      var totalDevices = pkg.deviceList.reduce(function (s, d) { return s + d.qty; }, 0);
      return '<article class="pkg reveal' + (featured ? ' is-featured' : '') + '">' +
        (featured ? '<span class="pkg-flag">Most chosen</span>' : '') +
        '<div class="pkg-head">' +
        '<span class="mono">' + pkg.rooms + ' room' + (pkg.rooms > 1 ? 's' : '') + ' · ' + totalDevices + ' devices</span>' +
        '<h3>' + esc(pkg.name) + '</h3>' +
        '<div class="pkg-price">' + money(pkg.price || t.deviceTotal) + '<small>devices, indicative</small></div>' +
        '</div>' +
        '<div class="pkg-body"><ul>' +
        pkg.includes.map(function (i) {
          return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>' + esc(i) + '</li>';
        }).join("") +
        '</ul>' +
        '<p style="font-size:.74rem;color:var(--muted);border-top:1px dashed var(--border-strong);padding-top:10px"><strong style="color:var(--text-soft)">Best for:</strong> ' + esc(pkg.bestFor) + '</p>' +
        '</div>' +
        '<div class="pkg-foot">' +
        '<div class="pkg-meta"><span class="chip">Install est. ' + money(pkg.installFee) + '</span></div>' +
        '<a class="btn btn--dark btn--block" href="/configure?package=' + pkg.id + '">Customise this</a>' +
        '</div></article>';
    }).join("");
    Smart.icons();
  }

  /* ---------- device catalogue ---------- */
  var catalogue = {
    query: "",
    category: "",
    protocol: "",
    sort: "featured",
    limit: 12
  };

  function deviceCard(d) {
    var proto = PROTOCOLS.filter(function (p) { return p.id === d.protocol; })[0];
    return '<article class="device-card reveal" data-device-card="' + d.id + '">' +
      '<div class="dc-media">' +
      '<img class="img-fade" src="' + d.image + '" alt="' + esc(d.name) + '" width="480" height="360" loading="lazy" data-fallback="/assets/img/fallback.svg">' +
      '<div class="dc-flags">' +
      '<span class="chip">' + esc(proto ? proto.name : d.protocol) + '</span>' +
      (d.needsHub ? '<span class="chip chip--accent"><i data-lucide="router"></i>Hub</span>' : '') +
      '</div></div>' +
      '<div class="dc-body">' +
      '<span class="dc-cat">' + esc(CATEGORY_LABEL[d.category]) + '</span>' +
      '<h3 class="dc-name"><a href="/device?id=' + d.id + '">' + esc(d.name) + '</a></h3>' +
      '<p class="dc-sum">' + esc(d.summary) + '</p>' +
      '<div class="dc-foot">' +
      '<span class="dc-price">' + money(d.price) + '<small>per ' + esc(d.unit) + '</small></span>' +
      '<button class="dc-add" type="button" data-quick-add="' + d.id + '" aria-label="Add ' + esc(d.name) + ' to my setup" title="Add to my setup">' +
      '<i data-lucide="plus"></i></button>' +
      '</div></div></article>';
  }

  function filtered() {
    var q = catalogue.query.trim().toLowerCase();
    var list = DEVICES.filter(function (d) {
      if (catalogue.category && d.category !== catalogue.category) return false;
      if (catalogue.protocol && d.protocol !== catalogue.protocol) return false;
      if (!q) return true;
      var hay = (d.name + " " + d.summary + " " + CATEGORY_LABEL[d.category] + " " + d.protocol).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    if (catalogue.sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    else if (catalogue.sort === "high") list.sort(function (a, b) { return b.price - a.price; });
    else if (catalogue.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return list;
  }

  function renderDevices() {
    var grid = document.getElementById("deviceGrid");
    var empty = document.getElementById("devicesEmpty");
    var count = document.getElementById("resultCount");
    var more = document.getElementById("showMore");
    var reset = document.getElementById("resetFilters");
    if (!grid) return;

    var list = filtered();
    var shown = list.slice(0, catalogue.limit);
    grid.innerHTML = shown.map(deviceCard).join("");
    if (empty) empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;

    if (count) {
      count.textContent = list.length === 0
        ? "No devices match these filters."
        : "Showing " + shown.length + " of " + list.length + " device" + (list.length === 1 ? "" : "s") +
          (catalogue.category ? " in " + CATEGORY_LABEL[catalogue.category] : "");
    }
    if (more) more.hidden = list.length <= catalogue.limit;
    if (reset) reset.hidden = !catalogue.query && !catalogue.category && !catalogue.protocol;

    var clear = document.getElementById("devSearchClear");
    if (clear) clear.hidden = !catalogue.query;

    Smart.icons();
    Smart.observeReveals(grid);
  }

  function initCatalogue() {
    var grid = document.getElementById("deviceGrid");
    if (!grid) return;

    var tabs = document.getElementById("catTabs");
    if (tabs) {
      tabs.innerHTML = '<button class="cat-tab" type="button" data-category="" aria-pressed="true">All</button>' +
        CATEGORIES.map(function (c) {
          return '<button class="cat-tab" type="button" data-category="' + c.id + '" aria-pressed="false">' + esc(c.name) + '</button>';
        }).join("");
    }

    var protoSel = document.getElementById("protocolFilter");
    if (protoSel) {
      protoSel.innerHTML = '<option value="">All protocols</option>' + PROTOCOLS.map(function (p) {
        return '<option value="' + p.id + '">' + esc(p.name) + '</option>';
      }).join("");
    }

    var search = document.getElementById("devSearch");
    if (search) {
      search.addEventListener("input", function () {
        catalogue.query = search.value;
        catalogue.limit = 12;
        renderDevices();
      });
    }
    var clearBtn = document.getElementById("devSearchClear");
    if (clearBtn) clearBtn.addEventListener("click", function () {
      catalogue.query = "";
      if (search) search.value = "";
      renderDevices();
      if (search) search.focus();
    });

    if (tabs) tabs.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-category]");
      if (!btn) return;
      catalogue.category = btn.dataset.category;
      catalogue.limit = 12;
      tabs.querySelectorAll(".cat-tab").forEach(function (t) {
        t.setAttribute("aria-pressed", String(t === btn));
      });
      renderDevices();
    });

    if (protoSel) protoSel.addEventListener("change", function () {
      catalogue.protocol = protoSel.value;
      catalogue.limit = 12;
      renderDevices();
    });

    var sortSel = document.getElementById("deviceSort");
    if (sortSel) sortSel.addEventListener("change", function () {
      catalogue.sort = sortSel.value;
      renderDevices();
    });

    var more = document.getElementById("showMore");
    if (more) more.addEventListener("click", function () {
      catalogue.limit += 12;
      renderDevices();
    });

    function resetAll() {
      catalogue = { query: "", category: "", protocol: "", sort: "featured", limit: 12 };
      if (search) search.value = "";
      if (protoSel) protoSel.value = "";
      if (sortSel) sortSel.value = "featured";
      if (tabs) tabs.querySelectorAll(".cat-tab").forEach(function (t, i) {
        t.setAttribute("aria-pressed", String(i === 0));
      });
      renderDevices();
    }
    var resetBtn = document.getElementById("resetFilters");
    if (resetBtn) resetBtn.addEventListener("click", resetAll);
    var emptyReset = document.getElementById("emptyReset");
    if (emptyReset) emptyReset.addEventListener("click", resetAll);

    // footer category deep-link
    document.addEventListener("click", function (e) {
      var link = e.target.closest("[data-cat]");
      if (!link) return;
      catalogue.category = link.dataset.cat;
      catalogue.limit = 12;
      if (tabs) tabs.querySelectorAll(".cat-tab").forEach(function (t) {
        t.setAttribute("aria-pressed", String(t.dataset.category === catalogue.category));
      });
      renderDevices();
    });

    // quick add
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-quick-add]");
      if (!btn) return;
      e.preventDefault();
      var d = SmartQuote.deviceById(btn.dataset.quickAdd);
      if (!d) return;
      var cfg = Smart.sanitise(Smart.configData);
      var target = cfg.rooms.filter(function (r) { return d.rooms.indexOf(r.id) !== -1; })[0];
      if (!target) {
        if (cfg.rooms.length >= C.limits.maxRooms) {
          Smart.toast("Room limit reached. Remove a room first.", { type: "error" });
          return;
        }
        target = { id: d.rooms[0], items: [] };
        cfg.rooms.push(target);
      }
      var existing = target.items.filter(function (i) { return i.id === d.id; })[0];
      if (existing) {
        if (existing.qty >= C.limits.maxQtyPerDevice) {
          Smart.toast("Maximum " + C.limits.maxQtyPerDevice + " of this device per room.", { type: "error" });
          return;
        }
        existing.qty += 1;
      } else {
        target.items.push({ id: d.id, qty: 1 });
      }
      Smart.saveConfig(cfg);
      btn.classList.add("is-added");
      btn.innerHTML = '<i data-lucide="check"></i>';
      Smart.icons();
      Smart.toast(d.name + " added to " + SmartQuote.roomById(target.id).name, {
        type: "success",
        actionLabel: "View plan",
        onAction: function () { location.href = "/configure"; }
      });
      setTimeout(function () {
        btn.classList.remove("is-added");
        btn.innerHTML = '<i data-lucide="plus"></i>';
        Smart.icons();
      }, 1600);
    });

    var params = new URLSearchParams(location.search);
    if (params.get("cat")) catalogue.category = params.get("cat");
    renderDevices();
  }

  /* ---------- teaser ---------- */
  function initTeaser() {
    var card = document.getElementById("teaserCard");
    if (!card) return;
    var items = [
      { id: "sw-2gang", qty: 2 },
      { id: "dimmer-1gang", qty: 1 },
      { id: "hub-gateway", qty: 1 }
    ];
    var cfg = { rooms: [{ id: "living", items: items }] };
    var t = SmartQuote.totals(cfg);

    card.innerHTML =
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
      '<span class="mono" style="font-size:.6rem;letter-spacing:.14em;color:var(--muted)">LIVING ROOM · DRAFT</span>' +
      '<span class="chip chip--sage" style="margin-left:auto">' + t.deviceCount + ' devices</span></div>' +
      items.map(function (item) {
        var d = SmartQuote.deviceById(item.id);
        return '<div class="teaser-row"><span class="tr-n">' + esc(d.name) + '</span>' +
          '<span class="tr-p">×' + item.qty + '</span>' +
          '<span class="mono" style="font-size:.76rem">' + money(d.price * item.qty) + '</span></div>';
      }).join("") +
      '<hr class="dashed-rule">' +
      '<div class="buy-line"><span>Installation est.</span><span class="mono">' + money(t.installTotal + t.hubTotal) + '</span></div>' +
      '<div class="buy-row"><span style="font-size:.74rem;color:var(--muted)">Indicative total</span>' +
      '<span class="mono" style="font-size:1.25rem;letter-spacing:-.03em">' + money(t.total) + '</span></div>' +
      '<a class="btn btn--primary btn--block btn--sm" href="/configure">Open the full configurator</a>';
  }

  /* ---------- scenes ---------- */
  function initScenes() {
    var grid = document.getElementById("sceneGrid");
    if (!grid) return;
    grid.innerHTML = SCENES.map(function (s) {
      return '<article class="scene-card reveal">' +
        '<div class="sc-head"><span class="sc-icon"><i data-lucide="' + s.icon + '"></i></span><h3>' + esc(s.name) + '</h3></div>' +
        '<div class="timeline">' + s.steps.map(function (step) {
          return '<div class="tl-item"><span class="tl-dot" aria-hidden="true"></span><span>' + esc(step) + '</span></div>';
        }).join("") + '</div></article>';
    }).join("");
    Smart.icons();
  }

  /* ---------- dashboard teaser ---------- */
  function initDashTeaser() {
    var wrap = document.getElementById("dashTeaserRooms");
    if (!wrap) return;
    var sample = [
      { id: "living", items: [{ id: "sw-2gang", qty: 2 }, { id: "curtain-motor", qty: 1 }, { id: "dimmer-1gang", qty: 1 }] },
      { id: "bedroom", items: [{ id: "sw-2gang", qty: 1 }, { id: "motion-sensor", qty: 1 }, { id: "curtain-motor", qty: 1 }] },
      { id: "kitchen", items: [{ id: "sw-1gang", qty: 1 }, { id: "leak-sensor", qty: 1 }] }
    ];
    wrap.innerHTML = sample.map(function (r) {
      var room = SmartQuote.roomById(r.id);
      var on = r.items.slice(0, 2);
      return '<div class="dash-room">' +
        '<div class="dr2-head"><i data-lucide="' + room.icon + '"></i><h3>' + esc(room.name) + '</h3>' +
        '<span class="dr2-count">' + r.items.length + '</span></div>' +
        '<div class="dr2-devices">' + on.map(function (i) {
          var d = SmartQuote.deviceById(i.id);
          return '<div class="dr2-dev is-on"><span class="switch" aria-hidden="true" style="--x:0" data-static="on"></span><span class="dname">' + esc(d.name) + '</span><span class="dstate">ON</span></div>';
        }).join("") + '</div></div>';
    }).join("");
    Smart.icons();
  }

  /* ---------- process / reviews / faq ---------- */
  function initProcess() {
    var grid = document.getElementById("processGrid");
    if (grid) {
      grid.innerHTML = PROCESS.map(function (p) {
        return '<div class="process-step reveal"><span class="ps-num">' + p.n + '</span>' +
          '<h3>' + esc(p.title) + '</h3><p>' + esc(p.text) + '</p></div>';
      }).join("");
    }
    var img = document.getElementById("processImg");
    if (img) {
      img.src = ASSETS.process;
      img.dataset.fallback = "/assets/img/fallback.svg";
    }
  }

  function initReviews() {
    var grid = document.getElementById("reviewGrid");
    if (!grid) return;
    grid.innerHTML = REVIEWS.slice(0, 6).map(function (r) {
      var stars = "";
      for (var i = 1; i <= 5; i++) {
        stars += '<svg viewBox="0 0 24 24" aria-hidden="true" class="' + (i <= r.rating ? "" : "off") + '"><path d="m12 2 3 6.5 7 .9-5 4.8 1.2 7L12 17.8 5.8 21.2 7 14.2l-5-4.8 7-.9z"/></svg>';
      }
      return '<article class="review reveal">' +
        '<div class="stars" aria-label="' + r.rating + ' out of 5">' + stars + '</div>' +
        '<p>' + esc(r.text) + '</p>' +
        '<div class="rev-who">' +
        '<img class="avatar" src="' + r.avatar + '" alt="" width="32" height="32" loading="lazy" data-fallback="/assets/img/fallback.svg">' +
        '<div><div class="nm">' + esc(r.name) + '</div><div class="ar">' + esc(r.area) + ' · ' + esc(r.setup) + '</div></div>' +
        '</div></article>';
    }).join("");
    Smart.icons();
  }

  function initFaq() {
    var list = document.getElementById("faqList");
    if (!list) return;
    list.innerHTML = FAQ.map(function (f, i) {
      return '<div class="faq-item">' +
        '<button class="faq-q" type="button" aria-expanded="false" aria-controls="faqA' + i + '">' +
        '<span>' + esc(f.q) + '</span>' +
        '<span class="fq-ico" aria-hidden="true"><i data-lucide="plus"></i></span></button>' +
        '<div class="faq-a" id="faqA' + i + '" role="region"><div class="faq-a-inner">' + esc(f.a) + '</div></div>' +
        '</div>';
    }).join("");

    list.addEventListener("click", function (e) {
      var btn = e.target.closest(".faq-q");
      if (!btn) return;
      var panel = document.getElementById(btn.getAttribute("aria-controls"));
      var open = btn.getAttribute("aria-expanded") === "true";
      list.querySelectorAll(".faq-q").forEach(function (b) {
        b.setAttribute("aria-expanded", "false");
        var p = document.getElementById(b.getAttribute("aria-controls"));
        if (p) p.style.height = "0px";
      });
      if (!open) {
        btn.setAttribute("aria-expanded", "true");
        panel.style.height = panel.firstElementChild.offsetHeight + "px";
      }
    });
    Smart.icons();
  }

  function initStatsAndLayout() {
    var wrap = document.getElementById("teaserWrap");
    if (wrap && window.matchMedia("(min-width: 900px)").matches) {
      wrap.style.gridTemplateColumns = "1fr 420px";
    }
    var faqWrap = document.getElementById("faqWrap");
    if (faqWrap && window.matchMedia("(min-width: 900px)").matches) {
      faqWrap.style.gridTemplateColumns = "340px minmax(0,1fr)";
    }
    var media = document.getElementById("processMedia");
    if (media && window.matchMedia("(min-width: 768px)").matches) {
      media.style.gridTemplateColumns = "minmax(0,1fr) minmax(0,1fr)";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHero();
    initPlanCycle();
    initMarquee();
    initRooms();
    initPackages();
    initCatalogue();
    initTeaser();
    initScenes();
    initDashTeaser();
    initProcess();
    initReviews();
    initFaq();
    initStatsAndLayout();
    Smart.icons();
    Smart.observeReveals(document);
    Smart.initImageFade(document);
  });
})();
