/* ==========================================================================
   data.js - all editable catalogue content: rooms, devices, packages,
   scenes, protocols, reviews, FAQ. Prices in BDT, indicative only.
   Every image URL is size-parameterised so pages load fast.
   ========================================================================== */
'use strict';

var IMG = function (id, w) {
  return "https://images.unsplash.com/" + id + "?w=" + (w || 720) + "&q=72&auto=format&fit=crop";
};

var ASSETS = {
  hero: IMG("photo-1772208392480-2ad69429769a", 1600),
  live: IMG("photo-1719887741662-f641ec603471", 1200),
  process: IMG("photo-1621905251189-08b45d6a269e", 900),
  dashboard: IMG("photo-1648415198825-7c805bfa043e", 1100)
};

var ROOMS = [
  {
    id: "living",
    name: "Living room",
    icon: "sofa",
    blurb: "Lights, curtains and a scene for movie night.",
    plan: "sofa",
    suggested: ["sw-2gang", "dimmer-1gang", "curtain-motor", "hub-gateway"]
  },
  {
    id: "bedroom",
    name: "Bedroom",
    icon: "bed-double",
    blurb: "Wake-up lighting, blackout curtains and a bedside switch.",
    plan: "bed",
    suggested: ["sw-2gang", "curtain-motor", "motion-sensor"]
  },
  {
    id: "kitchen",
    name: "Kitchen",
    icon: "utensils",
    blurb: "Under-cabinet light, a leak sensor and a smoke alarm.",
    plan: "kitchen",
    suggested: ["sw-1gang", "leak-sensor", "smoke-sensor"]
  },
  {
    id: "bathroom",
    name: "Bathroom",
    icon: "shower-head",
    blurb: "Extractor control and a humidity-triggered light.",
    plan: "bath",
    suggested: ["sw-1gang", "humidity-sensor"]
  },
  {
    id: "balcony",
    name: "Balcony",
    icon: "trees",
    blurb: "Weather-proof lighting and a camera for the utility side.",
    plan: "balcony",
    suggested: ["outdoor-light", "cam-outdoor"]
  },
  {
    id: "office",
    name: "Home office",
    icon: "laptop",
    blurb: "Task lighting, a desk switch and a door sensor.",
    plan: "desk",
    suggested: ["dimmer-1gang", "desk-plug", "door-sensor"]
  }
];

var PROTOCOLS = [
  { id: "zigbee", name: "Zigbee", note: "Low-power mesh. Needs a hub, very reliable for sensors and switches." },
  { id: "wifi", name: "Wi-Fi 2.4 GHz", note: "Direct to your router. No hub, but uses one IP address per device." },
  { id: "matter", name: "Matter", note: "Newer cross-brand standard. Works with a Matter controller or a modern hub." },
  { id: "ir", name: "Infrared (IR)", note: "Talks to AC and TV remotes. Needs line of sight from the IR blaster." }
];

