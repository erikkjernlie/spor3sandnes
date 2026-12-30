import { bookingUrl, email, phone, siteUrl } from "./data/place";
import { resolvePage } from "./language";

const measurementId = "G-LHJ8CCZ0R9";
const key = "spor3:statistics:v1";
const lifetime = 180 * 86400;
// Keep existing analytics-only consents limited to their original scope.
export type Choice = "allow" | "measure" | "deny";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean;
  }
}

export function readChoice(): Choice | null {
  try {
    const { choice, expires } = JSON.parse(localStorage.getItem(key) || "{}");
    if (
      (choice === "allow" || choice === "measure" || choice === "deny") &&
      Number.isFinite(expires) &&
      expires > Date.now()
    )
      return choice;
  } catch {
    // An unavailable store or corrupt choice never counts as consent.
  }
  return null;
}

export function saveChoice(choice: Choice) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ choice, expires: Date.now() + lifetime * 1000 }),
    );
  } catch {
    // Keep the site usable without tracking if the browser blocks storage.
    try {
      localStorage.removeItem(key);
    } catch {
      /* Storage disabled */
    }
  }
  const saved = readChoice() === choice ? choice : null;
  applyChoice(saved);
  return saved;
}

const denied = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

let started: Choice | null = null;

// Only pass Google click identifiers, never the full query string.
function landingUrl(path: string, measure: boolean) {
  const landing = new URL(path, siteUrl);
  if (measure) {
    const params = new URL(location.search || "", siteUrl).searchParams;
    for (const key of ["gclid", "gbraid", "wbraid"]) {
      const id = params.get(key);
      if (id && /^[A-Za-z0-9_.~-]{1,512}$/.test(id))
        landing.searchParams.set(key, id);
    }
  }
  return landing.href;
}

function trackLink(event: MouseEvent) {
  const link =
    event.target instanceof Element ? event.target.closest("a") : null;
  if (
    !link ||
    !started ||
    readChoice() !== started ||
    link.closest(".privacy-panel")
  )
    return;
  const href = link.getAttribute("href");
  let name: string;
  // The Google cross-domain linker can append _gl before our click handler.
  if (href?.split(/[?#]/, 1)[0] === bookingUrl) name = "booking_click";
  else if (href === "tel:" + phone) name = "phone_click";
  else if (link.hasAttribute("data-directions")) name = "directions_click";
  else if (href === "/meny.pdf") name = "menu_pdf_click";
  else if (href?.split("?")[0] === "mailto:" + email)
    name = link.hasAttribute("data-inquiry")
      ? "group_inquiry_click"
      : "email_click";
  else return;
  // Send only an allowlisted event name, never the mailto body, link text or phone.
  window.gtag("event", name, { send_to: measurementId });
}

function clearCookies() {
  const adCookies = document.cookie
    .split(";")
    .map((c) => c.trim().split("=")[0])
    .filter((name) => /^_gcl_[a-zA-Z0-9_]+$/.test(name));
  for (const name of ["_ga", "_ga_" + measurementId.slice(2), ...adCookies]) {
    for (const domain of [
      "",
      "; Domain=spor3sandnes.no",
      "; Domain=www.spor3sandnes.no",
    ]) {
      document.cookie = name + "=; Max-Age=0; Path=/" + domain;
    }
  }
}

function applyChoice(choice: Choice | null) {
  const { page, english, url } = resolvePage(location.pathname);
  if (!import.meta.env.PROD || location.origin !== siteUrl || !page) return;
  if (started && started !== choice) {
    started = null;
    window["ga-disable-" + measurementId] = true;
    window.gtag("consent", "update", denied);
    document.removeEventListener("click", trackLink, true);
    clearCookies();
    // Discard the old tag, including its automatic listeners and configuration.
    location.reload();
    return;
  }
  if (!choice || choice === "deny") {
    if (/_ga|_gcl_/.test(document.cookie)) clearCookies();
    return;
  }
  if (started) return;
  started = choice;
  const measure = choice === "measure";
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag("consent", "default", denied);
  window.gtag("consent", "update", {
    ...denied,
    analytics_storage: "granted",
    ad_storage: measure ? "granted" : "denied",
    ad_user_data: measure ? "granted" : "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: lifetime,
    cookie_update: false,
    page_location: landingUrl(url(page), measure),
    page_referrer: document.referrer ? new URL(document.referrer).origin : "",
    site_language: english ? "en" : "nb",
  });
  if (page === "/meny")
    window.gtag("event", "view_menu", { send_to: measurementId });
  document.addEventListener("click", trackLink, true);
  const script = document.createElement("script");
  script.async = true;
  script.referrerPolicy = "origin";
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
  document.head.appendChild(script);
}

// Public routes are separate HTML documents. BFCache restores and other tabs
// must also honor a changed choice, without sending a second page view.
export function watchConsent(update: (choice: Choice | null) => void) {
  const sync = () => {
    const choice = readChoice();
    applyChoice(choice);
    update(choice);
  };
  const changed = (event: StorageEvent) => {
    if (event.key === key || event.key === null) sync();
  };
  sync();
  window.addEventListener("storage", changed);
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    window.removeEventListener("storage", changed);
    window.removeEventListener("pageshow", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}
