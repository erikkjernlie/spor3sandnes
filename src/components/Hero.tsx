import { useLanguage } from "@/language";
import { BookOpen, CalendarDays, Mail } from "lucide-react";
import { steak } from "@/data/menu";
import { bookingUrl, groupMailto, hours } from "@/data/place";
import { useNotices } from "./Notices";
import { HeroScores, SteakReview } from "./Testimonials";

export default function Hero() {
  const { t, english, url } = useLanguage();
  const { notices } = useNotices();
  const [, , wed, thu, fri, sat, sun] = hours;
  const regularHours =
    wed.kitchen &&
    wed.kitchen === thu.kitchen &&
    fri.kitchen &&
    fri.kitchen === sat.kitchen &&
    fri.kitchen === sun.kitchen;
  const shortTime = (time: string) =>
    time.replace(/:00$/, "").replace(":", ".");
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
          {regularHours && (
            <a className="dinner-hours" href="#apningstider">
              {notices.exceptions.length
                ? t(
                    "Se kjøkkentider og avvik",
                    "Check kitchen hours and exceptions",
                  )
                : t(
                    `Middag ons–tor fra kl. ${shortTime(wed.kitchen)} · fre–søn fra kl. ${shortTime(fri.kitchen)}`,
                    `Dinner Wed–Thu from ${wed.kitchen} · Fri–Sun from ${fri.kitchen}`,
                  )}
            </a>
          )}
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
