/* ==========================================================================
   config.js — THE ONLY FILE A BUYER SHOULD EDIT FOR BUSINESS SETTINGS
   Brand, WhatsApp number, fees, zones, warranty periods, limits, storage keys.
   Never hardcode these values in HTML or other scripts. Read them from CONFIG.
   ========================================================================== */
'use strict';

const CONFIG = {
  brandName: "Lumen & Latch",
  brandShort: "L&L",
  tagline: "Planned, installed, explained.",
  refPrefix: "SH",                                  // e.g. SH-261205-K7Q2
  whatsappNumber: "8801711223344",                  // international, no + or spaces
  whatsappHello: "Assalamu alaikum, I want to automate my flat",
  currency: "৳",
  locale: "en-BD",

  studio: {
    address: "House 42, Road 11, Block C, Banani, Dhaka 1213",
    hours: "Sat–Thu, 10:00–19:00 (Friday closed)",
    phone: "01711223344",
    email: "studio@lumenandlatch.example"
  },

  zones: {
    covered: ["Gulshan", "Banani", "Baridhara", "Dhanmondi", "Mohammadpur", "Uttara", "Bashundhara", "Mirpur", "Tejgaon"],
    visitFeeOutside: 500
  },

  install: {
    perPoint: 450,             // base labour per device point, used when a device has no explicit fee
    hubSetup: 1500,            // hub pairing, account setup and scene programming
    curtainMotorPerUnit: 1200, // track mounting and calibration per curtain motor
    minimumJob: 3500,          // minimum installation charge
    surveyFee: 0               // site survey is free inside covered zones
  },

  warranty: {
    installationMonths: 12,
    deviceMonths: 12
  },

  limits: {
    maxRooms: 8,
    maxQtyPerDevice: 12
  },

  storageKeys: {
    config: "sh.config.v1",
    draft: "sh.draft.v1",
    bookings: "sh.bookings.v1",
    profile: "sh.profile.v1",
    theme: "sh.theme.v1"
  }
};

/* Small helpers shared by every page. Kept here so pages never re-implement. */
CONFIG.money = function (amount) {
  var n = Math.round(Number(amount) || 0);
  return CONFIG.currency + n.toLocaleString("en-IN");
};

CONFIG.whatsappLink = function (message) {
  return "https://wa.me/" + CONFIG.whatsappNumber + "?text=" + encodeURIComponent(message || CONFIG.whatsappHello);
};

window.CONFIG = CONFIG;
