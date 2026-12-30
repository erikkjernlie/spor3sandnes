import Consent from "./Consent";
import { Brand, Booking, LanguageSwitch, visits } from "./Navigation";
import { useLanguage } from "@/language";

export default function Footer() {
  const { t, url } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Brand />
        <nav aria-label={t("Bunnmeny", "Footer")}>
          <a href={url("/meny")}>{t("Meny", "Menu")}</a>
          {visits.map(([path, nb, en]) => (
            <a key={path} href={url(path)}>
              {t(nb, en)}
            </a>
          ))}
          <a href={url("/apningstider-og-kontakt")}>
            {t("Åpningstider og kontakt", "Hours and contact")}
          </a>
          <a href={url("/om-spor-3")}>{t("Om Spor 3", "About us")}</a>
          <a href={url("/anmeldelser")}>{t("Anmeldelser", "Reviews")}</a>
          <a href="https://www.facebook.com/SPOR3Sandnes/">Facebook</a>
          <LanguageSwitch />
          <Consent />
        </nav>
        <Booking />
      </div>
    </footer>
  );
}
