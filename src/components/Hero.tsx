import { useLanguage } from "@/language";
import { useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { HeroScores } from "./Testimonials";
import { Booking } from "./Navigation";

export default function Hero() {
  const { t, url } = useLanguage();
  const slides = [
    {
      photo: "hero",
      name: t("Marinert indrefilet", "Marinated beef fillet"),
      url: url("/biff"),
      alt: t(
        "Grillet indrefilet med peppersaus og fries",
        "Grilled beef fillet with pepper sauce and fries",
      ),
    },
    {
      photo: "burger",
      name: t("Burger med fries", "Burger and fries"),
      url: url("/burger"),
      alt: t(
        "Cheeseburger med salat og tomat i briochebrød",
        "Cheeseburger with lettuce and tomato in a brioche bun",
      ),
    },
    {
      photo: "stue",
      name: t("Ved vinduet", "A window seat"),
      url: url("/om-spor-3"),
      alt: t(
        "De røde benkene ved vinduet ut mot stasjonen",
        "Red benches by the window facing the station",
      ),
    },
  ];
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  function move(by: number) {
    setIndex((i) => (i + by + slides.length) % slides.length);
  }
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-photo">
        <picture key={slide.photo}>
          {slide.photo === "hero" && (
            <source
              media="(max-width: 680px)"
              srcSet="/images/hero-mobile.webp"
            />
          )}
          <img
            {...{ fetchpriority: "high" }}
            className={slide.photo}
            src={"/images/" + slide.photo + ".webp"}
            alt={slide.alt}
          />
        </picture>
      </div>
      <div className="wrap hero-inner">
        <div className="hero-content">
          <p className="kicker">
            {t("Restaurant i Sandnes", "Restaurant in Sandnes")}
          </p>
          <h1 id="hero-title">
            {t("Mat som", "A meal to")}
            <br />
            {t("setter spor.", "remember.")}
          </h1>
          <p className="lead">
            {t(
              "Saftig biff og burgere på Spor 3 Gastropub,",
              "Steaks and burgers at Spor 3 Gastropub,",
            )}
            <br className="wide" />{" "}
            {t(
              "rett over gata fra Sandnes sentrum stasjon.",
              "just across from Sandnes sentrum station.",
            )}
          </p>
          <div className="actions">
            <Booking />
            <a className="action ghost" href={url("/meny")}>
              <BookOpen size={19} aria-hidden="true" />
              {t("Se menyen", "View menu")}
            </a>
          </div>
          <HeroScores />
        </div>
        <div
          className="gallery"
          role="group"
          aria-label={t("Bilder fra Spor 3", "Photos of Spor 3")}
        >
          <span aria-live="polite" aria-atomic="true">
            <a href={slide.url}>{slide.name}</a>
          </span>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label={t("Forrige bilde", "Previous photo")}
          >
            <ArrowLeft />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label={t("Neste bilde", "Next photo")}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
