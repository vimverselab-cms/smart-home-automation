/* ==========================================================================
   policy.js — tabbed policy page. Tabs are hash-addressable so links such as
   policy.html#warranty from book.html open the right panel.
   ========================================================================== */
'use strict';

(function () {
  var C = window.CONFIG;
  var esc = Smart.esc;
  var money = SmartQuote.format;

  var TABS = [
    { id: "privacy", label: "Privacy" },
    { id: "terms", label: "Terms of service" },
    { id: "warranty", label: "Installation & warranty" },
    { id: "refunds", label: "Returns & refunds" },
    { id: "zones", label: "Zone & visit fees" },
    { id: "demo", label: "Demo dashboard" }
  ];

  /* Older links may point at #installation; send them to the combined tab. */
  var ALIASES = { installation: "warranty", policy: "privacy", visit: "zones" };

  function content() {
    var covered = C.zones.covered.join(", ");

    return {
      privacy: '<h2>Privacy</h2>' +
        '<p class="updated">Applies to this website and to enquiries sent through it.</p>' +
        '<h3>What this website stores</h3>' +
        '<ul>' +
        '<li><strong>On your device only.</strong> Your room plan, booking draft, saved profile and theme choice are stored in your browser\'s <span class="mono">localStorage</span>. They never leave your device unless you send them to us on WhatsApp.</li>' +
        '<li><strong>No accounts.</strong> There is no login, no tracking pixel and no advertising script on this theme. Nothing is uploaded to a server by the pages themselves.</li>' +
        '<li><strong>You can clear it.</strong> Clearing your browser\'s site data for this page removes every stored key. The configurator also has a "Start over" button that clears the plan.</li>' +
        '</ul>' +
        '<h3>What we receive</h3>' +
        '<p>When you press send in WhatsApp, we receive the message you wrote — including your name, phone number, area, address and the setup you described. We use it only to quote, schedule and carry out the work, and to follow up on warranty.</p>' +
        '<h3>Who we share it with</h3>' +
        '<p>Only with the people who need it to do the job: our installation team and, for warranty claims, the device supplier. We do not sell contact data or add you to marketing lists without asking.</p>' +
        '<h3>How long we keep it</h3>' +
        '<p>Enquiries that do not become jobs are deleted within 90 days. Job records, including the device list and warranty start date, are kept for the warranty period so a claim can be honoured.</p>' +
        '<h3>Your choices</h3>' +
        '<p>Ask us at any time to show, correct or delete what we hold about you. Contact <a class="link-under" href="mailto:' + esc(C.studio.email) + '">' + esc(C.studio.email) + '</a> or message the studio on WhatsApp.</p>',

      terms: '<h2>Terms of service</h2>' +
        '<p class="updated">These terms describe how quotes, visits and installations work.</p>' +
        '<h3>Quotes are indicative</h3>' +
        '<p>Prices shown in the configurator and device catalogue are indicative. They are built from list prices plus estimated installation. A final price is confirmed only after a site survey has checked wiring, switch-box depth, neutral-wire availability, curtain fixing points and Wi-Fi coverage. We do not promise a final price before that visit.</p>' +
        '<h3>Site surveys</h3>' +
        '<p>A survey inside the covered zones is free. Outside those zones a visit fee of ' + money(C.zones.visitFeeOutside) + ' applies, credited against the installation if you proceed. A survey does not commit you to any purchase.</p>' +
        '<h3>Scheduling</h3>' +
        '<p>Preferred dates and slots submitted through this website are requests, not confirmed appointments. We confirm the exact date and time manually on WhatsApp or by phone, subject to team availability and building access.</p>' +
        '<h3>Scope changes</h3>' +
        '<p>If the survey discovers work that was not visible online — a missing neutral wire, concrete chases, a longer curtain track, an extra distribution-board modification — we will explain the change and the revised price before starting. You can decline and keep the survey findings.</p>' +
        '<h3>Compatibility</h3>' +
        '<p>Compatibility varies by device model and firmware. We confirm which devices will work in your flat at the site visit. We do not claim compatibility with any named brand ecosystem, and no brand logos appear on this site.</p>' +
        '<h3>Liability</h3>' +
        '<p>We are responsible for the workmanship of our installation and for replacing faulty hardware under warranty. We are not responsible for pre-existing wiring faults, voltage spikes, water damage or changes made by others after handover.</p>',

      warranty: '<h2>Installation &amp; warranty</h2>' +
        '<p class="updated">What is covered, for how long, and what is not.</p>' +
        '<h3>Installation warranty — ' + C.warranty.installationMonths + ' months</h3>' +
        '<ul>' +
        '<li>Loose or faulty connections we made, mounting failures and track misalignment.</li>' +
        '<li>Scene programming corrections requested within the first 30 days.</li>' +
        '<li>Re-visits needed because of an installation fault are free of charge.</li>' +
        '</ul>' +
        '<h3>Device warranty — ' + C.warranty.deviceMonths + ' months</h3>' +
        '<p>Devices carry the manufacturer\'s ' + C.warranty.deviceMonths + '-month warranty against hardware failure. We act as your point of contact: you message us, we handle the supplier. Replacement hardware is fitted at no additional labour cost within the warranty period.</p>' +
        '<h3>Not covered</h3>' +
        '<ul>' +
        '<li>Water damage, voltage spikes, lightning, pests or physical breakage.</li>' +
        '<li>Devices supplied by you or installed by a third party.</li>' +
        '<li>Firmware changes, account changes or re-pairing done by you after handover, unless you ask us to help.</li>' +
        '<li>Cosmetic wear on switch glass, curtains or paintwork around a fitting.</li>' +
        '</ul>' +
        '<h3>How to claim</h3>' +
        '<p>Message the studio with your reference ID and a short description, ideally with a photo or a 10-second video. We aim to respond within two working days and to visit within five working days inside Dhaka.</p>' +
        '<p><a class="link-under" href="/book">Book a warranty visit</a> · <a class="link-under" href="' + C.whatsappLink("Assalamu alaikum, I need help with a warranty claim") + '" target="_blank" rel="noopener">Message on WhatsApp</a></p>' +
        '<h3 id="installation-detail">How the installation itself runs</h3>' +
        '<ul>' +
        '<li><strong>1 · Configure and enquire.</strong> Build your rooms in the configurator or send a package. Nothing is charged and no account is created.</li>' +
        '<li><strong>2 · Site survey.</strong> We check every switch box for a neutral wire and enough depth, test Wi-Fi at the far corners, measure curtain tracks and confirm where a hub and router will sit. Usually 45–60 minutes.</li>' +
        '<li><strong>3 · Firm quote and schedule.</strong> You receive a written scope and final price based on the survey. Once you approve, we agree an installation date. Typical flats take one or two working days.</li>' +
        '<li><strong>4 · Installation.</strong> We fit, pair, label and test every device, then program the scenes you asked for. Cabling is tucked away and the work area is cleaned before we leave.</li>' +
        '<li><strong>5 · Handover.</strong> We walk through the app, the wall remotes and the physical switches with everyone in the flat, then leave a printed device list and the warranty start date.</li>' +
        '</ul>' +
        '<h3>Rented flats</h3>' +
        '<p>We can work without permanent changes using plugs, cameras, battery sensors and IR blasters. Where wall switches are swapped, the original parts are labelled and bagged so they can be refitted at handover.</p>',

      refunds: '<h2>Returns &amp; refunds</h2>' +
        '<p class="updated">How cancellations and returns work.</p>' +
        '<h3>Before installation</h3>' +
        '<ul>' +
        '<li><strong>Survey only:</strong> no charge inside covered zones. The outside-zone visit fee is non-refundable but is credited against a later installation.</li>' +
        '<li><strong>Cancelling before ordering:</strong> full refund of any deposit.</li>' +
        '<li><strong>Cancelling after devices are ordered:</strong> we refund the installation portion but may retain the device cost if the items were special-ordered and cannot be returned to the supplier. We will always tell you which items are affected first.</li>' +
        '</ul>' +
        '<h3>After installation</h3>' +
        '<p>Devices are covered by warranty rather than a change-of-mind return, because they are fitted and paired to your home. If a device is faulty out of the box, we replace it at no cost.</p>' +
        '<h3>How refunds are paid</h3>' +
        '<p>Refunds are returned by the same method you paid with — bKash, bank transfer or cash — within 7 working days of approval. You receive a written confirmation with the amount and date.</p>' +
        '<h3>What is not refundable</h3>' +
        '<ul>' +
        '<li>Completed survey work where a written report was requested and delivered.</li>' +
        '<li>Custom-cut curtain tracks or drilled stone where removal would damage the surface.</li>' +
        '<li>Labour already carried out on a partially completed installation.</li>' +
        '</ul>',

      zones: '<h2>Zone &amp; visit fees</h2>' +
        '<p class="updated">Where we visit and what it costs.</p>' +
        '<h3>Covered zones — free survey</h3>' +
        '<p>' + esc(covered) + '.</p>' +
        '<p>Inside these areas the site survey is free and no travel fee is added to an installation.</p>' +
        '<h3>Outside the covered list</h3>' +
        '<p>A visit fee of ' + money(C.zones.visitFeeOutside) + ' applies to areas not listed above. The fee covers travel and is credited against the installation if you proceed. We confirm the fee in writing before the visit.</p>' +
        '<h3>Other districts</h3>' +
        '<p>We take projects in Chattogram and Sylhet on a case-by-case basis, usually grouped into a single trip. Travel and accommodation are quoted separately and confirmed before booking.</p>' +
        '<h3>Minimum job</h3>' +
        '<p>The minimum installation charge is ' + money(C.install.minimumJob) + '. Smaller jobs are either grouped with a neighbouring booking or adjusted at the visit. We show this on the quote rather than hiding it.</p>',

      demo: '<h2>Demo dashboard disclaimer</h2>' +
        '<div class="callout"><strong style="color:var(--text)">The dashboard is a simulation.</strong>' +
        '<span><span class="mono">dashboard.html</span> is a visual demonstration of what a configured home could look like. It is not connected to a real home, hub, device or cloud account.</span></div>' +
        '<h3>What that means</h3>' +
        '<ul>' +
        '<li>Toggles, scenes and room cards are drawn from your saved plan or a fixed sample flat, whichever is available. Flipping a switch changes only what you see in this browser tab.</li>' +
        '<li>No command is sent anywhere. No device reacts. There is no account, no pairing and no network request.</li>' +
        '<li>Toggle state resets when you reload or leave the page. Nothing about device on/off state is stored between visits.</li>' +
        '</ul>' +
        '<h3>Energy figures</h3>' +
        '<p>The energy ring shows a simulated placeholder in "simulated kWh". It is illustrative only — not a measurement, not a meter reading, and not a claim about savings. A real installation would need a compatible energy monitor wired into the distribution board before any consumption figure could be shown.</p>' +
        '<h3>Scenes</h3>' +
        '<p>Scene buttons show the kind of thing a real setup can do. The toast says "demo scene applied" because nothing real happened. Whether a scene will work in your flat depends on the devices fitted and is confirmed at the site visit.</p>' +
        '<p><a class="link-under" href="/dashboard">Open the demo dashboard</a> · <a class="link-under" href="/configure">Build a real plan</a></p>'
    };
  }

  var PANELS = content();

  function renderNav(activeId) {
    var nav = document.getElementById("policyNav");
    nav.innerHTML = TABS.map(function (t) {
      return '<button type="button" role="tab" id="tab-' + t.id + '" aria-controls="panel-' + t.id + '" aria-selected="' +
        (t.id === activeId ? "true" : "false") + '" data-tab="' + t.id + '">' + esc(t.label) + '</button>';
    }).join("");
  }

  function renderPanel(id) {
    var body = document.getElementById("policyBody");
    body.id = "panel-" + id;
    body.setAttribute("aria-labelledby", "tab-" + id);
    body.innerHTML = PANELS[id] || PANELS.privacy;
    Smart.icons();
  }

  function activate(id, updateHash) {
    if (!PANELS[id]) id = "privacy";
    renderNav(id);
    renderPanel(id);
    if (updateHash !== false) {
      try { history.replaceState(null, "", "#" + id); } catch (e) { location.hash = id; }
    }
  }

  function currentHash() {
    var h = (location.hash || "").replace("#", "");
    if (ALIASES[h]) h = ALIASES[h];
    return PANELS[h] ? h : "privacy";
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tab]");
    if (!btn) return;
    activate(btn.dataset.tab, true);
    var nav = document.getElementById("policyNav");
    if (nav) nav.scrollIntoView({ behavior: "smooth", block: "nearest" });
    // move focus to the panel heading for screen readers
    var panel = document.getElementById("policyBody");
    if (panel) panel.focus({ preventScroll: true });
  });

  window.addEventListener("hashchange", function () {
    activate(currentHash(), false);
  });

  document.addEventListener("DOMContentLoaded", function () {
    var d = new Date();
    var el = document.getElementById("policyDate");
    if (el) el.textContent = d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    activate(currentHash(), false);
  });
})();
