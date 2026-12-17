/* ==========================================================================
   data2.js — packages, scenes, reviews, FAQ, content copy.
   Kept separate from data.js only to keep files readable.
   ========================================================================== */
'use strict';

var CATEGORIES = [
  { id: "switch", name: "Switches" },
  { id: "lighting", name: "Lighting" },
  { id: "curtain", name: "Curtains" },
  { id: "sensor", name: "Sensors" },
  { id: "lock", name: "Locks" },
  { id: "camera", name: "Cameras" },
  { id: "climate", name: "Climate" },
  { id: "hub", name: "Hubs" },
  { id: "accessory", name: "Accessories" }
];

var CATEGORY_LABEL = {};
CATEGORIES.forEach(function (c) { CATEGORY_LABEL[c.id] = c.name; });

var PACKAGES = [
  {
    id: "starter",
    name: "Starter — one room",
    rooms: 1,
    deviceList: [
      { id: "hub-gateway", qty: 1 },
      { id: "sw-2gang", qty: 2 },
      { id: "dimmer-1gang", qty: 1 },
      { id: "motion-sensor", qty: 1 }
    ],
    installFee: 2400,
    includes: [
      "Hub configured with your Wi-Fi and scenes",
      "Two switch points and one dimmer fitted",
      "One motion sensor for hallway or bedside",
      "One scene walkthrough at handover"
    ],
    bestFor: "A single living room or bedroom, rented or owned."
  },
  {
    id: "whole-home",
    name: "Whole home — three rooms",
    rooms: 3,
    deviceList: [
      { id: "hub-gateway", qty: 1 },
      { id: "sw-2gang", qty: 4 },
      { id: "dimmer-1gang", qty: 2 },
      { id: "curtain-motor", qty: 2 },
      { id: "motion-sensor", qty: 2 },
      { id: "door-sensor", qty: 1 },
      { id: "ac-controller", qty: 2 }
    ],
    installFee: 8900,
    includes: [
      "Living, bedroom and kitchen covered",
      "Two curtain tracks measured and fitted",
      "AC and TV control set up per room",
      "Four scenes programmed and tested",
      "Fifteen-minute handover walkthrough"
    ],
    bestFor: "A typical 3-bedroom Dhaka flat with false ceiling in living and bedrooms."
  },
  {
    id: "full",
    name: "Full automation",
    rooms: 6,
    deviceList: [
      { id: "hub-matter", qty: 1 },
      { id: "hub-gateway", qty: 1 },
      { id: "sw-3gang", qty: 2 },
      { id: "sw-2gang", qty: 4 },
      { id: "sw-1gang", qty: 3 },
      { id: "dimmer-1gang", qty: 3 },
      { id: "curtain-motor", qty: 3 },
      { id: "motion-sensor", qty: 3 },
      { id: "door-sensor", qty: 2 },
      { id: "leak-sensor", qty: 2 },
      { id: "smoke-sensor", qty: 2 },
      { id: "cam-indoor", qty: 2 },
      { id: "ac-controller", qty: 3 },
      { id: "wall-remote", qty: 2 }
    ],
    installFee: 18500,
    includes: [
      "All six room types, including balcony lighting",
      "Curtains, dimming, sensors, cameras and climate",
      "Leak and smoke alerts with phone notifications",
      "Eight scenes across morning, away, movie and night",
      "Labelled distribution board and handover folder"
    ],
    bestFor: "A newly renovated flat or a duplex where wiring is being redone."
  }
];

var SCENES = [
  {
    id: "morning",
    name: "Good morning",
    icon: "sunrise",
    steps: ["Curtains open to 70%", "Bedroom light 40% over 20 min", "AC turns off at 8:00", "Kitchen socket powers the kettle"]
  },
  {
    id: "away",
    name: "Away",
    icon: "door-closed",
    steps: ["All lights off except entry", "AC and geyser off", "Sensors armed", "Camera recording mode on"]
  },
  {
    id: "movie",
    name: "Movie night",
    icon: "clapperboard",
    steps: ["Cove light to 15%", "Curtains close", "AC to 25°C", "Hallway light off"]
  },
  {
    id: "night",
    name: "Goodnight",
    icon: "moon",
    steps: ["All lights off", "Bedside lamp 8%", "Curtains close", "Door sensor armed, camera on"]
  }
];

