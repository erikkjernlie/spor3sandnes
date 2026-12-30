import { useLanguage } from "@/language";
import { BookOpen, CalendarDays, Mail } from "lucide-react";
import { steak } from "@/data/menu";
import { bookingUrl, groupMailto } from "@/data/place";
import { HeroScores, SteakReview } from "./Testimonials";

export default function Hero() {
  const { t, english, url } = useLanguage();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-photo">
        <picture>
          <source
            media="(max-width: 680px)"
            srcSet="/images/hero-mobile.webp"
          />
          <img
            {...{ fetchpriority: "high" }}
            src="/images/hero.webp"
            alt={t(
              "Grillet indrefilet med peppersaus og fries",
              "Grilled beef fillet with pepper sauce and fries",
            )}
          />
        </picture>
      </div>
      <div className="wrap hero-inner">
        <div className="hero-content">
          <p className="kicker">
            {t("Gastropub i Sandnes", "Gastropub in Sandnes")}
          </p>
          <h1 id="hero-title">
            {t("Biffen som", "A steak to")}
            <br />
            {t("setter spor.", "remember.")}
          </h1>
          <p className="lead">
            {t(
              `Marinert indrefilet fra ${steak.price} kr.`,
              `Marinated fillet steak from ${steak.price} kr.`,
            )}
            <br />{" "}
            {t(
              "Rett ved Sandnes sentrum stasjon.",
              "Opposite Sandnes sentrum station.",
            )}
          </p>
          <div className="actions">
            <a className="action" href={bookingUrl}>
              <CalendarDays size={18} aria-hidden="true" />
              {t("Bestill bord", "Book a table")}
            </a>
            <a className="action ghost" href={url("/meny")}>
              <BookOpen size={19} aria-hidden="true" />
              {t("Se menyen", "View menu")}
            </a>
          </div>
          <a className="hero-group" href={groupMailto(english)} data-inquiry="">
            <Mail size={17} aria-hidden="true" />
            {t("7 eller flere?", "Party of 7 or more?")}{" "}
            <span>{t("Send oss en e-post", "Email us")}</span>
          </a>
          <HeroScores />
        </div>
        <SteakReview />
      </div>
    </section>
  );
}
