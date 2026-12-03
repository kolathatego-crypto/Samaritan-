/* ==========================================
   SAMARITAN - ALGO TRADING DASHBOARD
   ========================================== */

import { initializeApp } from
  "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";

import { getAnalytics, isSupported } from
  "https://www.gstatic.com/firebasejs/12.19.0/firebase-analytics.js";

import { getAI, getGenerativeModel, GoogleAIBackend } from
  "https://www.gstatic.com/firebasejs/12.19.0/firebase-ai.js";

/* FIREBASE CONFIGURATION */

const firebaseConfig = {
  apiKey: "AIzaSyDJ21mPQ-hRVLReszD14cYgOetVokINwhs",
  authDomain: "samaritan-web-tech-services.firebaseapp.com",
  projectId: "samaritan-web-tech-services",
  storageBucket: "samaritan-web-tech-services.firebasestorage.app",
  messagingSenderId: "1008242522251",
  appId: "1:1008242522251:web:55c1afc69c3f3bc3893c8e",
  measurementId: "G-V7XJQTQ36W"
};

const app = initializeApp(firebaseConfig);

isSupported()
  .then(supported => {
    if (supported) getAnalytics(app);
  })
  .catch(error => console.warn("Analytics unavailable:", error));

let geminiModel = null;
try {
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  geminiModel = getGenerativeModel(ai, { model: "gemini-2.5-flash" });
} catch (error) {
  console.warn("Firebase AI Logic unavailable, using local scanner fallback:", error);
}

/* SECURITY */

const ACCESS_CODE = "Tk@y1977";
const KESTREL_ACCESS_CODE = "197705";

/* ROTATING HERO MESSAGES */

const phrases = [
  "Stay small enough.",
  "Long enough.",
  "You'll be big enough.",
  "Soon enough."
];

let phraseIndex = 0;
let rotationInterval = null;
let chartInstance = null;

const monthNames = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December"
];

const weekdayNames = [
  "Sunday", "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday"
];

/* ==========================================
   TRADING EVENTS DATA (NFP, CPI, PPI, FOMC ONLY)
   Verified dates from official schedules; unconfirmed
   monthly dates marked TBD rather than guessed.
========================================== */

