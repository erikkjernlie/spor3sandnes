import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  CalendarDays,
  Menu,
  X,
  MapPin,
  Phone,
} from "lucide-react";
import { englishPaths, useLanguage, type PagePath } from "@/language";
import { bookingUrl, mapUrl, phone } from "@/data/place";

export const visits: [PagePath, string, string][] = [
  ["/grupper-og-selskap", "Grupper og selskap", "Groups and celebrations"],
  ["/sondagsmiddag", "Søndagsmiddag", "Sunday dinner"],
  ["/uteservering", "Uteservering", "Outdoor dining"],
  ["/arrangementer", "Temakvelder", "Food events"],
  ["/julebord", "Julebord", "Christmas dinner"],
  ["/17-mai", "17. mai", "17 May"],
];

export function LanguageSwitch() {
  const { page, english } = useLanguage();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  if (!page) return null;
  const target = english ? page : englishPaths[page];
  return (
    <a
      className="language"
      href={target + hash}
      hrefLang={english ? "nb" : "en"}
      aria-label={english ? "Bytt til norsk" : "Switch to English"}
      lang={english ? "nb" : "en"}
    >
      <span className={!english ? "active" : ""}>NO</span>
      <span aria-hidden="true">/</span>
      <span className={english ? "active" : ""}>EN</span>
    </a>
  );
}

export function Brand() {
  const { url, english } = useLanguage();
  return (
    <a
      className="brand"
      href={url("/")}
      aria-label={
        english ? "Spor 3 Sandnes – home" : "Spor 3 Sandnes – forsiden"
      }
    >
      <img src="/images/brand.webp" alt="Spor 3" width="256" height="254" />
    </a>
  );
}

export function Booking({ outline = false }: { outline?: boolean }) {
  const { english } = useLanguage();
  return (
    <a className={outline ? "action ghost" : "action"} href={bookingUrl}>
      <CalendarDays size={18} aria-hidden="true" />
      {english ? "Book a table" : "Bestill bord"}
    </a>
  );
}

function MobileLinks({ english }: { english: boolean }) {
  return (
    <div className="quick-visit">
      <Booking />
      <a href={mapUrl}>
        <MapPin size={18} />
        Kirkegata 1, Sandnes
      </a>
      <a href={"tel:" + phone}>
        <Phone size={18} />
        {english && "+47 "}51 53 69 00
      </a>
    </div>
  );
}

export default function Navigation() {
  const [expanded, setExpanded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const { page, url, english, t } = useLanguage();
  const dropdown = useRef<HTMLDetailsElement>(null);
  function closeMenu() {
    setExpanded(false);
    if (dropdown.current) dropdown.current.open = false;
  }
  const link = (path: PagePath, nb: string, en: string) => (
    <a
      href={url(path)}
      key={path}
      aria-current={page === path ? "page" : undefined}
      onClick={closeMenu}
    >
      {t(nb, en)}
    </a>
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 42);
    const closeOutside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) closeMenu();
      else if (
        dropdown.current &&
        !dropdown.current.contains(event.target as Node)
      )
        dropdown.current.open = false;
    };
    onScroll();
    document.addEventListener("pointerdown", closeOutside);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, []);
  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (dropdown.current?.open) {
        dropdown.current.open = false;
        dropdown.current.querySelector("summary")?.focus();
      } else if (expanded) {
        setExpanded(false);
        button.current?.focus();
      }
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [expanded]);
  return (
    <header
      ref={header}
      className={
        "mast" + (expanded ? " expanded" : "") + (scrolled ? " compact" : "")
      }
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          closeMenu();
      }}
    >
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        style={{ position: "absolute" }}
      >
        <filter id="gold-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 .98  0 0 0 0 .79  0 0 0 0 .50  1.5 1 0 0 -.07" />
        </filter>
      </svg>
      <a className="skip" href="#innhold">
        {english ? "Skip to content" : "Hopp til innholdet"}
      </a>
      <div className="wrap mast-inner">
        <Brand />
        <button
          className="toggle"
          ref={button}
          type="button"
          aria-label={
            english
              ? expanded
                ? "Close menu"
                : "Open menu"
              : expanded
                ? "Lukk navigasjon"
                : "Åpne navigasjon"
          }
          aria-controls="navigation"
          aria-expanded={expanded}
          onClick={() => (expanded ? closeMenu() : setExpanded(true))}
        >
          {expanded ? <X /> : <Menu />}
        </button>
        <nav
          id="navigation"
          aria-label={english ? "Main navigation" : "Hovedmeny"}
        >
          {link("/meny", "Meny", "Menu")}
          <details
            className="visit-dropdown"
            ref={dropdown}
            onBlur={(e) => {
              if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
                e.currentTarget.open = false;
            }}
          >
            <summary>
              {t("Besøk oss", "Visit us")}{" "}
              <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <div>{visits.map(([path, nb, en]) => link(path, nb, en))}</div>
          </details>
          {link("/om-spor-3", "Om Spor 3", "About us")}
          {link("/anmeldelser", "Anmeldelser", "Reviews")}
          {link(
            "/apningstider-og-kontakt",
            "Åpningstider og kontakt",
            "Hours and contact",
          )}
          <MobileLinks english={english} />
        </nav>
        <LanguageSwitch />
        <Booking outline />
      </div>
    </header>
  );
}
