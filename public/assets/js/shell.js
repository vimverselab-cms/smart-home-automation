/* ==========================================================================
   shell.js — renders the shared header, mobile menu, WhatsApp bubble,
   footer and back-to-top on every page so they never drift apart.
   Page marks itself with <body data-page="index|devices|configure|...">
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;
  var esc = Smart.esc;

  var NAV = [
    { id: "devices", label: "Devices", href: "/#devices" },
    { id: "rooms", label: "Rooms", href: "/#rooms" },
    { id: "configure", label: "Configurator", href: "/configure" },
    { id: "packages", label: "Packages", href: "/#packages" },
    { id: "dashboard", label: "Demo", href: "/dashboard" },
    { id: "process", label: "Process", href: "/#process" }
  ];

  var page = document.body.dataset.page || "";

  function logoMark(size) {
    return '<span class="brand-mark" aria-hidden="true">' +
      '<i data-lucide="house-plug" style="width:' + (size || 19) + 'px;height:' + (size || 19) + 'px"></i>' +
      '</span>';
  }

  function brandBlock() {
    return '<a class="brand" href="/" aria-label="' + esc(C.brandName) + ' home">' +
      logoMark() +
      '<span><span class="brand-name">' + esc(C.brandName) + '</span>' +
      '<span class="brand-sub">Smart home studio · Dhaka</span></span>' +
      '</a>';
  }

  function themeButton(extraClass) {
    return '<button class="icon-btn theme-toggle ' + (extraClass || "") + '" type="button" data-theme-toggle aria-label="Switch theme">' +
      '<i data-lucide="sun" class="icon-sun" aria-hidden="true"></i>' +
      '<i data-lucide="moon" class="icon-moon" aria-hidden="true"></i>' +
      '</button>';
  }

  function header() {
    var links = NAV.map(function (n) {
      var current = n.id === page || (page === "device" && n.id === "devices");
      return '<a class="nav-link" href="' + n.href + '"' + (current ? ' aria-current="page"' : '') + '>' + n.label + '</a>';
    }).join("");

    return '<div class="shell"><nav class="nav" aria-label="Main">' +
      brandBlock() +
      '<div class="nav-links">' + links + '</div>' +
      '<div class="nav-actions">' +
      themeButton() +
      '<a class="btn btn--ghost btn--sm" href="/dashboard">Try the demo</a>' +
      '<a class="btn btn--primary btn--sm" href="/configure">Build my setup</a>' +
      '<button class="icon-btn hamburger" type="button" data-open-menu aria-label="Open menu" aria-controls="mobileMenu" aria-expanded="false">' +
      '<i data-lucide="menu" aria-hidden="true"></i></button>' +
      '</div></nav></div>';
  }

  function mobileMenu() {
    var links = NAV.map(function (n, i) {
      return '<a class="mm-link" href="' + n.href + '" style="--i:' + i + '">' + n.label +
        '<span>0' + (i + 1) + '</span></a>';
    }).join("");
    return '<div class="mobile-menu" id="mobileMenu" aria-hidden="true" aria-label="Menu">' +
      '<div class="mm-head">' + brandBlock() +
      '<button class="icon-btn" type="button" data-close-menu aria-label="Close menu">' +
      '<i data-lucide="x" aria-hidden="true"></i></button></div>' +
      '<div class="mm-body">' + links +
      '<a class="mm-link" href="/book" style="--i:' + NAV.length + '">Book a visit<span>09</span></a>' +
      '<a class="mm-link" href="/policy" style="--i:' + (NAV.length + 1) + '">Policies<span>10</span></a>' +
      '</div>' +
      '<div class="mm-foot">' +
      '<a class="btn btn--primary btn--block" href="/configure">Build my setup</a>' +
      '<div style="display:flex;gap:8px">' +
      '<a class="btn btn--ghost" style="flex:1" href="/dashboard">Demo dashboard</a>' +
      themeButton() +
      '</div>' +
      '<p style="font-size:.7rem;color:var(--muted)">Indicative pricing - confirmed after a site survey.</p>' +
      '</div></div>';
  }

  function waBubble() {
    return '<a class="wa-bubble" href="' + C.whatsappLink(C.whatsappHello) + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' +
      '<span class="wa-tip">Send your floor plan and we will plan the rooms</span>' +
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.07 4.47.71.31 1.26.49 1.69.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.4 9.4 0 0 1-4.79-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.38 9.38 0 0 1-1.44-5.01c0-5.19 4.23-9.41 9.42-9.41 2.51 0 4.87.98 6.65 2.76a9.35 9.35 0 0 1 2.75 6.66c0 5.19-4.23 9.41-9.41 9.41zM20.5 3.49A11.86 11.86 0 0 0 12.04 0C5.46 0 .11 5.34.1 11.91c0 2.1.55 4.15 1.6 5.96L0 24l6.28-1.64a11.9 11.9 0 0 0 5.75 1.46h.01c6.58 0 11.93-5.34 11.94-11.91a11.8 11.8 0 0 0-3.48-8.42z"/></svg>' +
      '</a>';
  }

  function footer() {
    var devCats = ["switch", "lighting", "curtain", "sensor", "camera", "climate", "lock", "hub"];
    var cats = devCats.map(function (id) {
      return '<li><a href="/#devices" data-cat="' + id + '">' + esc(CATEGORY_LABEL[id]) + '</a></li>';
    }).join("");
    var rooms = ROOMS.map(function (r) {
      return '<li><a href="/configure?room=' + r.id + '">' + esc(r.name) + '</a></li>';
    }).join("");

    return '<div class="shell">' +
      '<div class="footer-cta">' +
      '<div><h3>Build your rooms, see the price in 60 seconds.</h3>' +
      '<p>No account, no payment. Indicative pricing - confirmed after a site survey.</p></div>' +
      '<a class="btn btn--primary" href="/configure">Open the configurator <i data-lucide="arrow-right"></i></a>' +
      '</div>' +
      '<div class="footer-grid">' +
      '<div class="footer-brand">' + brandBlock() +
      '<p>' + esc(C.tagline) + ' Smart switches, curtains, sensors, locks and scenes for Dhaka flats - planned on paper before anything is drilled.</p>' +
      '<div class="social-row">' +
      ['facebook', 'instagram', 'youtube', 'music-2'].map(function (ic) {
        return '<a href="#" aria-label="' + ic + '" rel="noopener"><i data-lucide="' + ic + '"></i></a>';
      }).join("") +
      '<a href="' + C.whatsappLink(C.whatsappHello) + '" target="_blank" rel="noopener" aria-label="WhatsApp"><i data-lucide="message-circle"></i></a>' +
      '</div></div>' +
      '<div class="footer-col"><h4>Devices</h4><ul>' + cats +
      '<li><a href="/#packages">Packages</a></li><li><a href="/#devices">Hub guide</a></li></ul></div>' +
      '<div class="footer-col"><h4>Solutions</h4><ul>' + rooms +
      '<li><a href="/#scenes">Scenes</a></li><li><a href="/book">Rented flats</a></li></ul></div>' +
      '<div class="footer-col"><h4>Help</h4><ul>' +
      '<li><a href="/configure">Configurator guide</a></li>' +
      '<li><a href="/#process">Installation process</a></li>' +
      '<li><a href="/policy#warranty">Warranty</a></li>' +
      '<li><a href="/policy#zones">Zone and visit fees</a></li>' +
      '<li><a href="/#faq">FAQ</a></li>' +
      '<li><a href="/book">Book a visit</a></li></ul></div>' +
      '<div class="footer-col"><h4>Contact</h4><ul>' +
      '<li><a href="' + C.whatsappLink(C.whatsappHello) + '" target="_blank" rel="noopener">WhatsApp ' + esc(C.studio.phone) + '</a></li>' +
      '<li><a href="tel:' + esc(C.studio.phone) + '">' + esc(C.studio.phone) + '</a></li>' +
      '<li><a href="mailto:' + esc(C.studio.email) + '">' + esc(C.studio.email) + '</a></li>' +
      '<li>' + esc(C.studio.address) + '</li>' +
      '<li>' + esc(C.studio.hours) + '</li>' +
      '<li><a href="https://maps.google.com/?q=' + encodeURIComponent(C.studio.address) + '" target="_blank" rel="noopener">Get directions</a></li>' +
      '</ul></div>' +
      '</div>' +
      '<div class="footer-bottom">' +
      '<span>&copy; <span data-year>' + new Date().getFullYear() + '</span> ' + esc(C.brandName) + '. A demo theme - no real device connection.</span>' +
      '<nav aria-label="Policies" style="display:flex;gap:14px;flex-wrap:wrap">' +
      '<a href="/policy#privacy">Privacy</a><a href="/policy#terms">Terms</a>' +
      '<a href="/policy#warranty">Installation</a><a href="/policy#refunds">Refunds</a>' +
      '<a href="/policy#demo">Demo disclaimer</a></nav>' +
      '<div class="trust-chips"><span>ZIGBEE</span><span>WI-FI</span><span>MATTER</span><span>IR</span></div>' +
      '</div>' +
      '<div style="padding-bottom:22px;font-size:.7rem;color:#6F8089;max-width:70ch">' +
      'Compatibility varies by model and is confirmed at the site visit. No brand logos are used; protocol names are shown as plain text. ' +
      'The demo dashboard is a simulation with illustrative figures only.</div>' +
      '</div>';
  }

  function render() {
    var h = document.querySelector("[data-shell-header]");
    if (h) h.innerHTML = header();
    var m = document.querySelector("[data-shell-menu]");
    if (m) m.innerHTML = mobileMenu();
    if (!document.querySelector(".wa-bubble")) {
      document.body.insertAdjacentHTML("beforeend", waBubble());
    }
    var f = document.querySelector("[data-shell-footer]");
    if (f) f.innerHTML = footer();
    if (!document.querySelector(".to-top")) {
      document.body.insertAdjacentHTML("beforeend",
        '<button class="to-top" type="button" aria-label="Back to top">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg></button>');
    }
    Smart.icons();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