var DEVICES = [
  {
    id: "sw-1gang",
    name: "Single-gang smart switch",
    category: "switch",
    image: IMG("photo-1705938298629-5e474cf76245", 720),
    price: 2450,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "kitchen", "bathroom", "office"],
    summary: "Replaces one existing wall switch. Touch panel plus app and voice control.",
    specs: [
      ["Rating", "10 A, 220-240 V"],
      ["Wiring", "Neutral wire required"],
      ["Panel", "Tempered glass, 86 x 86 mm"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Yes - physical touch still works"]
    ],
    includes: ["Switch panel", "Mounting plate", "Screws and caps", "Wiring diagram"],
    installFee: 550,
    installMinutes: 35,
    sceneHooks: ["on-off", "schedule", "away"]
  },
  {
    id: "sw-2gang",
    name: "Two-gang smart switch",
    category: "switch",
    image: IMG("photo-1520601212700-3a8ae628fab0", 720),
    price: 2950,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "kitchen", "office"],
    summary: "Two circuits on one plate - ceiling light plus a fan or a second light line.",
    specs: [
      ["Rating", "10 A per gang, 220-240 V"],
      ["Wiring", "Neutral wire required"],
      ["Panel", "Tempered glass, 86 x 86 mm"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Yes - physical touch still works"]
    ],
    includes: ["Two-gang panel", "Mounting plate", "Screws and caps", "Wiring diagram"],
    installFee: 650,
    installMinutes: 45,
    sceneHooks: ["on-off", "schedule", "away"]
  },
  {
    id: "sw-3gang",
    name: "Three-gang smart switch",
    category: "switch",
    image: IMG("photo-1612257911111-074bd8388f88", 720),
    price: 3650,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom"],
    summary: "For a living room with separate ceiling, cove and side-light circuits.",
    specs: [
      ["Rating", "10 A per gang, 220-240 V"],
      ["Wiring", "Neutral wire required"],
      ["Panel", "Tempered glass, 86 x 86 mm"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Yes - physical touch still works"]
    ],
    includes: ["Three-gang panel", "Mounting plate", "Screws and caps", "Wiring diagram"],
    installFee: 750,
    installMinutes: 55,
    sceneHooks: ["on-off", "schedule", "away"]
  },
  {
    id: "dimmer-1gang",
    name: "Rotary dimmer module",
    category: "lighting",
    image: IMG("photo-1542121780-754f6c52ed78", 720),
    price: 3850,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "office"],
    summary: "Smooth 1-100% dimming for dimmable LEDs, with a rotary knob and app control.",
    specs: [
      ["Load", "Up to 150 W dimmable LED"],
      ["Wiring", "Neutral required; dimmable lamps only"],
      ["Dimming", "Trailing-edge, flicker-free"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Rotary control always works"]
    ],
    includes: ["Dimmer module", "Knob", "Mounting plate", "Wiring diagram"],
    installFee: 700,
    installMinutes: 40,
    sceneHooks: ["brightness", "schedule", "movie"]
  },
  {
    id: "outdoor-light",
    name: "Weather-proof wall light",
    category: "lighting",
    image: IMG("photo-1622921600508-2f74add6b1f6", 720),
    price: 4250,
    unit: "piece",
    protocol: "wifi",
    needsHub: false,
    rooms: ["balcony"],
    summary: "IP65 balcony or corridor light that follows sunset, with warm-white output.",
    specs: [
      ["Rating", "IP65, 220-240 V"],
      ["Output", "900 lm, 2700-4000 K"],
      ["Control", "Wi-Fi 2.4 GHz + app"],
      ["Install", "Existing outdoor point or new wiring"],
      ["Works offline", "Remembers last state"]
    ],
    includes: ["Wall light", "Mounting bracket", "Waterproof gasket", "Screws"],
    installFee: 650,
    installMinutes: 40,
    sceneHooks: ["sunset", "schedule", "away"]
  },
  {
    id: "led-strip",
    name: "Cove LED strip (5 m)",
    category: "lighting",
    image: IMG("photo-1560170505-43f55e57739d", 720),
    price: 4650,
    unit: "set",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "office"],
    summary: "Warm cove lighting for a false ceiling, cut to length and joined by our fitter.",
    specs: [
      ["Length", "5 m, cuttable every 10 cm"],
      ["Output", "14 W/m, 2700 K warm white"],
      ["Control", "Zigbee controller included"],
      ["Power", "24 V driver included"],
      ["Works offline", "Keeps last colour on power cut return"]
    ],
    includes: ["5 m strip", "24 V driver", "Zigbee controller", "Connectors", "Mounting clips"],
    installFee: 900,
    installMinutes: 70,
    sceneHooks: ["brightness", "movie", "schedule"]
  },
  {
    id: "curtain-motor",
    name: "Curtain track motor",
    category: "curtain",
    image: IMG("photo-1772245648409-fbd6672e39d4", 720),
    price: 12500,
    unit: "set",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom"],
    summary: "Motorised track for one window, with quiet travel and manual pull support.",
    specs: [
      ["Track", "Up to 3.6 m per motor (cut to size)"],
      ["Noise", "Under 35 dB"],
      ["Control", "App, wall remote, scene, manual pull"],
      ["Power", "220-240 V point at one end"],
      ["Works offline", "Remote and manual pull work"]
    ],
    includes: ["Motor unit", "Track profile and brackets", "Wall remote", "End caps and gliders"],
    installFee: 1800,
    installMinutes: 120,
    sceneHooks: ["open-close", "sunset", "movie", "wake"]
  },
  {
    id: "curtain-blind",
    name: "Roman blind motor",
    category: "curtain",
    image: IMG("photo-1776261293170-66fd3b09273e", 720),
    price: 9800,
    unit: "set",
    protocol: "matter",
    needsHub: true,
    rooms: ["bedroom", "office"],
    summary: "Tubular motor for roller or roman blinds, retrofittable to a standard tube.",
    specs: [
      ["Blind size", "Up to 2.4 m wide, 3 kg"],
      ["Control", "Matter over Thread, app, remote"],
      ["Power", "Rechargeable battery, USB-C"],
      ["Noise", "Under 32 dB"],
      ["Works offline", "Remote works"]
    ],
    includes: ["Tubular motor", "Battery pack", "USB-C charger", "Wall remote", "Adapters"],
    installFee: 1500,
    installMinutes: 90,
    sceneHooks: ["open-close", "wake", "schedule"]
  },
  {
    id: "motion-sensor",
    name: "PIR motion sensor",
    category: "sensor",
    image: IMG("photo-1753039495488-434a2fe53e41", 720),
    price: 1950,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "kitchen", "bathroom", "office"],
    summary: "Battery motion sensor for hallway or bedside night-light automation.",
    specs: [
      ["Detection", "Up to 7 m, 120 deg field"],
      ["Battery", "CR2450, about 18 months"],
      ["Mounting", "Screw or adhesive pad"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Sensor reports when the hub is back"]
    ],
    includes: ["Sensor", "CR2450 battery", "Adhesive pad", "Screws"],
    installFee: 300,
    installMinutes: 15,
    sceneHooks: ["motion", "night", "away"]
  },
  {
    id: "door-sensor",
    name: "Door and window sensor",
    category: "sensor",
    image: IMG("photo-1722859031294-1b63b48f1b26", 720),
    price: 1750,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "kitchen", "office", "balcony"],
    summary: "Two-part contact sensor for entry doors, wardrobes and balcony sliders.",
    specs: [
      ["Gap", "Up to 20 mm"],
      ["Battery", "CR1632, about 24 months"],
      ["Mounting", "Adhesive, no drilling"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Buffers open/close events"]
    ],
    includes: ["Sensor body", "Magnet", "Batteries", "Adhesive pads"],
    installFee: 250,
    installMinutes: 12,
    sceneHooks: ["open-close", "away", "alert"]
  },
  {
    id: "leak-sensor",
    name: "Water leak sensor",
    category: "sensor",
    image: IMG("photo-1637939157381-fe0d03755314", 720),
    price: 1850,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["kitchen", "bathroom", "balcony"],
    summary: "Sits under the sink or beside the washing machine and alerts on contact with water.",
    specs: [
      ["Detection", "Two probe contacts"],
      ["Battery", "CR2, about 24 months"],
      ["Alarm", "App push and optional siren"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Local siren sound continues"]
    ],
    includes: ["Leak sensor", "CR2 battery", "Probe extension", "Adhesive pad"],
    installFee: 250,
    installMinutes: 10,
    sceneHooks: ["alert", "away", "shutoff-notify"]
  },
  {
    id: "smoke-sensor",
    name: "Smoke alarm (linked)",
    category: "sensor",
    image: IMG("photo-1580802379330-f1bbb7dd532e", 720),
    price: 3250,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["kitchen", "living", "bedroom"],
    summary: "Photoelectric smoke alarm that pushes a notification and links to other alarms.",
    specs: [
      ["Sensor", "Photoelectric chamber"],
      ["Alarm", "85 dB at 3 m"],
      ["Battery", "Sealed lithium, about 5 years"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Standalone alarm sound works"]
    ],
    includes: ["Alarm unit", "Mounting base", "Screws", "Test magnet"],
    installFee: 350,
    installMinutes: 15,
    sceneHooks: ["alert", "away"]
  },
  {
    id: "humidity-sensor",
    name: "Temperature & humidity sensor",
    category: "sensor",
    image: IMG("photo-1619140099965-06d74aaf51fa", 720),
    price: 1650,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["bathroom", "bedroom", "kitchen"],
    summary: "Drives the extractor fan and AC rules from real room readings.",
    specs: [
      ["Range", "0-60  degC, 0-99% RH"],
      ["Accuracy", "+/-0.4  degC, +/-3% RH"],
      ["Battery", "CR2032, about 12 months"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Reports history when reconnected"]
    ],
    includes: ["Sensor", "CR2032 battery", "Adhesive pad"],
    installFee: 200,
    installMinutes: 10,
    sceneHooks: ["climate", "humidity", "schedule"]
  },
  {
    id: "smart-lock",
    name: "Fingerprint door lock",
    category: "lock",
    image: IMG("photo-1755288556425-f60755b10bff", 720),
    price: 18500,
    unit: "piece",
    protocol: "wifi",
    needsHub: false,
    rooms: ["living"],
    summary: "Fingerprint, PIN and key entry for the main door, with an app log of openings.",
    specs: [
      ["Entry", "Fingerprint, PIN, RFID card, key"],
      ["Capacity", "100 fingerprints, 200 PINs"],
      ["Door", "35-55 mm thickness, wooden"],
      ["Power", "4 x AA, about 10 months"],
      ["Works offline", "Fingerprint and key always work"]
    ],
    includes: ["Lock body", "Front and back panels", "Strike plate", "Cards", "AA batteries"],
    installFee: 2500,
    installMinutes: 150,
    sceneHooks: ["lock", "away", "entry-log"]
  },
  {
    id: "cam-indoor",
    name: "Indoor pan-tilt camera",
    category: "camera",
    image: IMG("photo-1722405375190-8d0b2a765840", 720),
    price: 4650,
    unit: "piece",
    protocol: "wifi",
    needsHub: false,
    rooms: ["living", "bedroom", "office"],
    summary: "2K indoor camera with privacy shutter and motion alerts to your phone.",
    specs: [
      ["Video", "2K, 355 deg pan, 90 deg tilt"],
      ["Night", "Infrared up to 8 m"],
      ["Storage", "microSD up to 128 GB"],
      ["Protocol", "Wi-Fi 2.4 GHz"],
      ["Works offline", "Local recording continues"]
    ],
    includes: ["Camera", "USB adapter", "3 m cable", "Mounting base"],
    installFee: 400,
    installMinutes: 20,
    sceneHooks: ["camera", "away", "alert"]
  },
  {
    id: "cam-outdoor",
    name: "Outdoor bullet camera",
    category: "camera",
    image: IMG("photo-1621886943381-cb97cc18b17a", 720),
    price: 6250,
    unit: "piece",
    protocol: "wifi",
    needsHub: false,
    rooms: ["balcony"],
    summary: "IP67 camera for the balcony or car porch, with a spotlight on motion.",
    specs: [
      ["Video", "3 MP, colour night vision"],
      ["Rating", "IP67 metal body"],
      ["Storage", "microSD or NVR"],
      ["Protocol", "Wi-Fi 2.4 GHz + Ethernet"],
      ["Works offline", "Local SD recording continues"]
    ],
    includes: ["Camera", "Mounting arm", "Waterproof connectors", "Adapter"],
    installFee: 700,
    installMinutes: 45,
    sceneHooks: ["camera", "away", "alert"]
  },
  {
    id: "ac-controller",
    name: "AC and TV IR controller",
    category: "climate",
    image: IMG("photo-1584905066893-7d5c142ba4e1", 720),
    price: 3550,
    unit: "piece",
    protocol: "ir",
    needsHub: false,
    rooms: ["living", "bedroom", "office"],
    summary: "Sends infrared commands to your existing split AC and TV - no rewiring.",
    specs: [
      ["Coverage", "One room, line of sight"],
      ["Codes", "Built-in library, learns customs"],
      ["Power", "USB-C, 5 V"],
      ["Protocol", "Wi-Fi 2.4 GHz + IR"],
      ["Works offline", "Saved schedules run locally"]
    ],
    includes: ["IR blaster", "USB-C cable", "Adapter", "Stand"],
    installFee: 350,
    installMinutes: 20,
    sceneHooks: ["climate", "movie", "schedule", "wake"]
  },
  {
    id: "thermostat-module",
    name: "Thermostat wall controller",
    category: "climate",
    image: IMG("photo-1623113879540-476117b4be1f", 720),
    price: 7850,
    unit: "piece",
    protocol: "matter",
    needsHub: true,
    rooms: ["living", "bedroom"],
    summary: "Wall panel that pairs with a smart AC and shows room temperature and mode.",
    specs: [
      ["Display", "2.8 in, auto-brightness"],
      ["Sensors", "Temperature and humidity"],
      ["Power", "220-240 V, or USB-C"],
      ["Protocol", "Matter over Wi-Fi"],
      ["Works offline", "Keeps last mode"]
    ],
    includes: ["Wall panel", "Mounting plate", "USB-C cable", "Screws"],
    installFee: 800,
    installMinutes: 45,
    sceneHooks: ["climate", "schedule", "wake", "away"]
  },
  {
    id: "hub-gateway",
    name: "Zigbee hub and gateway",
    category: "hub",
    image: IMG("photo-1785682118010-18bb78e482dc", 720),
    price: 6900,
    unit: "piece",
    protocol: "zigbee",
    needsHub: false,
    rooms: ["living"],
    summary: "The brain for Zigbee devices. Runs scenes locally if the internet drops.",
    specs: [
      ["Capacity", "Up to 90 devices"],
      ["Network", "Ethernet + Wi-Fi 2.4 GHz"],
      ["Local scenes", "Yes, stored on the hub"],
      ["Backup", "Battery backup for settings"],
      ["Power", "USB-C, 5 V / 2 A"]
    ],
    includes: ["Hub", "USB-C adapter", "Ethernet cable", "Quick guide"],
    installFee: 1500,
    installMinutes: 40,
    sceneHooks: ["hub", "offline-scenes"]
  },
  {
    id: "hub-matter",
    name: "Matter controller hub",
    category: "hub",
    image: IMG("photo-1637920951583-ff7221021e21", 720),
    price: 8900,
    unit: "piece",
    protocol: "matter",
    needsHub: false,
    rooms: ["living"],
    summary: "Thread border router and Matter controller for newer devices and blinds.",
    specs: [
      ["Capacity", "Up to 120 devices"],
      ["Network", "Ethernet + Thread border router"],
      ["Local scenes", "Yes"],
      ["Power", "USB-C, 5 V / 2 A"],
      ["Backup", "Cloud optional, never required"]
    ],
    includes: ["Matter hub", "USB-C adapter", "Ethernet cable", "Quick guide"],
    installFee: 1500,
    installMinutes: 40,
    sceneHooks: ["hub", "offline-scenes"]
  },
  {
    id: "desk-plug",
    name: "Smart plug (16 A)",
    category: "accessory",
    image: IMG("photo-1565049981953-379c9c2a5d48", 720),
    price: 1650,
    unit: "piece",
    protocol: "wifi",
    needsHub: false,
    rooms: ["office", "kitchen", "living", "bedroom"],
    summary: "Turns a desk lamp, router or geyser into a scheduled, app-controlled point.",
    specs: [
      ["Rating", "16 A, 220-240 V"],
      ["Power metering", "Yes, per-hour estimate"],
      ["Socket", "Type G with safety shutter"],
      ["Protocol", "Wi-Fi 2.4 GHz"],
      ["Works offline", "Physical button works"]
    ],
    includes: ["Smart plug", "Quick guide"],
    installFee: 200,
    installMinutes: 10,
    sceneHooks: ["on-off", "schedule", "away"]
  },
  {
    id: "wall-remote",
    name: "Wireless scene switch",
    category: "accessory",
    image: IMG("photo-1641793312665-e4590023e249", 720),
    price: 2250,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "office"],
    summary: "Battery wall remote with four scene buttons - no wiring, sticks anywhere.",
    specs: [
      ["Buttons", "4 programmable"],
      ["Battery", "CR2032, about 2 years"],
      ["Mounting", "Magnetic plate or adhesive"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Sends when hub is available"]
    ],
    includes: ["Remote", "Magnetic wall plate", "CR2032 battery", "Adhesive pad"],
    installFee: 200,
    installMinutes: 10,
    sceneHooks: ["scene-trigger", "night"]
  },
  {
    id: "energy-meter",
    name: "Circuit energy monitor",
    category: "accessory",
    image: IMG("photo-1544724569-5f546fd6f2b5", 720),
    price: 5450,
    unit: "piece",
    protocol: "wifi",
    needsHub: false,
    rooms: ["living", "kitchen"],
    summary: "Clamp meter for the main line that shows daily consumption in the app.",
    specs: [
      ["Input", "Single-phase, up to 100 A"],
      ["Accuracy", "+/-2% typical"],
      ["Install", "Inside the distribution board"],
      ["Protocol", "Wi-Fi 2.4 GHz"],
      ["Works offline", "Keeps local totals"]
    ],
    includes: ["Monitor", "Clamp CT", "Antenna", "DIN bracket"],
    installFee: 900,
    installMinutes: 50,
    sceneHooks: ["energy", "alert"]
  },
  {
    id: "siren",
    name: "Indoor siren and chime",
    category: "accessory",
    image: IMG("photo-1795575634312-7a1f761fe9e1", 720),
    price: 2350,
    unit: "piece",
    protocol: "zigbee",
    needsHub: true,
    rooms: ["living", "bedroom", "kitchen"],
    summary: "Plugs into a socket and sounds a chime or alarm when a sensor trips.",
    specs: [
      ["Volume", "Up to 95 dB"],
      ["Sounds", "18 chimes, 3 alarm tones"],
      ["Power", "USB-C, 5 V"],
      ["Protocol", "Zigbee 3.0 mesh"],
      ["Works offline", "Local trigger still sounds"]
    ],
    includes: ["Siren unit", "USB-C cable", "Adapter"],
    installFee: 250,
    installMinutes: 12,
    sceneHooks: ["alert", "chime", "away"]
  }
];