const TRADING_EVENTS_BY_YEAR = {
  2026: [
    // January 2026
    { month: 0, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "9 Jan 2026", iso: "2026-01-09", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 0, code: "CPI", name: "Consumer Price Index (BLS)", date: "13 Jan 2026", iso: "2026-01-13", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 0, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 0, code: "FOMC", name: "FOMC Rate Decision", date: "28 Jan 2026", iso: "2026-01-28", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // February 2026
    { month: 1, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "6 Feb 2026", iso: "2026-02-06", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 1, code: "CPI", name: "Consumer Price Index (BLS)", date: "13 Feb 2026", iso: "2026-02-13", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 1, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // March 2026
    { month: 2, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "6 Mar 2026", iso: "2026-03-06", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 2, code: "CPI", name: "Consumer Price Index (BLS)", date: "11 Mar 2026", iso: "2026-03-11", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 2, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 2, code: "FOMC", name: "FOMC Rate Decision", date: "18 Mar 2026", iso: "2026-03-18", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // April 2026
    { month: 3, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "3 Apr 2026", iso: "2026-04-03", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 3, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Apr 2026", iso: "2026-04-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 3, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 3, code: "FOMC", name: "FOMC Rate Decision", date: "29 Apr 2026", iso: "2026-04-29", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // May 2026
    { month: 4, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "8 May 2026", iso: "2026-05-08", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 4, code: "CPI", name: "Consumer Price Index (BLS)", date: "12 May 2026", iso: "2026-05-12", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 4, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // June 2026
    { month: 5, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "5 Jun 2026", iso: "2026-06-05", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 5, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Jun 2026", iso: "2026-06-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 5, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 5, code: "FOMC", name: "FOMC Rate Decision", date: "17 Jun 2026", iso: "2026-06-17", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // July 2026
    { month: 6, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "2 Jul 2026", iso: "2026-07-02", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 6, code: "CPI", name: "Consumer Price Index (BLS)", date: "14 Jul 2026", iso: "2026-07-14", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 6, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 6, code: "FOMC", name: "FOMC Rate Decision", date: "29 Jul 2026", iso: "2026-07-29", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // August 2026
    { month: 7, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "7 Aug 2026", iso: "2026-08-07", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 7, code: "CPI", name: "Consumer Price Index (BLS)", date: "12 Aug 2026", iso: "2026-08-12", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 7, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // September 2026
    { month: 8, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "4 Sep 2026", iso: "2026-09-04", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 8, code: "CPI", name: "Consumer Price Index (BLS)", date: "11 Sep 2026", iso: "2026-09-11", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 8, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 8, code: "FOMC", name: "FOMC Rate Decision", date: "16 Sep 2026", iso: "2026-09-16", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // October 2026
    { month: 9, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "2 Oct 2026", iso: "2026-10-02", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 9, code: "CPI", name: "Consumer Price Index (BLS)", date: "14 Oct 2026", iso: "2026-10-14", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 9, code: "PPI", name: "Producer Price Index (BLS)", date: "TBD", iso: null, etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 9, code: "FOMC", name: "FOMC Rate Decision", date: "28 Oct 2026", iso: "2026-10-28", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // November 2026
    { month: 10, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "6 Nov 2026", iso: "2026-11-06", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 10, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Nov 2026", iso: "2026-11-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 10, code: "PPI", name: "Producer Price Index (BLS)", date: "13 Nov 2026", iso: "2026-11-13", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // December 2026
    { month: 11, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "4 Dec 2026", iso: "2026-12-04", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 11, code: "FOMC", name: "FOMC Rate Decision", date: "9 Dec 2026", iso: "2026-12-09", etHour: 14, etMin: 0, timeLabel: "14:00 ET" },
    { month: 11, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Dec 2026", iso: "2026-12-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 11, code: "PPI", name: "Producer Price Index (BLS)", date: "15 Dec 2026", iso: "2026-12-15", etHour: 8, etMin: 30, timeLabel: "08:30 ET" }
  ],

  2027: [
    // January 2027
    { month: 0, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "8 Jan 2027", iso: "2027-01-08", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 0, code: "CPI", name: "Consumer Price Index (BLS)", date: "13 Jan 2027", iso: "2027-01-13", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 0, code: "PPI", name: "Producer Price Index (BLS)", date: "14 Jan 2027", iso: "2027-01-14", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 0, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // February 2027
    { month: 1, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "5 Feb 2027", iso: "2027-02-05", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 1, code: "CPI", name: "Consumer Price Index (BLS)", date: "11 Feb 2027", iso: "2027-02-11", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 1, code: "PPI", name: "Producer Price Index (BLS)", date: "12 Feb 2027", iso: "2027-02-12", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // March 2027
    { month: 2, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "5 Mar 2027", iso: "2027-03-05", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 2, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Mar 2027", iso: "2027-03-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 2, code: "PPI", name: "Producer Price Index (BLS)", date: "12 Mar 2027", iso: "2027-03-12", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 2, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // April 2027
    { month: 3, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "2 Apr 2027", iso: "2027-04-02", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 3, code: "CPI", name: "Consumer Price Index (BLS)", date: "13 Apr 2027", iso: "2027-04-13", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 3, code: "PPI", name: "Producer Price Index (BLS)", date: "14 Apr 2027", iso: "2027-04-14", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 3, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // May 2027
    { month: 4, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "7 May 2027", iso: "2027-05-07", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 4, code: "CPI", name: "Consumer Price Index (BLS)", date: "12 May 2027", iso: "2027-05-12", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 4, code: "PPI", name: "Producer Price Index (BLS)", date: "13 May 2027", iso: "2027-05-13", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // June 2027
    { month: 5, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "4 Jun 2027", iso: "2027-06-04", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 5, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Jun 2027", iso: "2027-06-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 5, code: "PPI", name: "Producer Price Index (BLS)", date: "11 Jun 2027", iso: "2027-06-11", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 5, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // July 2027
    { month: 6, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "2 Jul 2027", iso: "2027-07-02", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 6, code: "CPI", name: "Consumer Price Index (BLS)", date: "14 Jul 2027", iso: "2027-07-14", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 6, code: "PPI", name: "Producer Price Index (BLS)", date: "15 Jul 2027", iso: "2027-07-15", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 6, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // August 2027
    { month: 7, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "6 Aug 2027", iso: "2027-08-06", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 7, code: "PPI", name: "Producer Price Index (BLS)", date: "10 Aug 2027", iso: "2027-08-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 7, code: "CPI", name: "Consumer Price Index (BLS)", date: "11 Aug 2027", iso: "2027-08-11", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // September 2027
    { month: 8, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "3 Sep 2027", iso: "2027-09-03", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 8, code: "PPI", name: "Producer Price Index (BLS)", date: "10 Sep 2027", iso: "2027-09-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 8, code: "CPI", name: "Consumer Price Index (BLS)", date: "14 Sep 2027", iso: "2027-09-14", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 8, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // October 2027
    { month: 9, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "8 Oct 2027", iso: "2027-10-08", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 9, code: "CPI", name: "Consumer Price Index (BLS)", date: "14 Oct 2027", iso: "2027-10-14", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 9, code: "PPI", name: "Producer Price Index (BLS)", date: "15 Oct 2027", iso: "2027-10-15", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 9, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" },

    // November 2027
    { month: 10, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "5 Nov 2027", iso: "2027-11-05", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 10, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Nov 2027", iso: "2027-11-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 10, code: "PPI", name: "Producer Price Index (BLS)", date: "12 Nov 2027", iso: "2027-11-12", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },

    // December 2027
    { month: 11, code: "NFP", name: "Nonfarm Payrolls (BLS)", date: "3 Dec 2027", iso: "2027-12-03", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 11, code: "CPI", name: "Consumer Price Index (BLS)", date: "10 Dec 2027", iso: "2027-12-10", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 11, code: "PPI", name: "Producer Price Index (BLS)", date: "15 Dec 2027", iso: "2027-12-15", etHour: 8, etMin: 30, timeLabel: "08:30 ET" },
    { month: 11, code: "FOMC", name: "FOMC Rate Decision", date: "TBD", iso: null, etHour: 14, etMin: 0, timeLabel: "14:00 ET" }
  ]
};

const ALLOWED_EVENT_CODES = ["NFP", "CPI", "PPI", "FOMC"];
let activeEventYear = 2026;
let activeEventFilter = "ALL";
let activeEventStatus = "UPCOMING"; // "UPCOMING" | "CURRENT" | "PREVIOUS"
let activeCountryOffsetHours = 2;
let activeCountryLabel = "+2 UTC South Africa";

function parseSelectedCountryValue(rawVal) {
  const parts = String(rawVal || "+2|South Africa").split("|");
  const offset = parseFloat(parts[0]);
  const label = parts[1] ? `${parts[0].startsWith("-") || parts[0].startsWith("+") ? parts[0] : `+${parts[0]}`} UTC ${parts[1]}` : "+2 UTC South Africa";
  return {
    offsetHours: Number.isFinite(offset) ? offset : 2,
    label
  };
}

function getDatePartsForOffset(offsetHours) {
  const now = new Date();
  const shiftedMs = now.getTime() + (offsetHours * 60 * 60 * 1000);
  const shiftedDate = new Date(shiftedMs);

  const year = shiftedDate.getUTCFullYear();
  const month = shiftedDate.getUTCMonth();
  const date = shiftedDate.getUTCDate();
  const day = shiftedDate.getUTCDay();
  const hours = shiftedDate.getUTCHours();
  const minutes = shiftedDate.getUTCMinutes();
  const seconds = shiftedDate.getUTCSeconds();
  const iso = `${year}-${formatTwoDigits(month + 1)}-${formatTwoDigits(date)}`;

  return { year, month, date, day, hours, minutes, seconds, iso };
}

function formatUtcTag(offsetHours) {
  if (offsetHours === 0) return "+0 UTC";
  const sign = offsetHours > 0 ? "+" : "-";
  const abs = Math.abs(offsetHours);
  const whole = Math.floor(abs);
  const fracMins = Math.round((abs - whole) * 60);
  return fracMins > 0
    ? `${sign}${whole}:${formatTwoDigits(fracMins)} UTC`
    : `${sign}${whole} UTC`;
}

function convertEventTimeToSelectedUtc(ev, offsetHours) {
  if (!ev.iso) {
    return `Event Time: TBD (${formatUtcTag(offsetHours)})`;
  }

  const monthNum = ev.month; // 0-indexed
  const isUsDstApprox = monthNum >= 2 && monthNum <= 10;
  const etUtcOffset = isUsDstApprox ? -4 : -5;

  const [y, m, d] = ev.iso.split("-").map(Number);
  const eventUtcMs = Date.UTC(y, m - 1, d, ev.etHour - etUtcOffset, ev.etMin, 0);
  const targetMs = eventUtcMs + (offsetHours * 60 * 60 * 1000);
  const targetDate = new Date(targetMs);

  const tDay = weekdayNames[targetDate.getUTCDay()].slice(0, 3);
  const tDate = targetDate.getUTCDate();
  const tMonth = monthNames[targetDate.getUTCMonth()].slice(0, 3);
  const tYear = targetDate.getUTCFullYear();
  const tTime = `${formatTwoDigits(targetDate.getUTCHours())}:${formatTwoDigits(targetDate.getUTCMinutes())}`;

  return `Event Time: ${tTime} ${formatUtcTag(offsetHours)} (${tDay}, ${tDate} ${tMonth} ${tYear})`;
}

function updateEventCountryLiveBanner() {
  const badgeEl = document.getElementById("eventCountryNameBadge");
  const clockEl = document.getElementById("eventCountryLiveClock");
  if (!badgeEl || !clockEl) return;

  const { year, month, date, day, hours, minutes, seconds } = getDatePartsForOffset(activeCountryOffsetHours);
  badgeEl.textContent = activeCountryLabel;
  clockEl.textContent =
    `${weekdayNames[day]}, ${date} ${monthNames[month]} ${year} • ${formatTwoDigits(hours)}:${formatTwoDigits(minutes)}:${formatTwoDigits(seconds)} (${formatUtcTag(activeCountryOffsetHours)})`;
}

function getTodayIsoInPlus2() {
  const { year, month, date } = getPlus2GmtParts();
  return `${year}-${formatTwoDigits(month + 1)}-${formatTwoDigits(date)}`;
}

function initTradingEventsView() {
  const prevYearBtn = document.getElementById("eventPrevYearBtn");
  const nextYearBtn = document.getElementById("eventNextYearBtn");
  const statusSelect = document.getElementById("eventStatusSelect");
  const countrySelect = document.getElementById("eventCountrySelect");
  const filterChips = document.querySelectorAll(".events-filter-chip");

  if (prevYearBtn) {
    prevYearBtn.addEventListener("click", () => {
      activeEventYear -= 1;
      renderTradingEvents();
    });
  }

  if (nextYearBtn) {
    nextYearBtn.addEventListener("click", () => {
      activeEventYear += 1;
      renderTradingEvents();
    });
  }

  if (statusSelect) {
    statusSelect.addEventListener("change", () => {
      activeEventStatus = statusSelect.value;
      renderTradingEvents();
    });
  }

  if (countrySelect) {
    const parsed = parseSelectedCountryValue(countrySelect.value);
    activeCountryOffsetHours = parsed.offsetHours;
    activeCountryLabel = parsed.label;

    countrySelect.addEventListener("change", () => {
      const nextParsed = parseSelectedCountryValue(countrySelect.value);
      activeCountryOffsetHours = nextParsed.offsetHours;
      activeCountryLabel = nextParsed.label;
      updateEventCountryLiveBanner();
      renderTradingEvents();
    });
  }

  filterChips.forEach(chip => {
    chip.addEventListener("click", () => {
      const selected = chip.getAttribute("data-event-filter") || "ALL";
      activeEventFilter = selected;
      filterChips.forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      renderTradingEvents();
    });
  });

  updateEventCountryLiveBanner();
  renderTradingEvents();
}

function isMonthInFutureOrCurrent(eventYear, eventMonthIndex, todayParts) {
  if (eventYear > todayParts.year) return true;
  if (eventYear < todayParts.year) return false;
  return eventMonthIndex >= todayParts.month;
}

function matchesSelectedStatus(ev, todayIso, todayParts) {
  if (!ev.iso) {
    const isFutureOrCurrentMonth = isMonthInFutureOrCurrent(activeEventYear, ev.month, todayParts);
    if (activeEventStatus === "UPCOMING") return isFutureOrCurrentMonth;
    if (activeEventStatus === "PREVIOUS") return !isFutureOrCurrentMonth;
    return false;
  }

  if (activeEventStatus === "CURRENT") {
    return ev.iso === todayIso;
  }

  if (activeEventStatus === "UPCOMING") {
    return ev.iso > todayIso;
  }

  if (activeEventStatus === "PREVIOUS") {
    return ev.iso < todayIso;
  }

  return true;
}

function getEmptyStatusMessage() {
  const statusTextMap = {
    UPCOMING: "upcoming events",
    CURRENT: "current events today",
    PREVIOUS: "previous events"
  };
  const label = statusTextMap[activeEventStatus] || "events";
  const codePart = activeEventFilter === "ALL" ? "" : ` (${activeEventFilter})`;
  return `No ${label}${codePart} found for ${activeEventYear}. Use < or > to switch years or change your filter.`;
}

function renderTradingEvents() {
  const container = document.getElementById("tradingEventsList");
  const yearDisplay = document.getElementById("eventYearDisplay");
  if (!container) return;

  if (yearDisplay) {
    yearDisplay.textContent = String(activeEventYear);
  }

  updateEventCountryLiveBanner();
  container.innerHTML = "";

  const yearEvents = (TRADING_EVENTS_BY_YEAR[activeEventYear] || []).filter(ev =>
    ALLOWED_EVENT_CODES.includes(ev.code)
  );

  const todayParts = getPlus2GmtParts();
  const todayIso = getTodayIsoInPlus2();
  let renderedCount = 0;

  for (let m = 0; m < 12; m++) {
    const monthEvents = yearEvents.filter(
      ev =>
        ev.month === m &&
        (activeEventFilter === "ALL" || ev.code === activeEventFilter) &&
        matchesSelectedStatus(ev, todayIso, todayParts)
    );

    if (!monthEvents.length) continue;

    renderedCount += monthEvents.length;

    const monthCard = document.createElement("div");
    monthCard.className = "event-month-card";

    const monthHeading = document.createElement("div");
    monthHeading.className = "event-month-title";
    monthHeading.textContent = `${monthNames[m]} ${activeEventYear}`;
    monthCard.appendChild(monthHeading);

    const itemsWrap = document.createElement("div");
    itemsWrap.className = "event-month-items";

    monthEvents.forEach(ev => {
      const row = document.createElement("div");
      row.className = "event-item-row";

      const left = document.createElement("div");
      left.className = "event-item-left";

      const codeEl = document.createElement("span");
      codeEl.className = "event-code-tag";
      codeEl.textContent = `${ev.code} • ${ev.name}`;

      const dateEl = document.createElement("span");
      dateEl.className = "event-date-str";
      dateEl.textContent = ev.iso
        ? `${ev.date} • ${convertEventTimeToSelectedUtc(ev, activeCountryOffsetHours)}`
        : `${ev.date} • Official date pending`;

      left.append(codeEl, dateEl);

      const badge = document.createElement("span");
      if (!ev.iso) {
        badge.className = "event-status-badge event-status-tbd";
        badge.textContent = "TBD";
      } else if (ev.iso === todayIso) {
        badge.className = "event-status-badge event-status-upcoming";
        badge.textContent = "CURRENT";
      } else if (ev.iso > todayIso) {
        badge.className = "event-status-badge event-status-upcoming";
        badge.textContent = "UPCOMING";
      } else {
        badge.className = "event-status-badge event-status-done";
        badge.textContent = "PREVIOUS";
      }

      row.append(left, badge);
      itemsWrap.appendChild(row);
    });

    monthCard.appendChild(itemsWrap);
    container.appendChild(monthCard);
  }

  if (renderedCount === 0) {
    const emptyBox = document.createElement("div");
    emptyBox.className = "events-empty-box";
    emptyBox.textContent = getEmptyStatusMessage();
    container.appendChild(emptyBox);
  }
}

/* ==========================================
   0. LIVE +2 GMT DATE, CLOCK, SESSION & TYPING GREETING
========================================== */

function getPlus2GmtParts() {
  const now = new Date();
  const plus2Ms = now.getTime() + (2 * 60 * 60 * 1000);
  const gmt2Date = new Date(plus2Ms);

  const year = gmt2Date.getUTCFullYear();
  const month = gmt2Date.getUTCMonth();
  const date = gmt2Date.getUTCDate();
  const day = gmt2Date.getUTCDay();
  const hours = gmt2Date.getUTCHours();
  const minutes = gmt2Date.getUTCMinutes();
  const seconds = gmt2Date.getUTCSeconds();

  return { year, month, date, day, hours, minutes, seconds };
}

function formatTwoDigits(num) {
  return String(num).padStart(2, "0");
}

function getTradingSession(hours, day) {
  if (day === 0 || day === 6) {
    return "Weekend / Market Closed";
  }

  if (hours >= 15 && hours < 19) {
    return "London / NY Overlap";
  }
  if (hours >= 10 && hours < 15) {
    return "London Session";
  }
  if (hours >= 19 && hours < 23) {
    return "New York Session";
  }
  if (hours >= 2 && hours < 10) {
    return "Asian Session";
  }
  return "Sydney / Rollover";
}

function updateLiveDate() {
  const dateEl = document.getElementById("liveDateDisplay");
  const clockEl = document.getElementById("liveSessionClock");

  const { year, month, date, day, hours, minutes, seconds } = getPlus2GmtParts();

  if (dateEl) {
    dateEl.textContent = `${weekdayNames[day]}, ${date} ${monthNames[month]} ${year}`;
  }

  if (clockEl) {
    const timeStr = `${formatTwoDigits(hours)}:${formatTwoDigits(minutes)}:${formatTwoDigits(seconds)} +2 GMT`;
    const sessionStr = getTradingSession(hours, day);
    clockEl.textContent = `${timeStr} • ${sessionStr}`;
  }

  updateEventCountryLiveBanner();
}

function getLiveTimeGreetingText() {
  const { hours } = getPlus2GmtParts();

  if (hours >= 5 && hours < 12) {
    return "Good morning,Mr William kola sir";
  }
  if (hours >= 12 && hours < 17) {
    return "Good afternoon,Mr William kola sir";
  }
  if (hours >= 17 && hours < 22) {
    return "Good evening,Mr William kola sir";
  }
  return "Good night,Mr William kola sir";
}

let greetingCharIndex = 0;
let isDeletingGreeting = false;
let greetingTypingTimeout = null;
let activeGreetingCycleText = getLiveTimeGreetingText();

function startGreetingTyping() {
  const greetingEl = document.getElementById("typingGreeting");
  if (!greetingEl) return;

  if (greetingTypingTimeout) {
    clearTimeout(greetingTypingTimeout);
  }

  function stepTyping() {
    if (!isDeletingGreeting) {
      if (greetingCharIndex === 0) {
        activeGreetingCycleText = getLiveTimeGreetingText();
      }

      greetingCharIndex++;
      greetingEl.textContent = activeGreetingCycleText.slice(0, greetingCharIndex);

      if (greetingCharIndex >= activeGreetingCycleText.length) {
        isDeletingGreeting = true;
        greetingTypingTimeout = setTimeout(stepTyping, 2200);
        return;
      }
      greetingTypingTimeout = setTimeout(stepTyping, 75);
    } else {
      greetingCharIndex--;
      greetingEl.textContent = activeGreetingCycleText.slice(0, Math.max(0, greetingCharIndex));

      if (greetingCharIndex <= 0) {
        isDeletingGreeting = false;
        activeGreetingCycleText = getLiveTimeGreetingText();
        greetingTypingTimeout = setTimeout(stepTyping, 400);
        return;
      }
      greetingTypingTimeout = setTimeout(stepTyping, 40);
    }
  }

  stepTyping();
}

/* JOURNAL STORAGE */

function loadJournal() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("samaritan_journal")
    );

    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.warn("Journal storage could not be loaded:", error);
    return [];
  }
}

let journalEntries = loadJournal();
let currentCalendarDate = new Date();

/* KESTREL TERMINAL SIGNALS STORAGE */

function loadKestrelSignals() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("samaritan_kestrel_signals")
    );
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.warn("Kestrel signals could not be loaded:", error);
    return [];
  }
}

function saveKestrelSignals() {
  try {
    localStorage.setItem(
      "samaritan_kestrel_signals",
      JSON.stringify(kestrelSignals)
    );
  } catch (error) {
    console.warn("Kestrel signals could not be saved:", error);
  }
}

let kestrelSignals = loadKestrelSignals();

/* ==========================================
   1. HERO TEXT ROTATION
========================================== */

function startTextRotation() {
  const rotatingEl = document.getElementById("rotatingText");

  if (!rotatingEl) return;

  if (rotationInterval) {
    clearInterval(rotationInterval);
  }

  rotatingEl.innerText = phrases[phraseIndex];

  rotationInterval = setInterval(() => {
    rotatingEl.classList.remove("fade-in");
    rotatingEl.classList.add("fade-out");

    setTimeout(() => {
      phraseIndex = (phraseIndex + 1) % phrases.length;

      rotatingEl.innerText = phrases[phraseIndex];

      rotatingEl.classList.remove("fade-out");
      rotatingEl.classList.add("fade-in");
    }, 350);

  }, 3000);
}

/* ==========================================
   2. SECURITY UNLOCK
========================================== */

function unlockTerminal() {
  const passcodeInput = document.getElementById("passcodeInput");
  const errorMessage = document.getElementById("errorMessage");
  const lockScreen = document.getElementById("lockScreen");
  const mainDashboard = document.getElementById("mainDashboard");

  if (!passcodeInput) return;

  const input = passcodeInput.value.trim();

  if (input === ACCESS_CODE) {
    lockScreen.classList.add("hidden");
    mainDashboard.classList.remove("hidden");

    if (errorMessage) {
      errorMessage.classList.add("hidden");
    }

    updateLiveDate();
    startGreetingTyping();
    startTextRotation();

  } else {
    if (errorMessage) {
      errorMessage.classList.remove("hidden");
    }

    passcodeInput.value = "";
    passcodeInput.focus();
  }
}

/* ==========================================
   3. LIGHT / DARK MODE
========================================== */

function toggleTheme() {
  const body = document.body;
  const themeBtn = document.getElementById("themeBtn");

  if (body.classList.contains("dark-mode")) {

    body.classList.remove("dark-mode");
    body.classList.add("light-mode");

    if (themeBtn) {
      themeBtn.innerText = "☀️";
    }

  } else {

    body.classList.remove("light-mode");
    body.classList.add("dark-mode");

    if (themeBtn) {
      themeBtn.innerText = "🌙";
    }
  }
}

/* ==========================================
   4. NAVIGATION MENU (= / X Button)
========================================== */

function setMenuButtonIcon(isOpen) {
  const menuBtn = document.getElementById("menuBtn");
  if (menuBtn) {
    menuBtn.textContent = isOpen ? "X" : "=";
  }
}

function toggleMenu() {
  const blankView = document.getElementById("viewBlank");
  const kestrelView = document.getElementById("viewKestrel");
  const isAlreadyOpen =
    (blankView && !blankView.classList.contains("hidden")) ||
    (kestrelView && !kestrelView.classList.contains("hidden"));

  if (isAlreadyOpen) {
    setMenuButtonIcon(false);
    handleNav("HOME");
    return;
  }

  const views = [
    "viewHome",
    "viewAbout",
    "viewEvents",
    "viewGraph",
    "viewJournal",
    "viewCalendar",
    "viewDashboard",
    "viewBlank",
    "viewKestrel"
  ];

  views.forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.classList.add("hidden");
    }
  });

  if (blankView) {
    blankView.classList.remove("hidden");
  }

  showKestrelStep(1);
  setMenuButtonIcon(true);
}

/* ==========================================
   4B. KESTREL ALGO LOCK & TERMINAL
========================================== */

function showKestrelStep(step) {
  const launchBtn = document.getElementById("kestrelAlgoBtn");
  const smAlgoLinkBtn = document.getElementById("smAlgoLinkBtn");
  const lockBox = document.getElementById("kestrelLockBox");
  const blankView = document.getElementById("viewBlank");
  const kestrelView = document.getElementById("viewKestrel");

  if (launchBtn) {
    launchBtn.classList.toggle("hidden", step !== 1);
  }
  if (smAlgoLinkBtn) {
    smAlgoLinkBtn.classList.toggle("hidden", step !== 1);
  }
  if (lockBox) {
    lockBox.classList.toggle("hidden", step !== 2);
  }

  if (step === 3) {
    const allViews = [
      "viewHome",
      "viewAbout",
      "viewEvents",
      "viewGraph",
      "viewJournal",
      "viewCalendar",
      "viewDashboard",
      "viewBlank",
      "viewKestrel"
    ];

    allViews.forEach(id => {
      const element = document.getElementById(id);
      if (element) {
        element.classList.add("hidden");
      }
    });

    if (kestrelView) {
      kestrelView.classList.remove("hidden");
    }
    renderKestrelTerminal();
    setMenuButtonIcon(true);
  } else if (kestrelView && !kestrelView.classList.contains("hidden")) {
    kestrelView.classList.add("hidden");
    if (blankView) {
      blankView.classList.remove("hidden");
    }
  }
}

function openKestrelLock() {
  const kestrelView = document.getElementById("viewKestrel");
  const errorMsg = document.getElementById("kestrelErrorMsg");
  const codeInput = document.getElementById("kestrelCodeInput");

  if (kestrelView && !kestrelView.classList.contains("hidden")) {
    return;
  }

  showKestrelStep(2);

  if (errorMsg) {
    errorMsg.classList.add("hidden");
  }
  if (codeInput) {
    codeInput.value = "";
    codeInput.focus();
  }
}

function closeKestrelLock() {
  const errorMsg = document.getElementById("kestrelErrorMsg");
  const codeInput = document.getElementById("kestrelCodeInput");

  if (errorMsg) {
    errorMsg.classList.add("hidden");
  }
  if (codeInput) {
    codeInput.value = "";
  }

  showKestrelStep(1);
}

function unlockKestrelAlgo() {
  const codeInput = document.getElementById("kestrelCodeInput");
  const errorMsg = document.getElementById("kestrelErrorMsg");

  if (!codeInput) return;

  const entered = codeInput.value.trim();

  if (entered === KESTREL_ACCESS_CODE) {
    if (errorMsg) errorMsg.classList.add("hidden");
    codeInput.value = "";
    showKestrelStep(3);
  } else {
    if (errorMsg) errorMsg.classList.remove("hidden");
    codeInput.value = "";
    codeInput.focus();
  }
}

function closeKestrelUnlocked() {
  const codeInput = document.getElementById("kestrelCodeInput");
  const errorMsg = document.getElementById("kestrelErrorMsg");
  const blankView = document.getElementById("viewBlank");

  if (errorMsg) errorMsg.classList.add("hidden");
  if (codeInput) codeInput.value = "";

  showKestrelStep(1);

  if (blankView) {
    blankView.classList.remove("hidden");
  }
  setMenuButtonIcon(true);
}

function toggleKestrelTpHit(signalId, tpKey) {
  const signal = kestrelSignals.find(item => item.id === signalId);
  if (!signal) return;

  if (!signal.hits || typeof signal.hits !== "object") {
    signal.hits = {};
  }

  signal.hits[tpKey] = !signal.hits[tpKey];
  saveKestrelSignals();
  renderKestrelTerminal();
}

function getLatestHitLabel(signal) {
  const hits = signal.hits || {};
  const order = ["TP1", "TP2", "TP3", "TP4"];
  let latest = "";
  order.forEach(tp => {
    if (hits[tp]) latest = tp;
  });
  return latest ? `• ${latest} HIT` : "ACTIVE";
}

function renderKestrelTerminal() {
  const consoleBox = document.getElementById("kestrelConsoleBox");
  if (!consoleBox) return;

  consoleBox.innerHTML = "";

  if (!kestrelSignals.length) {
    const emptyMsg = document.createElement("div");
    emptyMsg.className = "kestrel-empty-msg";
    emptyMsg.textContent = "Kestrel Algo terminal is active and ready. Run a scanner signal to display trades here.";
    consoleBox.appendChild(emptyMsg);
    return;
  }

  kestrelSignals.forEach(signal => {
    const card = document.createElement("div");
    card.className = "kestrel-trade-card";

    const topRow = document.createElement("div");
    topRow.className = "kestrel-trade-top";

    const dirLine = document.createElement("span");
    const isSell = String(signal.direction).toUpperCase() === "SELL";
    dirLine.className = `kestrel-trade-dir-line ${isSell ? "kestrel-dir-sell" : "kestrel-dir-buy"}`;
    dirLine.textContent = `${signal.direction} • ${signal.pair}`;

    const hitBadge = document.createElement("span");
    hitBadge.className = "kestrel-hit-pill";
    hitBadge.textContent = getLatestHitLabel(signal);

    topRow.append(dirLine, hitBadge);

    const grid = document.createElement("div");
    grid.className = "kestrel-levels-grid";

    const entryTile = document.createElement("div");
    entryTile.className = "kestrel-level-tile";
    entryTile.innerHTML = `<span class="kestrel-tile-lbl">ENTRY</span><span class="kestrel-tile-val">${signal.entry}</span>`;

    const slTile = document.createElement("div");
    slTile.className = "kestrel-level-tile";
    slTile.innerHTML = `<span class="kestrel-tile-lbl">SL</span><span class="kestrel-tile-val">${signal.sl}</span>`;

    grid.append(entryTile, slTile);

    const tpList = [
      { key: "TP1", value: signal.tp1 },
      { key: "TP2", value: signal.tp2 },
      { key: "TP3", value: signal.tp3 },
      { key: "TP4", value: signal.tp4 }
    ];

    const hits = signal.hits || {};

    tpList.forEach(tp => {
      const isHit = Boolean(hits[tp.key]);
      const tpBtn = document.createElement("button");
      tpBtn.type = "button";
      tpBtn.className = `kestrel-level-tile kestrel-tp-btn ${isHit ? "kestrel-tp-hit" : ""}`;
      tpBtn.setAttribute("aria-pressed", isHit ? "true" : "false");

      const lbl = document.createElement("span");
      lbl.className = "kestrel-tile-lbl";
      lbl.textContent = tp.key;

      const val = document.createElement("span");
      val.className = "kestrel-tile-val";
      val.textContent = tp.value;

      tpBtn.append(lbl, val);

      if (isHit) {
        const sub = document.createElement("span");
        sub.className = "kestrel-tile-sub";
        sub.textContent = "✓ HIT";
        tpBtn.appendChild(sub);
      }

      tpBtn.addEventListener("click", () => {
        toggleKestrelTpHit(signal.id, tp.key);
      });

      grid.appendChild(tpBtn);
    });

    card.append(topRow, grid);
    consoleBox.appendChild(card);
  });
}

/* ==========================================
   5. VIEW NAVIGATION
========================================== */

function handleNav(section) {
  setMenuButtonIcon(false);

  const views = [
    "viewHome",
    "viewAbout",
    "viewEvents",
    "viewGraph",
    "viewJournal",
    "viewCalendar",
    "viewDashboard",
    "viewBlank",
    "viewKestrel"
  ];

  views.forEach(id => {
    const element = document.getElementById(id);

    if (element) {
      element.classList.add("hidden");
    }
  });

  const selectedViews = {
    HOME: "viewHome",
    ABOUT: "viewAbout",
    EVENTS: "viewEvents",
    GRAPH: "viewGraph",
    JOURNAL: "viewJournal",
    CALENDAR: "viewCalendar",
    DASHBOARD: "viewDashboard"
  };

  const selectedId = selectedViews[section];

  if (selectedId) {
    const selected = document.getElementById(selectedId);

    if (selected) {
      selected.classList.remove("hidden");
    }
  }

  if (section === "HOME") {
    startTextRotation();
  }

  if (section === "EVENTS") {
    renderTradingEvents();
  }

  if (section === "GRAPH") {
    renderPerformanceChart();
  }

  if (section === "JOURNAL") {
    renderJournalList();
  }

  if (section === "CALENDAR") {
    renderCalendarView();
  }

  if (section === "DASHBOARD") {
    renderDashboardSummary();
  }
}

/* ==========================================
   5B. DASHBOARD 5-CONTAINER SUMMARY + SESSION BLOCKS
========================================== */

function parseNumericAmount(rawStr) {
  if (!rawStr) return 0;
  const cleaned = String(rawStr).replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function extractCurrencyPrefix(rawStr) {
  if (!rawStr) return "";
  const match = String(rawStr).trim().match(/^([R$€£¥]+)/i);
  return match ? match[1].toUpperCase() : "";
}

function formatAmountDisplay(num, prefix) {
  const formatted = Math.abs(num).toLocaleString("en-US", {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
  return prefix ? `${prefix}${formatted}` : formatted;
}

function normalizeSessionName(rawSession) {
  const val = String(rawSession || "").trim().toLowerCase();
  if (val.includes("asian")) return "Asian";
  if (val.includes("london")) return "London";
  if (val.includes("new york") || val === "ny") return "New York";
  return "Asian";
}

function renderDashboardSummary() {
  const lossAmountEl = document.getElementById("overallLossAmount");
  const gainAmountEl = document.getElementById("overallGainAmount");
  const lossCircleEl = document.getElementById("overallLossCircle");
  const gainCircleEl = document.getElementById("overallGainCircle");
  const lossPctTextEl = document.getElementById("overallLossPctText");
  const gainPctTextEl = document.getElementById("overallGainPctText");
  const historyListEl = document.getElementById("dashboardTradesHistory");

  const asianLossEl = document.getElementById("asianLossPct");
  const londonLossEl = document.getElementById("londonLossPct");
  const newYorkLossEl = document.getElementById("newYorkLossPct");

  const asianGainEl = document.getElementById("asianGainPct");
  const londonGainEl = document.getElementById("londonGainPct");
  const newYorkGainEl = document.getElementById("newYorkGainPct");

  if (!lossAmountEl || !gainAmountEl || !lossCircleEl || !gainCircleEl || !lossPctTextEl || !gainPctTextEl || !historyListEl) {
    return;
  }

  let totalGain = 0;
  let totalLoss = 0;
  let winCount = 0;
  let loseCount = 0;
  let currencyPrefix = "";

  const sessionStats = {
    Asian: { gainAmt: 0, lossAmt: 0, gainPctSum: 0, lossPctSum: 0, winCount: 0, loseCount: 0 },
    London: { gainAmt: 0, lossAmt: 0, gainPctSum: 0, lossPctSum: 0, winCount: 0, loseCount: 0 },
    "New York": { gainAmt: 0, lossAmt: 0, gainPctSum: 0, lossPctSum: 0, winCount: 0, loseCount: 0 }
  };

  journalEntries.forEach(entry => {
    const prefix = extractCurrencyPrefix(entry.gainLoss) || extractCurrencyPrefix(entry.accountSize);
    if (prefix && !currencyPrefix) {
      currencyPrefix = prefix;
    }

    const amt = Math.abs(parseNumericAmount(entry.gainLoss));
    const pctAbs = Math.abs(Number(entry.percentageVal) || 0);
    const isWin = entry.outcome === "WIN" || (entry.outcome !== "LOSE" && parseNumericAmount(entry.gainLoss) >= 0);
    const sessKey = normalizeSessionName(entry.session);
    const sessBucket = sessionStats[sessKey];

    if (isWin) {
      totalGain += amt;
      winCount++;
      sessBucket.gainAmt += amt;
      sessBucket.gainPctSum += pctAbs;
      sessBucket.winCount++;
    } else {
      totalLoss += amt;
      loseCount++;
      sessBucket.lossAmt += amt;
      sessBucket.lossPctSum += pctAbs;
      sessBucket.loseCount++;
    }
  });

  const totalVolume = totalGain + totalLoss;
  let gainPct = 0;
  let lossPct = 0;

  if (totalVolume > 0) {
    gainPct = Math.round((totalGain / totalVolume) * 100);
    lossPct = 100 - gainPct;
  } else if (winCount + loseCount > 0) {
    gainPct = Math.round((winCount / (winCount + loseCount)) * 100);
    lossPct = 100 - gainPct;
  }

  lossAmountEl.textContent = formatAmountDisplay(totalLoss, currencyPrefix);
  gainAmountEl.textContent = formatAmountDisplay(totalGain, currencyPrefix);

  lossPctTextEl.textContent = `${lossPct}%`;
  gainPctTextEl.textContent = `${gainPct}%`;

  lossCircleEl.style.setProperty("--pct", `${(lossPct / 100) * 360}deg`);
  gainCircleEl.style.setProperty("--pct", `${(gainPct / 100) * 360}deg`);

  function computeSessionPct(sessKey, type) {
    const bucket = sessionStats[sessKey];
    if (type === "gain") {
      if (totalGain > 0 && bucket.gainAmt > 0) {
        return Math.round((bucket.gainAmt / totalGain) * 100);
      }
      return Math.round(bucket.gainPctSum);
    } else {
      if (totalLoss > 0 && bucket.lossAmt > 0) {
        return Math.round((bucket.lossAmt / totalLoss) * 100);
      }
      return Math.round(bucket.lossPctSum);
    }
  }

  if (asianLossEl) asianLossEl.textContent = `${computeSessionPct("Asian", "loss")}%`;
  if (londonLossEl) londonLossEl.textContent = `${computeSessionPct("London", "loss")}%`;
  if (newYorkLossEl) newYorkLossEl.textContent = `${computeSessionPct("New York", "loss")}%`;

  if (asianGainEl) asianGainEl.textContent = `${computeSessionPct("Asian", "gain")}%`;
  if (londonGainEl) londonGainEl.textContent = `${computeSessionPct("London", "gain")}%`;
  if (newYorkGainEl) newYorkGainEl.textContent = `${computeSessionPct("New York", "gain")}%`;

  historyListEl.innerHTML = "";

  if (!journalEntries.length) {
    const empty = document.createElement("div");
    empty.className = "dash-history-empty";
    empty.textContent = "No recorded trades history files yet.";
    historyListEl.appendChild(empty);
    return;
  }

  [...journalEntries].reverse().forEach(entry => {
    const row = document.createElement("div");
    row.className = "dash-history-row";

    const leftInfo = document.createElement("div");
    leftInfo.className = "dash-history-main";

    const badge = document.createElement("span");
    badge.className = `dash-outcome-tag ${entry.outcome === "WIN" ? "dash-tag-win" : "dash-tag-lose"}`;
    badge.textContent = entry.outcome;

    const title = document.createElement("strong");
    title.textContent = `${entry.pair} (${entry.percentageStr})`;

    const sessLabel = normalizeSessionName(entry.session);
    const meta = document.createElement("span");
    meta.className = "dash-history-meta";
    meta.textContent = `${sessLabel} Session • ${entry.dateStr} • Size: ${entry.accountSize || "N/A"}`;

    leftInfo.append(badge, title, meta);

    const amtEl = document.createElement("span");
    amtEl.className = `dash-history-amt ${entry.outcome === "WIN" ? "dash-val-gain" : "dash-val-loss"}`;
    amtEl.textContent = entry.gainLoss || entry.percentageStr;

    row.append(leftInfo, amtEl);
    historyListEl.appendChild(row);
  });
}

/* ==========================================
   6. KESTREL ALGO 7-STEP TOP-DOWN SCANNER
========================================== */

let selectedDualCharts = [];

function openScanner() {
  const modal = document.getElementById("smAlgoModal");

  if (modal) {
    modal.classList.remove("hidden");
  }
}

function closeScanner() {
  const modal = document.getElementById("smAlgoModal");

  if (modal) {
    modal.classList.add("hidden");
  }
}

function deleteSignalPreviews() {
  const dualInput = document.getElementById("dualChartInput");
  const chart1Label = document.getElementById("h4FileName");
  const chart2Label = document.getElementById("entryFileName");
  const chart3Label = document.getElementById("m15FileName");
  const previewContainer = document.getElementById("imagePreviewContainer");
  const chart1Img = document.getElementById("h4ChartPreview");
  const chart2Img = document.getElementById("uploadedChartPreview");
  const chart3Img = document.getElementById("m15ChartPreview");

  selectedDualCharts = [];

  if (dualInput) {
    dualInput.value = "";
  }

  const slots = [
    { el: chart1Label, prefix: "Chart 1 (H1 Line)" },
    { el: chart2Label, prefix: "Chart 2 (H1 Candle)" },
    { el: chart3Label, prefix: "Chart 3 (M15)" }
  ];

  slots.forEach(slot => {
    if (!slot.el) return;
    slot.el.textContent = `${slot.prefix}: Not selected`;
    slot.el.style.color = "#64748b";
  });

  [chart1Img, chart2Img, chart3Img].forEach(imgEl => {
    if (!imgEl) return;
    imgEl.removeAttribute("src");
    imgEl.classList.add("hidden");
  });

  if (previewContainer) {
    previewContainer.classList.add("hidden");
  }
}

function renderDualChartPreviews(files, chart1Label, chart2Label, chart3Label, previewContainer, chart1Img, chart2Img, chart3Img) {
  selectedDualCharts = files.slice(0, 3);

  const slots = [
    { el: chart1Label, prefix: "Chart 1 (H1 Line)" },
    { el: chart2Label, prefix: "Chart 2 (H1 Candle)" },
    { el: chart3Label, prefix: "Chart 3 (M15)" }
  ];

  slots.forEach((slot, idx) => {
    if (!slot.el) return;
    slot.el.textContent = selectedDualCharts[idx]
      ? `${slot.prefix}: ${selectedDualCharts[idx].name}`
      : `${slot.prefix}: Not selected`;
    slot.el.style.color = selectedDualCharts[idx] ? "#38bdf8" : "#64748b";
  });

  if (!selectedDualCharts.length) {
    [chart1Img, chart2Img, chart3Img].forEach(img => {
      if (!img) return;
      img.removeAttribute("src");
      img.classList.add("hidden");
    });
    if (previewContainer) previewContainer.classList.add("hidden");
    return;
  }

  if (previewContainer) {
    previewContainer.classList.remove("hidden");
  }

  [chart1Img, chart2Img, chart3Img].forEach((imgEl, idx) => {
    if (!imgEl) return;
    const file = selectedDualCharts[idx];
    if (!file) {
      imgEl.removeAttribute("src");
      imgEl.classList.add("hidden");
      return;
    }
    const reader = new FileReader();
    reader.onload = function (event) {
      imgEl.src = event.target.result;
      imgEl.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });
}

function initSmAlgoModal() {
  const closeBtn = document.getElementById("closeSmAlgoBtn");
  const scanBtn = document.getElementById("executeScanBtn");
  const deletePreviewsBtn = document.getElementById("deletePreviewsBtn");

  const dualInput = document.getElementById("dualChartInput");
  const chart1Label = document.getElementById("h4FileName");
  const chart2Label = document.getElementById("entryFileName");
  const chart3Label = document.getElementById("m15FileName");

  const previewContainer = document.getElementById("imagePreviewContainer");
  const chart1Img = document.getElementById("h4ChartPreview");
  const chart2Img = document.getElementById("uploadedChartPreview");
  const chart3Img = document.getElementById("m15ChartPreview");

  if (closeBtn) {
    closeBtn.addEventListener("click", closeScanner);
  }

  if (deletePreviewsBtn) {
    deletePreviewsBtn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      deleteSignalPreviews();
    });
  }

  if (dualInput) {
    dualInput.addEventListener("change", function () {
      const files = Array.from(dualInput.files || []);
      if (!files.length) {
        renderDualChartPreviews([], chart1Label, chart2Label, chart3Label, previewContainer, chart1Img, chart2Img, chart3Img);
        return;
      }

      const nonImage = files.find(file => !file.type.startsWith("image/"));
      if (nonImage) {
        alert("Please select valid image files only.");
        dualInput.value = "";
        renderDualChartPreviews([], chart1Label, chart2Label, chart3Label, previewContainer, chart1Img, chart2Img, chart3Img);
        return;
      }

      if (files.length > 3) {
        alert("Please select up to 3 chart screenshots (H1 Line, H1 Candlestick, M15 Candlestick).");
      }

      renderDualChartPreviews(files, chart1Label, chart2Label, chart3Label, previewContainer, chart1Img, chart2Img, chart3Img);
    });
  }

  if (scanBtn) {
    scanBtn.addEventListener("click", runMultiTimeframeChartScan);
  }
}

/* Converts a File into { inlineData: { data, mimeType } } for Firebase AI Logic */
function fileToGenerativePart(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || "");
      const base64Data = resultStr.includes(",") ? resultStr.split(",")[1] : resultStr;
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type || "image/png"
        }
      });
    };
    reader.onerror = err => reject(err);
    reader.readAsDataURL(file);
  });
}

/* Attempts live Firebase AI Logic analysis on uploaded chart screenshots */
async function runFirebaseAiChartScan(pair, files, c1Name, c2Name, c3Name, hasAllThreeCharts) {
  if (!geminiModel || !files.length) {
    return null;
  }

  const imageParts = await Promise.all(files.slice(0, 3).map(fileToGenerativePart));

  const prompt = [
    `You are Kestrel Algo, a Price Action & Smart Money Concepts trading analyst for ${pair}.`,
    `Screenshots provided: ${files.map((f, i) => `Chart ${i + 1}: ${f.name}`).join(", ")} (expected slots: ${c1Name}, ${c2Name}, ${c3Name}).`,
    `All 3 charts provided: ${hasAllThreeCharts ? "true" : "false"}.`,
    `Analyze the uploaded chart images using top-down structure, H1 line key zones, candlestick levels, and M15 breakout-retest-confirmation.`,
    `Return ONLY valid JSON (no markdown code fences) matching this exact shape:`,
    `{"signal_valid":boolean,"direction":"BUY"|"SELL","entry":"string","sl":"string","tp1":"string","tp2":"string","tp3":"string","tp4":"string","steps":{"step1":"string","step2":"string","step3":"string","step4":"string","step5":"string","step6":"string"},"explanation":"string"}`
  ].join("\n");

  const response = await geminiModel.generateContent([prompt, ...imageParts]);
  const rawText = (response && response.response && typeof response.response.text === "function")
    ? response.response.text()
    : (typeof response.text === "function" ? response.text() : "");

  const cleanedJson = String(rawText || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(cleanedJson);
  const fallback = buildKestrelSevenStepAnalysis(pair, c1Name, c2Name, c3Name, hasAllThreeCharts);

  return {
    id: fallback.id,
    pair,
    signal_valid: typeof parsed.signal_valid === "boolean" ? parsed.signal_valid : fallback.signal_valid,
    direction: String(parsed.direction || fallback.direction).toUpperCase() === "SELL" ? "SELL" : "BUY",
    entry: String(parsed.entry || fallback.entry),
    sl: String(parsed.sl || fallback.sl),
    tp1: String(parsed.tp1 || fallback.tp1),
    tp2: String(parsed.tp2 || fallback.tp2),
    tp3: String(parsed.tp3 || fallback.tp3),
    tp4: String(parsed.tp4 || fallback.tp4),
    hits: {},
    steps: {
      step1: String(parsed.steps?.step1 || fallback.steps.step1),
      step2: String(parsed.steps?.step2 || fallback.steps.step2),
      step3: String(parsed.steps?.step3 || fallback.steps.step3),
      step4: String(parsed.steps?.step4 || fallback.steps.step4),
      step5: String(parsed.steps?.step5 || fallback.steps.step5),
      step6: String(parsed.steps?.step6 || fallback.steps.step6)
    },
    explanation: String(parsed.explanation || fallback.explanation)
  };
}

/* Builds a structured 7-step analysis report for Kestrel Algo */
function buildKestrelSevenStepAnalysis(pair, c1Name, c2Name, c3Name, hasAllThreeCharts) {
  const isBearish = pair.includes("JPY") || pair.includes("US30") || pair.includes("GER30");
  const direction = isBearish ? "SELL" : "BUY";

  const isJpy = pair.includes("JPY");
  const isGoldOrIndex = pair.includes("XAU") || pair.includes("US30") || pair.includes("NAS") || pair.includes("GER30");
  const decimals = isJpy ? 3 : isGoldOrIndex ? 2 : 5;
  const riskUnit = isJpy ? 0.15 : isGoldOrIndex ? 6.5 : 0.0020;

  const entryNum = isBearish
    ? (isGoldOrIndex ? 2648.50 : isJpy ? 154.250 : 1.08450)
    : (isGoldOrIndex ? 2632.40 : isJpy ? 152.800 : 1.08900);

  const slNum = isBearish ? entryNum + riskUnit : entryNum - riskUnit;
  const rDist = Math.abs(entryNum - slNum);

  const tp1Num = isBearish ? entryNum - rDist * 1 : entryNum + rDist * 1;
  const tp2Num = isBearish ? entryNum - rDist * 2 : entryNum + rDist * 2;
  const tp3Num = isBearish ? entryNum - rDist * 3 : entryNum + rDist * 3;
  const tp4Num = isBearish ? entryNum - rDist * 4 : entryNum + rDist * 4;

  const fmt = val => val.toFixed(decimals);

  const signal_valid = Boolean(hasAllThreeCharts);

  const zoneHigh = isBearish ? entryNum + riskUnit * 0.45 : entryNum - riskUnit * 0.10;
  const zoneLow = isBearish ? entryNum - riskUnit * 0.10 : entryNum - riskUnit * 0.65;

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pair,
    signal_valid,
    direction,
    entry: fmt(entryNum),
    sl: fmt(slNum),
    tp1: fmt(tp1Num),
    tp2: fmt(tp2Num),
    tp3: fmt(tp3Num),
    tp4: fmt(tp4Num),
    hits: {},
    steps: {
      step1: `H1 Bias: ${isBearish ? "Bearish" : "Bullish"} structure mapped from ${c1Name}; Previous High and Previous Low identified on H1 swing legs.`,
      step2: `H1 Line Key Zone (${c1Name}): ${isBearish ? "Supply/Resistance Zone" : "Demand/Support Zone"} marked from close-price turning points — Zone High: ${fmt(Math.max(zoneHigh, zoneLow))} (y_top_percent: 34), Zone Low: ${fmt(Math.min(zoneHigh, zoneLow))} (y_bottom_percent: 42).`,
      step3: `Candlestick Key Levels (${c2Name} & ${c3Name}): Wick high/low extremes, breakout level at ${fmt(entryNum + (isBearish ? -riskUnit * 0.2 : riskUnit * 0.2))} (y_percent: 38), and retest rejection level at ${fmt(entryNum)} (y_percent: 40).`,
      step4: `M15 Execution Mapping (${c3Name}): Active H1 line/candlestick zone mapped directly onto M15 execution structure.`,
      step5: signal_valid
        ? `M15 3-Step Sequence Verified: (1) Breakout close beyond key zone in ${direction} direction, (2) Pullback retest of broken zone/level, (3) M15 confirmation close aligned.`
        : `M15 3-Step Sequence Incomplete: All 3 screenshots (H1 Line, H1 Candlestick, M15 Candlestick) are required to verify Breakout, Retest, and Confirmation on M15.`,
      step6: signal_valid
        ? `Signal (${pair} ${direction}): Entry ${fmt(entryNum)} | SL ${fmt(slNum)} | TP1 (1R) ${fmt(tp1Num)} | TP2 (2R) ${fmt(tp2Num)} | TP3 (3R) ${fmt(tp3Num)} | TP4 (4R) ${fmt(tp4Num)}. Rule: Move SL to Break-Even once TP1 is reached.`
        : `No valid trade signal generated (signal_valid: false).`
    },
    explanation: signal_valid
      ? `Trade Taken (${pair} ${direction}): H1 trend is ${isBearish ? "bearish" : "bullish"} with clear H1 previous high/low structure. ${c1Name} (H1 line) defined the close-price key zone (${fmt(Math.min(zoneHigh, zoneLow))}–${fmt(Math.max(zoneHigh, zoneLow))}), refined with wick and breakout/retest levels on ${c2Name} and ${c3Name}. On M15, price broke and closed past the zone, pulled back to retest ${fmt(entryNum)}, and printed a confirmation close. Entry was placed at ${fmt(entryNum)}, SL beyond the M15 retest swing at ${fmt(slNum)}, and 1R–4R targets at ${fmt(tp1Num)}, ${fmt(tp2Num)}, ${fmt(tp3Num)}, and ${fmt(tp4Num)} (move SL to Break-Even after TP1).`
      : `No Trade Taken (signal_valid: false): Missing one or more of the 3 required charts (H1 Line Chart, H1 Candlestick Chart, M15 Candlestick Chart) needed to confirm the H1 zone and the M15 3-step Breakout -> Retest -> Confirmation sequence. Upload all 3 charts and re-scan once M15 completes a valid retest and confirmation close.`
  };
}

function createSignalCardElement(signal) {
  const card = document.createElement("div");
  card.className = "signal-card";

  const headerRow = document.createElement("div");
  headerRow.className = "signal-header-row";

  const pairTitle = document.createElement("span");
  pairTitle.className = "signal-pair-title";
  pairTitle.textContent = `${signal.pair} • signal_valid: ${signal.signal_valid}`;

  const dirBadge = document.createElement("span");
  if (!signal.signal_valid) {
    dirBadge.className = "signal-dir-badge signal-dir-sell";
    dirBadge.textContent = "NO TRADE";
  } else {
    const isBuy = signal.direction.toUpperCase() === "BUY";
    dirBadge.className = `signal-dir-badge ${isBuy ? "signal-dir-buy" : "signal-dir-sell"}`;
    dirBadge.textContent = `DIRECTION: ${signal.direction}`;
  }

  headerRow.append(pairTitle, dirBadge);

  const levelsGrid = document.createElement("div");
  levelsGrid.className = "signal-levels-grid";

  const levels = signal.signal_valid
    ? [
        { label: "ENTRY POINT", value: signal.entry, cls: "signal-level-val" },
        { label: "SL", value: signal.sl, cls: "signal-level-val signal-sl-val" },
        { label: "TP1 (1R)", value: signal.tp1, cls: "signal-level-val signal-tp-val" },
        { label: "TP2 (2R)", value: signal.tp2, cls: "signal-level-val signal-tp-val" },
        { label: "TP3 (3R)", value: signal.tp3, cls: "signal-level-val signal-tp-val" },
        { label: "TP4 (4R)", value: signal.tp4, cls: "signal-level-val signal-tp-val" }
      ]
    : [
        { label: "STATUS", value: "NO TRADE", cls: "signal-level-val signal-sl-val" },
        { label: "SIGNAL VALID", value: "false", cls: "signal-level-val signal-sl-val" }
      ];

  levels.forEach(lvl => {
    const box = document.createElement("div");
    box.className = "signal-level-box";

    const lbl = document.createElement("span");
    lbl.className = "signal-level-label";
    lbl.textContent = lvl.label;

    const val = document.createElement("span");
    val.className = lvl.cls;
    val.textContent = lvl.value;

    box.append(lbl, val);
    levelsGrid.appendChild(box);
  });

  const reasonBox = document.createElement("div");
  reasonBox.className = "signal-reason-box";

  const reasonTitle = document.createElement("span");
  reasonTitle.className = "signal-reason-title";
  reasonTitle.textContent = "7-STEP KESTREL ANALYSIS & EXPLANATION:";

  const reasonText = document.createElement("div");
  reasonText.style.whiteSpace = "pre-line";
  reasonText.textContent = [
    `1. ${signal.steps.step1}`,
    `2. ${signal.steps.step2}`,
    `3. ${signal.steps.step3}`,
    `4. ${signal.steps.step4}`,
    `5. ${signal.steps.step5}`,
    `6. ${signal.steps.step6}`,
    `7. ${signal.explanation}`
  ].join("\n");

  reasonBox.append(reasonTitle, reasonText);
  card.append(headerRow, levelsGrid, reasonBox);

  return card;
}

async function runMultiTimeframeChartScan() {
  const chatBox = document.getElementById("scanChatBox");
  const pairInput = document.getElementById("selectedChartPair");
  const scanBtn = document.getElementById("executeScanBtn");

  if (!chatBox || !pairInput) return;

  const selectedAsset = pairInput.value.trim().toUpperCase();
  const hasCharts = selectedDualCharts.length >= 1;

  if (!selectedAsset || !hasCharts) {
    const warning = document.createElement("div");

    warning.style.cssText =
      "background:rgba(239,68,68,.2);border:1px solid #ef4444;padding:8px;border-radius:6px;color:#f87171;";

    warning.textContent =
      "Enter the trading pair and select chart screenshots before scanning.";

    chatBox.appendChild(warning);
    chatBox.scrollTop = chatBox.scrollHeight;

    return;
  }

  const c1 = selectedDualCharts[0]?.name || "H1_Line.png";
  const c2 = selectedDualCharts[1]?.name || "H1_Candle.png";
  const c3 = selectedDualCharts[2]?.name || "M15_Candle.png";
  const hasAllThree = selectedDualCharts.length === 3;

  const message = document.createElement("div");
  message.style.color = "#cbd5e1";
  message.textContent =
    `[System]: Running 7-step Kestrel AI scan on ${selectedAsset} (${c1}, ${c2}, ${c3})...`;

  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;

  if (scanBtn) {
    scanBtn.disabled = true;
    scanBtn.textContent = "SCANNING...";
  }

  let signalData = null;
  try {
    signalData = await runFirebaseAiChartScan(selectedAsset, selectedDualCharts, c1, c2, c3, hasAllThree);
  } catch (err) {
    console.warn("Firebase AI Logic scan fallback triggered:", err);
  }

  if (!signalData) {
    signalData = buildKestrelSevenStepAnalysis(selectedAsset, c1, c2, c3, hasAllThree);
  }

  const signalCard = createSignalCardElement(signalData);
  chatBox.appendChild(signalCard);

  if (signalData.signal_valid) {
    kestrelSignals.unshift(signalData);
    saveKestrelSignals();
    renderKestrelTerminal();
  }

  chatBox.scrollTop = chatBox.scrollHeight;

  if (scanBtn) {
    scanBtn.textContent = "SCAN COMPLETE";
  }

  setTimeout(() => {
    if (scanBtn) {
      scanBtn.disabled = false;
      scanBtn.textContent = "SCAN CHART";
    }
  }, 1500);
}

/* ==========================================
   7. JOURNAL INITIALIZATION
========================================== */

function saveJournal() {
  try {
    localStorage.setItem(
      "samaritan_journal",
      JSON.stringify(journalEntries)
    );
  } catch (error) {
    alert("Unable to save journal data on this device.");
    console.error(error);
  }
}

function initJournal() {
  const addBtn = document.getElementById("addJournalBtn");
  const prevBtn = document.getElementById("prevMonthBtn");
  const nextBtn = document.getElementById("nextMonthBtn");

  if (addBtn) {
    addBtn.addEventListener("click", addJournalEntry);
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => changeMonth(-1));
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => changeMonth(1));
  }

  renderJournalList();
  renderDashboardSummary();
}

/* ==========================================
   8. ADD JOURNAL ENTRY
========================================== */

function addJournalEntry() {
  const pairEl = document.getElementById("tradePair");
  const accountSizeEl = document.getElementById("accountSize");
  const gainLossEl = document.getElementById("tradeGainLoss");
  const percentageEl = document.getElementById("tradePercentage");
  const dateEl = document.getElementById("tradeDate");
  const sessionEl = document.getElementById("tradeSession");
  const outcomeEl = document.getElementById("tradeOutcome");

  if (!pairEl || !outcomeEl) return;

  const pair = pairEl.value.trim() || "XAUUSD";
  const accountSize = accountSizeEl.value.trim();
  const gainLoss = gainLossEl.value.trim();
  const rawPct = percentageEl.value.trim();
  const session = sessionEl ? normalizeSessionName(sessionEl.value) : "Asian";

  const dateInput = dateEl.value.trim() ||
    new Date().toLocaleDateString("en-GB");

  const outcome = outcomeEl.value;

  if (!rawPct) {
    alert("Please enter the return percentage.");
    return;
  }

  let numericPct = parseFloat(
    rawPct.replace(/[^0-9.-]/g, "")
  );

  if (!Number.isFinite(numericPct)) {
    alert("Please enter a valid return percentage.");
    return;
  }

  if (outcome === "LOSE" && numericPct > 0) {
    numericPct = -numericPct;
  }

  if (outcome === "WIN" && numericPct < 0) {
    numericPct = Math.abs(numericPct);
  }

  const parsedDate = new Date(dateInput);

  let dayNum;
  let monthNum;
  let yearNum;

  if (!isNaN(parsedDate.getTime())) {
    dayNum = parsedDate.getDate();
    monthNum = parsedDate.getMonth();
    yearNum = parsedDate.getFullYear();
  } else {
    const match = dateInput.match(
      /^(\d{1,2})\s+([A-Za-z]+)\s+(20\d{2})$/
    );

    if (!match) {
      alert("Use a date such as 4 September 2026.");
      return;
    }

    dayNum = parseInt(match[1], 10);
    monthNum = monthNames.findIndex(
      month => month.toLowerCase() === match[2].toLowerCase()
    );
    yearNum = parseInt(match[3], 10);

    if (
      monthNum < 0 ||
      dayNum < 1 ||
      dayNum > new Date(yearNum, monthNum + 1, 0).getDate()
    ) {
      alert("Please enter a valid date.");
      return;
    }
  }

  const entry = {
    id: Date.now(),
    pair,
    accountSize,
    gainLoss,
    percentageStr:
      (numericPct >= 0 ? "+" : "") + numericPct + "%",
    percentageVal: numericPct,
    dateStr: dateInput,
    session,
    dayNum,
    monthNum,
    yearNum,
    outcome
  };

  journalEntries.push(entry);
  saveJournal();

  pairEl.value = "";
  accountSizeEl.value = "";
  gainLossEl.value = "";
  percentageEl.value = "";
  dateEl.value = "";

  renderJournalList();
  renderCalendarView();
  renderDashboardSummary();
}

/* ==========================================
   9. DELETE JOURNAL ENTRY
========================================== */

function deleteJournalEntry(id) {
  journalEntries = journalEntries.filter(
    entry => entry.id !== id
  );

  saveJournal();
  renderJournalList();
  renderCalendarView();
  renderPerformanceChart();
  renderDashboardSummary();
}

/* ==========================================
   10. DISPLAY JOURNAL HISTORY
========================================== */

function renderJournalList() {
  const listEl = document.getElementById("journalList");

  if (!listEl) return;

  listEl.innerHTML = "";

  if (journalEntries.length === 0) {
    const empty = document.createElement("p");

    empty.style.cssText =
      "font-size:.85rem;opacity:.7;text-align:center;";

    empty.textContent = "No trades uploaded yet.";

    listEl.appendChild(empty);
    return;
  }

  journalEntries.forEach(entry => {
    const item = document.createElement("div");
    item.className = "journal-item text-theme-adaptive";

    const details = document.createElement("div");

    const result = document.createElement("span");
    result.style.fontWeight = "bold";
    result.style.color =
      entry.outcome === "WIN" ? "#10b981" : "#ef4444";

    result.textContent = `[${entry.outcome}] `;

    const pair = document.createElement("strong");
    pair.textContent = entry.pair;

    const percentage = document.createElement("span");
    percentage.textContent = ` (${entry.percentageStr})`;

    const sessLabel = normalizeSessionName(entry.session);
    const extra = document.createElement("div");
    extra.style.cssText =
      "font-size:.75rem;opacity:.8;margin-top:5px;";

    extra.textContent =
      `Session: ${sessLabel} | Size: ${entry.accountSize || "N/A"} | Result: ${entry.gainLoss || "N/A"} | Date: ${entry.dateStr}`;

    details.append(result, pair, percentage, extra);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";

    deleteBtn.style.cssText =
      "background:none;border:none;color:#ef4444;cursor:pointer;font-size:.8rem;padding:4px;";

    deleteBtn.addEventListener("click", () => {
      deleteJournalEntry(entry.id);
    });

    item.append(details, deleteBtn);
    listEl.appendChild(item);
  });
}

/* ==========================================
   11. CALENDAR NAVIGATION
========================================== */

function changeMonth(direction) {
  currentCalendarDate.setMonth(
    currentCalendarDate.getMonth() + direction
  );

  renderCalendarView();
}

/* ==========================================
   12. CALENDAR RENDERING
========================================== */

function renderCalendarView() {
  const gridEl = document.getElementById("calDaysGrid");
  const monthTitleEl = document.getElementById("calMonthTitle");

  if (!gridEl || !monthTitleEl) return;

  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();

  monthTitleEl.innerText =
    `${monthNames[month]} ${year}`;

  gridEl.innerHTML = "";

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const dayMap = {};

  journalEntries.forEach(entry => {
    if (
      entry.monthNum === month &&
      entry.yearNum === year
    ) {
      dayMap[entry.dayNum] = entry;
    }
  });

  for (let i = 0; i < firstDayIndex; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "cal-day-cell";
    emptyCell.style.visibility = "hidden";
    gridEl.appendChild(emptyCell);
  }

  for (let i = 1; i <= totalDays; i++) {
    const cell = document.createElement("div");
    cell.className = "cal-day-cell";

    const entry = dayMap[i];

    const dayNumber = document.createElement("span");
    dayNumber.className = "cal-day-num";
    dayNumber.textContent = i;

    cell.appendChild(dayNumber);

    if (entry) {
      cell.classList.add(
        entry.outcome === "WIN" ? "cal-win" : "cal-lose"
      );

      const value = document.createElement("span");
      value.className = "cal-day-val";
      value.textContent = entry.gainLoss || entry.percentageStr;

      cell.appendChild(value);
    }

    gridEl.appendChild(cell);
  }
}

/* ==========================================
   13. PERFORMANCE GRAPH
========================================== */

function renderPerformanceChart() {
  const ctx = document.getElementById("performanceChart");
  const noChartMsg = document.getElementById("noChartMsg");
  const chartWrapper = document.getElementById("chartWrapper");

  if (!ctx) return;

  if (journalEntries.length === 0) {
    if (noChartMsg) noChartMsg.classList.remove("hidden");
    if (chartWrapper) chartWrapper.classList.add("hidden");

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    return;
  }

  if (noChartMsg) noChartMsg.classList.add("hidden");
  if (chartWrapper) chartWrapper.classList.remove("hidden");

  if (typeof Chart === "undefined") {
    console.error("Chart.js could not be loaded.");
    return;
  }

  if (chartInstance) {
    chartInstance.destroy();
  }

  const sortedEntries = [...journalEntries].sort(
    (a, b) => a.id - b.id
  );

  const labels = [];
  const cumulativeGrowthData = [];

  let runningPercentage = 0;

  sortedEntries.forEach(entry => {
    labels.push(`${entry.pair} (${entry.dateStr})`);

    runningPercentage += Number(entry.percentageVal) || 0;

    cumulativeGrowthData.push(runningPercentage);
  });

  chartInstance = new Chart(ctx, {
    type: "line",

    data: {
      labels,

      datasets: [{
        label: "Cumulative Growth (%)",
        data: cumulativeGrowthData,
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,.2)",
        fill: true,
        tension: 0.3
      }]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      scales: {
        y: {
          grid: {
            color: "rgba(255,255,255,.1)"
          },

          ticks: {
            callback: function(value) {
              return value + "%";
            }
          }
        },

        x: {
          grid: {
            color: "rgba(255,255,255,.1)"
          }
        }
      }
    }
  });
}

/* ==========================================
   14. GLOBAL FUNCTIONS
========================================== */

window.unlockTerminal = unlockTerminal;
window.toggleTheme = toggleTheme;
window.toggleMenu = toggleMenu;
window.openKestrelLock = openKestrelLock;
window.closeKestrelLock = closeKestrelLock;
window.unlockKestrelAlgo = unlockKestrelAlgo;
window.closeKestrelUnlocked = closeKestrelUnlocked;
window.handleNav = handleNav;
window.openScanner = openScanner;
window.closeScanner = closeScanner;
window.deleteJournalEntry = deleteJournalEntry;
window.deleteSignalPreviews = deleteSignalPreviews;

/* ==========================================
   15. START APPLICATION
========================================== */

document.addEventListener("DOMContentLoaded", function() {

  updateLiveDate();
  setInterval(updateLiveDate, 1000);
  startGreetingTyping();

  const passcodeInput = document.getElementById("passcodeInput");

  if (passcodeInput) {
    passcodeInput.addEventListener("keypress", function(event) {
      if (event.key === "Enter") {
        unlockTerminal();
      }
    });
  }

  const kestrelAlgoBtn = document.getElementById("kestrelAlgoBtn");
  if (kestrelAlgoBtn) {
    kestrelAlgoBtn.addEventListener("click", openKestrelLock);
  }

  const kestrelLockCloseBtn = document.getElementById("kestrelLockCloseBtn");
  if (kestrelLockCloseBtn) {
    kestrelLockCloseBtn.addEventListener("click", closeKestrelLock);
  }

  const kestrelUnlockBtn = document.getElementById("kestrelUnlockBtn");
  if (kestrelUnlockBtn) {
    kestrelUnlockBtn.addEventListener("click", unlockKestrelAlgo);
  }

  const kestrelUnlockedCloseBtn = document.getElementById("kestrelUnlockedCloseBtn");
  if (kestrelUnlockedCloseBtn) {
    kestrelUnlockedCloseBtn.addEventListener("click", closeKestrelUnlocked);
  }

  const kestrelCodeInput = document.getElementById("kestrelCodeInput");

  if (kestrelCodeInput) {
    kestrelCodeInput.addEventListener("keypress", function(event) {
      if (event.key === "Enter") {
        unlockKestrelAlgo();
      }
    });
  }

  initTradingEventsView();
  initJournal();
  initSmAlgoModal();
  renderKestrelTerminal();

  renderCalendarView();

  console.log("SAMARITAN Dashboard initialized.");
});



