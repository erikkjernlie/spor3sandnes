import { useLocation } from "react-router-dom";

// A single route map drives navigation, the language switch and static HTML.
export const englishPaths = {
  "/": "/english",
  "/meny": "/en/menu",
  "/biff": "/en/steak",
  "/burger": "/en/burgers",
  "/sondagsmiddag": "/en/sunday-dinner",
  "/om-spor-3": "/en/about",
  "/anmeldelser": "/en/reviews",
  "/apningstider-og-kontakt": "/en/opening-hours-and-contact",
  "/grupper-og-selskap": "/en/groups",
  "/uteservering": "/en/outdoor-dining",
  "/arrangementer": "/en/events",
  "/julebord": "/en/christmas-dinner",
  "/17-mai": "/en/17-may",
} as const;

export type PagePath = keyof typeof englishPaths;
export const pagePaths = Object.keys(englishPaths) as PagePath[];

export function resolvePage(pathname: string) {
  const path = pathname.replace(/\/$/, "") || "/";
  const translated = pagePaths.find((key) => englishPaths[key] === path);
  const english = !!translated;
  const page = translated ?? pagePaths.find((key) => key === path);
  const url = (key: PagePath) => (english ? englishPaths[key] : key);
  const t = (nb: string, en: string) => (english ? en : nb);
  return { page, english, url, t };
}

export function useLanguage() {
  return resolvePage(useLocation().pathname);
}

// The links above each page title and the corresponding breadcrumb markup share this hierarchy.
export function trailFor({ page, url, t }: ReturnType<typeof resolvePage>) {
  const names: Record<PagePath, string> = {
    "/": "Spor 3 Sandnes",
    "/meny": t("Meny", "Menu"),
    "/biff": t("Biff", "Steak"),
    "/burger": t("Burger", "Burgers"),
    "/sondagsmiddag": t("Søndagsmiddag", "Sunday dinner"),
    "/om-spor-3": t("Om Spor 3", "About Spor 3"),
    "/anmeldelser": t("Anmeldelser", "Reviews"),
    "/apningstider-og-kontakt": t(
      "Åpningstider og kontakt",
      "Hours and contact",
    ),
    "/grupper-og-selskap": t("Grupper", "Groups"),
    "/uteservering": t("Uteservering", "Outdoor dining"),
    "/arrangementer": t("Temakvelder", "Food events"),
    "/julebord": t("Julebord", "Christmas dinner"),
    "/17-mai": t("17. mai", "17 May"),
  };
  const path: PagePath[] = ["/"];
  if (page === "/biff" || page === "/burger") path.push("/meny");
  if (page === "/julebord") path.push("/grupper-og-selskap");
  if (page && page !== "/") path.push(page);
  return path.map((key) => ({ name: names[key], href: url(key) }));
}