var REVIEWS = [
  {
    name: "Nusrat Jahan",
    area: "Gulshan 2",
    setup: "3 rooms · switches, curtains, AC",
    rating: 5,
    text: "They measured the curtain tracks twice before ordering, which I appreciated. The walkthrough at handover was the part I did not expect to be so useful — my mother now uses the wall remote instead of the app.",
    date: "Nov 2025",
    avatar: "https://i.pravatar.cc/80?img=47"
  },
  {
    name: "Tanvir Ahmed",
    area: "Dhanmondi",
    setup: "Living room · hub, dimmer, motion",
    rating: 5,
    text: "Our switch boxes had no neutral wire and they explained the options instead of quietly adding a charge. Ended up with two dimmers and a hub. Scenes still work when the internet drops, which was the main thing I wanted.",
    date: "Oct 2025",
    avatar: "https://i.pravatar.cc/80?img=12"
  },
  {
    name: "Farhana Rahman",
    area: "Uttara Sector 7",
    setup: "Whole home · 14 devices",
    rating: 4,
    text: "Installation took a day longer than planned because one curtain track had to be re-cut. They kept me updated on WhatsApp and the final finish is neat. The quote before the survey was close to the final number.",
    date: "Oct 2025",
    avatar: "https://i.pravatar.cc/80?img=32"
  },
  {
    name: "Imran Hossain",
    area: "Bashundhara R/A",
    setup: "Rented flat · plug-in setup",
    rating: 5,
    text: "Since the flat is rented I did not want to open the walls. They used smart plugs, one IR blaster for the AC and a camera, all removable. Got the deposit back without an argument.",
    date: "Sep 2025",
    avatar: "https://i.pravatar.cc/80?img=68"
  },
  {
    name: "Sabrina Karim",
    area: "Mohammadpur",
    setup: "2 rooms · sensors and leak alert",
    rating: 5,
    text: "The leak sensor under the sink already caught a slow drip from the geyser line. Alert came to both phones. That alone paid for the setup as far as I am concerned.",
    date: "Sep 2025",
    avatar: "https://i.pravatar.cc/80?img=45"
  },
  {
    name: "Rashed Chowdhury",
    area: "Banani",
    setup: "Home office · dimmer, desk plug, lock",
    rating: 4,
    text: "Clear pricing, no pressure to add devices. The fingerprint lock needed a second visit to align the strike plate, but they came back the next morning at no extra cost.",
    date: "Aug 2025",
    avatar: "https://i.pravatar.cc/80?img=15"
  }
];

var FAQ = [
  {
    q: "Do I need a hub for everything?",
    a: "No. Wi-Fi devices such as the camera, smart plug and IR controller connect straight to your router. Zigbee devices — most switches, sensors and curtain motors — need a hub. The configurator flags this the moment you add a hub-dependent device, and the quote shows the hub setup line separately."
  },
  {
    q: "My Wi-Fi drops sometimes. Will the lights stop working?",
    a: "Physical switches keep working regardless of Wi-Fi, because they are wired to the circuit. Scenes saved on the hub also keep running locally. You lose app control and remote access while the connection is down. We test signal strength in each room during the survey and can suggest a mesh node if a room is weak."
  },
  {
    q: "Can you keep my existing switches?",
    a: "Usually yes if the box has a neutral wire and at least 35 mm depth. If there is no neutral, options are a no-neutral switch module, a plug-in module, or pulling a new wire — the site visit confirms which is possible. We never promise a specific approach before seeing the box."
  },
  {
    q: "What does the warranty cover?",
    a: "Installation labour is covered for 12 months: loose connections, mounting, track alignment and scene programming. Devices carry the manufacturer's 12-month warranty against hardware failure, handled by us as the point of contact. Water damage, voltage spikes and physical breakage are not covered."
  },
  {
    q: "I rent my flat. What can I install?",
    a: "Smart plugs, IR controllers, cameras, battery sensors, and freestanding lamps need no permanent change. Wall switches can be swapped if you keep the originals and refit them at handover — we label and bag every removed part. Curtain motors usually need a track change; we quote that separately and can remove it later."
  },
  {
    q: "How much electricity do these devices use?",
    a: "A Zigbee switch or sensor draws a fraction of a watt, and battery sensors draw nothing from the mains. The hub is roughly 3–5 W, similar to a router. We do not claim any specific saving figure — actual consumption depends on your appliances and habits, and our demo dashboard energy numbers are illustrative, not measurements."
  },
  {
    q: "What happens if the power goes out?",
    a: "Wired switches return to their previous state when power returns. Battery sensors and remotes keep reporting. The hub restarts in about 30 seconds. Schedules that were running resume from the hub's stored configuration; we can also add a small UPS for the hub and router if you want scenes to survive an outage."
  },
  {
    q: "Can I add devices myself later?",
    a: "Yes. We hand over the hub account in your name and show you how to pair a device. You can buy from us or add a compatible device yourself. Compatibility varies by model and is confirmed at the site visit — we do not claim that every device from every brand will work."
  }
];

var PROCESS = [
  { n: "01", title: "Configure your rooms", text: "Pick rooms, add devices and watch an indicative total build up. No account, no payment, no pressure." },
  { n: "02", title: "Site visit and survey", text: "We check switch boxes, neutral wires, Wi-Fi coverage and curtain fixing points, then confirm the scope." },
  { n: "03", title: "Install and set up scenes", text: "Fitting, pairing, labelling and scene programming in one or two visits, with the mess cleaned up." },
  { n: "04", title: "Handover and warranty", text: "A walkthrough for everyone in the flat, a printed device list and 12 months on installation." }
];

var TRUST_LINES = [
  { icon: "map-pin", text: "Free site visit inside Dhaka" },
  { icon: "shield-check", text: "12-month installation warranty" },
  { icon: "radio", text: "Neutral protocols, no lock-in" },
  { icon: "wifi-off", text: "Scenes run offline on the hub" },
  { icon: "book-open", text: "Handover walkthrough included" },
  { icon: "receipt", text: "Indicative quote before you commit" }
];

var STATS = [
  { value: "240+", label: "flats planned since 2021" },
  { value: "9", label: "device categories" },
  { value: "12 mo", label: "installation warranty" },
  { value: "48 h", label: "typical survey to quote" }
];
