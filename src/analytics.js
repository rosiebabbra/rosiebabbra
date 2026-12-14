import mixpanel from "mixpanel-browser";

// Google Analytics and Mixpanel load only after a visitor accepts the cookie
// banner. Until then, and after a "Decline", nothing is loaded or sent.

// Every visit and event goes to each of these Google Analytics properties
const GA_IDS = [
  "G-2P75V2EGVH", // current
  "G-MG92GCVB2B", // original, from 2021
];
const MIXPANEL_TOKEN = "bbe1af23080702a6608557c8da4659e2";

const CONSENT_KEY = "cookie-consent";
const CONSENT_MAX_AGE_MS = 182 * 24 * 60 * 60 * 1000; // ask again after 6 months

let started = false;

// "accepted", "declined", or null when the visitor still has to be asked
export const getConsent = () => {
  try {
    const { choice, savedAt } = JSON.parse(localStorage.getItem(CONSENT_KEY));
    return Date.now() - savedAt < CONSENT_MAX_AGE_MS ? choice : null;
  } catch (e) {
    return null;
  }
};

const startAnalytics = () => {
  if (started) return;
  started = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  GA_IDS.forEach((id) => window.gtag("config", id));
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_IDS[0]}`;
  document.head.appendChild(script);

  try {
    mixpanel.init(MIXPANEL_TOKEN, {
      track_pageview: true,
      persistence: "localStorage",
      // Session replay: the percentage of visits to record
      record_sessions_percent: 100,
      // Replays hide all photos and text by default. Everything on this site is
      // public and there are no forms, so show them. If a form is ever added,
      // what people type stays hidden.
      record_block_selector: "",
      record_mask_text_selector: "",
    });
  } catch (e) {}
};

// Removes what the two tools stored, including from before the banner existed
const clearAnalyticsData = () => {
  try {
    const host = window.location.hostname;
    const domains = ["", `; domain=${host}`, `; domain=.${host.replace(/^www\./, "")}`];
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      if (!/^(_ga|_gid|_gat|mp_)/.test(name)) return;
      domains.forEach((domain) => {
        document.cookie = `${name}=; max-age=0; path=/${domain}`;
      });
    });
    Object.keys(localStorage)
      .filter((key) => /^(__)?mp/.test(key))
      .forEach((key) => localStorage.removeItem(key));
  } catch (e) {}
};

// Runs once when the page loads
export const initAnalytics = () => {
  if (getConsent() === "accepted") startAnalytics();
  else clearAnalyticsData();
};

export const saveConsent = (choice) => {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, savedAt: Date.now() }));
  } catch (e) {}

  if (choice === "accepted") {
    startAnalytics();
  } else if (started) {
    // Both tools are already running, and a reload is the sure way to stop them.
    // initAnalytics then clears what they stored.
    window.location.reload();
  }
};

// Sends one event to both tools. Returns false if the visitor hasn't accepted.
// Tracking must never break the site, so any failure is ignored.
export const trackEvent = (name, details = {}) => {
  if (!started) return false;
  try {
    window.gtag("event", name, details);
  } catch (e) {}
  try {
    mixpanel.track(name, details);
  } catch (e) {}
  return true;
};
