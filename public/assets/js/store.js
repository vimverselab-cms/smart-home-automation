/* ==========================================================================
   store.js — shared state, safe storage, toasts, theme, overlays, WhatsApp.
   Exposes window.Smart used by every page.
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;

  /* ---------- safe storage ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  /* ---------- config ---------- */
  var EMPTY = { rooms: [] };

  function sanitiseConfig(raw) {
    if (!raw || !Array.isArray(raw.rooms)) return { rooms: [] };
    var out = { rooms: [] };
    raw.rooms.slice(0, C.limits.maxRooms).forEach(function (room) {
      if (!room || !SmartQuote.roomById(room.id)) return;
      var items = [];
      (Array.isArray(room.items) ? room.items : []).forEach(function (item) {
        var d = SmartQuote.deviceById(item && item.id);
        if (!d) return;
        var qty = Math.min(parseInt(item.qty, 10) || 0, C.limits.maxQtyPerDevice);
        if (qty < 1) return;
        var hit = null;
        for (var i = 0; i < items.length; i++) if (items[i].id === d.id) hit = items[i];
        if (hit) hit.qty = Math.min(hit.qty + qty, C.limits.maxQtyPerDevice);
        else items.push({ id: d.id, qty: qty });
      });
      if (!out.rooms.some(function (r) { return r.id === room.id; })) {
        out.rooms.push({ id: room.id, items: items });
      }
    });
    return out;
  }

  var state = {
    config: sanitiseConfig(read(C.storageKeys.config, EMPTY)),
    draft: read(C.storageKeys.draft, {}),
    bookings: read(C.storageKeys.bookings, []),
    profile: read(C.storageKeys.profile, {})
  };
  if (!Array.isArray(state.bookings)) state.bookings = [];
  if (!state.draft || typeof state.draft !== "object") state.draft = {};

  var listeners = [];

  function emit() {
    listeners.forEach(function (fn) {
      try { fn(state.config); } catch (e) {}
    });
  }

  function saveConfig(next) {
    state.config = sanitiseConfig(next);
    write(C.storageKeys.config, state.config);
    emit();
    return state.config;
  }

  function addRoom(roomId) {
    if (!SmartQuote.roomById(roomId)) return false;
    var cfg = sanitiseConfig(state.config);
    if (cfg.rooms.some(function (r) { return r.id === roomId; })) {
      cfg.rooms.forEach(function (r) {
        if (r.id === roomId && !r.items.length) {
          var room = SmartQuote.roomById(roomId);
          r.items = (room.suggested || []).slice(0, 2).map(function (id) { return { id: id, qty: 1 }; });
        }
      });
      saveConfig(cfg);
      return true;
    }
    if (cfg.rooms.length >= C.limits.maxRooms) return false;
    var room = SmartQuote.roomById(roomId);
    cfg.rooms.push({ id: roomId, items: [] });
    saveConfig(cfg);
    return true;
  }

  function removeRoom(roomId) {
    var cfg = sanitiseConfig(state.config);
    cfg.rooms = cfg.rooms.filter(function (r) { return r.id !== roomId; });
    saveConfig(cfg);
  }

  function setQty(roomId, deviceId, qty) {
    var cfg = sanitiseConfig(state.config);
    var room = null;
    cfg.rooms.forEach(function (r) { if (r.id === roomId) room = r; });
    if (!room) return null;
    var n = parseInt(qty, 10) || 0;
    n = Math.max(0, Math.min(n, C.limits.maxQtyPerDevice));
    var before = room.items.filter(function (i) { return i.id === deviceId; })[0];
    var prevQty = before ? before.qty : 0;
    room.items = room.items.filter(function (i) { return i.id !== deviceId; });
    if (n > 0) room.items.push({ id: deviceId, qty: n });
    saveConfig(cfg);
    return { prevQty: prevQty, qty: n };
  }

  function clearConfig() {
    state.config = { rooms: [] };
    write(C.storageKeys.config, state.config);
    emit();
  }

  function roomOf(config, roomId) {
    var found = null;
    (config.rooms || []).forEach(function (r) { if (r.id === roomId) found = r; });
    return found;
  }

  /* ---------- draft / profile / bookings ---------- */
  function saveDraft(draft) {
    state.draft = draft || {};
    write(C.storageKeys.draft, state.draft);
  }

  function saveProfile(profile) {
    state.profile = profile || {};
    write(C.storageKeys.profile, state.profile);
  }

  function addBooking(booking) {
    state.bookings = (state.bookings || []).slice(-19);
    state.bookings.push(booking);
    write(C.storageKeys.bookings, state.bookings);
    return booking;
  }

  /* ---------- reference ids ---------- */
  function referenceId(date) {
    var d = date || new Date();
    var yy = String(d.getFullYear()).slice(-2);
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var tail = "";
    for (var i = 0; i < 4; i++) tail += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    return C.refPrefix + "-" + yy + mm + dd + "-" + tail;
  }

  /* ---------- toasts ---------- */
  function toastStack() {
    var el = document.getElementById("toasts");
    if (!el) {
      el = document.createElement("div");
      el.id = "toasts";
      el.className = "toast-stack";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(message, opts) {
    opts = opts || {};
    var stack = toastStack();
    var el = document.createElement("div");
    el.className = "toast toast--" + (opts.type || "info");
    var icon = opts.type === "success" ? "check-circle-2" : (opts.type === "error" ? "alert-circle" : "info");
    el.innerHTML = '<i data-lucide="' + icon + '" aria-hidden="true"></i><span></span>';
    el.querySelector("span").textContent = message;
    if (opts.actionLabel && typeof opts.onAction === "function") {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = opts.actionLabel;
      btn.addEventListener("click", function () {
        opts.onAction();
        dismiss();
      });
      el.appendChild(btn);
    }
    stack.appendChild(el);
    if (window.lucide && window.lucide.createIcons) window.lucide.createIcons({ nameAttr: "data-lucide" });
    var timer = setTimeout(dismiss, opts.duration || 4200);
    function dismiss() {
      clearTimeout(timer);
      el.classList.add("is-out");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 300);
    }
    return dismiss;
  }

  /* ---------- theme ---------- */
  function applyTheme(theme, animate) {
    var dark = theme === "dark";
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.add("theme-transition");
      setTimeout(function () { document.documentElement.classList.remove("theme-transition"); }, 300);
    }
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0C1116" : "#F3F2EE");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("title", dark ? "Light theme" : "Dark theme");
      var pressed = btn.querySelector("[data-theme-state]");
      if (pressed) pressed.textContent = dark ? "Dark" : "Light";
    });
  }

  function currentTheme() {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  }

  function setTheme(theme, animate) {
    write(C.storageKeys.theme, theme);
    applyTheme(theme, animate !== false);
  }

  function toggleTheme() {
    setTheme(currentTheme() === "dark" ? "light" : "dark", true);
  }

  /* ---------- escaping ---------- */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- icons ---------- */
  function icons() {
    if (window.lucide && window.lucide.createIcons) {
      window.lucide.createIcons({ nameAttr: "data-lucide" });
    }
  }

  /* ---------- count up ---------- */
  function countUp(el, from, to, format, duration) {
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = format(to);
      return;
    }
    var start = performance.now();
    var span = duration || 520;
    function frame(now) {
      var t = Math.min(1, (now - start) / span);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = format(to);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- whatsapp ---------- */
  function whatsapp(message) {
    window.open(C.whatsappLink(message), "_blank", "noopener");
  }

  /* ---------- overlay helpers ---------- */
  var openOverlays = [];

  function lockScroll(lock) {
    document.body.classList.toggle("overlay-open", lock);
  }

  function registerOverlay(el, opts) {
    opts = opts || {};
    function open() {
      if (!el) return;
      openOverlays.push(el);
      el.classList.add("is-open");
      el.removeAttribute("inert");
      el.setAttribute("aria-hidden", "false");
      lockScroll(true);
      if (opts.onOpen) opts.onOpen();
    }
    function close() {
      if (!el) return;
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
      openOverlays = openOverlays.filter(function (x) { return x !== el; });
      if (!openOverlays.length) lockScroll(false);
      if (opts.onClose) opts.onClose();
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && el.classList.contains("is-open")) {
        close();
        if (opts.returnFocus && typeof opts.returnFocus.focus === "function") opts.returnFocus.focus();
      }
    });
    return { open: open, close: close, el: el };
  }

  /* ---------- scroll effects ---------- */
  function initScrollFx() {
    var header = document.querySelector(".site-header");
    var top = document.querySelector(".to-top");
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("is-stuck", y > 8);
      if (top) top.classList.toggle("is-visible", y > 620);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (top) top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  var revealObserver = null;

  function revealNode(node) {
    if (!node || node.classList.contains("is-in")) return;
    if (!revealObserver) {
      node.classList.add("is-in");
      return;
    }
    // Already inside the viewport at insert time (dynamic grids): show at once.
    var box = node.getBoundingClientRect();
    if (box.top < window.innerHeight * 0.96) {
      node.classList.add("is-in");
      return;
    }
    revealObserver.observe(node);
  }

  /* Pages call this after rendering dynamic markup so new .reveal nodes animate. */
  function observeReveals(root) {
    var scope = root || document;
    scope.querySelectorAll(".reveal").forEach(revealNode);
  }

  function initReveal() {
    if (!("IntersectionObserver" in window)) {
      revealObserver = null;
      document.querySelectorAll(".reveal").forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    observeReveals(document);
  }

  function initImageFade(root) {
    var scope = root || document;
    scope.querySelectorAll("img.img-fade").forEach(function (img) {
      if (img.classList.contains("is-loaded")) return;
      if (img.complete && img.naturalWidth) {
        img.classList.add("is-loaded");
      } else {
        img.addEventListener("load", function () { img.classList.add("is-loaded"); });
        setTimeout(function () { img.classList.add("is-loaded"); }, 3500);
      }
      img.addEventListener("error", function () {
        if (img.dataset.fallback && img.getAttribute("src") !== img.dataset.fallback) {
          img.setAttribute("src", img.dataset.fallback);
          img.classList.add("is-loaded");
        }
      });
    });
  }

  /* ---------- global wiring ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-theme-toggle]");
    if (t) {
      e.preventDefault();
      toggleTheme();
      return;
    }
    var wa = e.target.closest("[data-wa-link]");
    if (wa) {
      e.preventDefault();
      whatsapp(wa.dataset.waMessage || C.whatsappHello);
      return;
    }
    var copy = e.target.closest("[data-copy]");
    if (copy) {
      e.preventDefault();
      var text = copy.dataset.copy;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          toast("Copied " + text, { type: "success" });
        }, function () { toast("Could not copy — select and copy manually.", { type: "error" }); });
      } else {
        toast("Copy not supported in this browser.", { type: "error" });
      }
      return;
    }
    var menuBtn = e.target.closest("[data-open-menu]");
    if (menuBtn) {
      e.preventDefault();
      var mm = document.getElementById("mobileMenu");
      if (mm) {
        mm.classList.add("is-open");
        mm.setAttribute("aria-hidden", "false");
        lockScroll(true);
        var trigger = menuBtn;
        setTimeout(function () {
          var closeBtn = mm.querySelector("[data-close-menu]");
          if (closeBtn) closeBtn.focus();
        }, 30);
        mm.dataset.trigger = "1";
        document.dispatchEvent(new CustomEvent("sh:menu-open", { detail: trigger }));
      }
      return;
    }
    var closeMenu = e.target.closest("[data-close-menu]");
    if (closeMenu) {
      e.preventDefault();
      var menu = document.getElementById("mobileMenu");
      if (menu) {
        menu.classList.remove("is-open");
        menu.setAttribute("aria-hidden", "true");
        lockScroll(false);
      }
      return;
    }
  });

  /* Remember the trigger so focus can return to it when the drawer closes. */
  document.addEventListener("sh:menu-open", function (e) {
    var mm = document.getElementById("mobileMenu");
    if (mm && e.detail && typeof e.detail.focus === "function") mm._returnFocus = e.detail;
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      var drawer = document.getElementById("mobileMenu");
      if (drawer && drawer.classList.contains("is-open")) trapTab(e, drawer);
      return;
    }
    if (e.key !== "Escape") return;
    var mm = document.getElementById("mobileMenu");
    if (mm && mm.classList.contains("is-open")) {
      mm.classList.remove("is-open");
      mm.setAttribute("aria-hidden", "true");
      lockScroll(false);
      var trigger = mm._returnFocus || document.querySelector("[data-open-menu]");
      if (trigger) trigger.focus();
    }
  });

  /* Keep Tab inside the mobile drawer while it is open (focus trap). */
  var FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

  function trapTab(e, container) {
    var items = Array.prototype.filter.call(
      container.querySelectorAll(FOCUSABLE),
      function (el) { return el.offsetParent !== null; }
    );
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function initWhatsappTip() {    var bubble = document.querySelector(".wa-bubble");
    if (!bubble) return;
    try {
      if (sessionStorage.getItem("sh.wa.tipped") === "1") return;
      sessionStorage.setItem("sh.wa.tipped", "1");
    } catch (e) {}
    setTimeout(function () {
      var tip = bubble.querySelector(".wa-tip");
      if (!tip) return;
      tip.classList.add("is-shown");
      setTimeout(function () { tip.classList.remove("is-shown"); }, 5200);
    }, 4000);
  }

  function boot() {
    applyTheme(currentTheme(), false);
    initScrollFx();
    initReveal();
    initImageFade();
    initWhatsappTip();
    icons();
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = new Date().getFullYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.Smart = {
    config: C,
    get state() { return state; },
    get configData() { return state.config; },
    get draft() { return state.draft; },
    get bookings() { return state.bookings; },
    get profile() { return state.profile; },
    addRoom: addRoom,
    removeRoom: removeRoom,
    setQty: setQty,
    clearConfig: clearConfig,
    saveConfig: saveConfig,
    roomOf: roomOf,
    sanitise: sanitiseConfig,
    saveDraft: saveDraft,
    saveProfile: saveProfile,
    addBooking: addBooking,
    referenceId: referenceId,
    toast: toast,
    onChange: function (fn) { if (typeof fn === "function") listeners.push(fn); },
    theme: { set: setTheme, current: currentTheme, toggle: toggleTheme, apply: applyTheme },
    esc: esc,
    money: SmartQuote.format,
    countUp: countUp,
    icons: icons,
    overlay: registerOverlay,
    whatsapp: whatsapp,
    observeReveals: observeReveals,
    initImageFade: initImageFade,
    storage: { read: read, write: write, remove: remove }
  };
})();
