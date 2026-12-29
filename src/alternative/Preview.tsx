import { useEffect, useState, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import App, { House } from "@/App";
import { PhotoAlbum } from "@/components/History";
import { Booking } from "@/components/Navigation";
import { VisitBar } from "@/components/OpeningHours";
import Testimonials, { Press, HeroScores } from "@/components/Testimonials";
import Signature from "@/components/Signature";
import filet from "./filet.webp";
import train from "./train.webp";
import "./design.css";

const slides = [
  {
    image: filet,
    href: "/biff",
    label: "Marinert indrefilet",
    alt: "Grillet indrefilet med fries, grønnsaker og peppersaus",
  },
  {
    image: "/images/stue.webp",
    href: "/om-spor-3",
    label: "Ved vindusbordet",
    alt: "Rød skinnbenk ved vinduet mot stasjonen",
  },
  {
    image: "/images/burger.webp",
    href: "/burger",
    label: "Burger med fries",
    alt: "Burger med ost og salat i briochebrød",
  },
  {
    image: "/images/interior.webp",
    href: "/om-spor-3",
    label: "Inne på Spor 3",
    alt: "Bord langs vinduene i Kirkegata",
  },
];

function StationHero() {
  const [current, setCurrent] = useState(0);
  const start = useRef<number | null>(null);
  const move = (step: number) =>
    setCurrent((i) => (i + step + slides.length) % slides.length);
  const slide = slides[current];
  return (
    <section className="station" aria-labelledby="station-title">
      <div className="welcome">
        <img
          className="locomotive"
          src={train}
          alt=""
          width="850"
          height="229"
        />
        <h1 id="station-title">
          Mat som
          <br />
          <em>setter spor.</em>
        </h1>
        <p>
          En lun gastropub ved Sandnes sentrum stasjon.
          <br /> Saftig biff, gode burgere og plass til å bli sittende.
        </p>
        <div className="actions">
          <Booking />
          <a href="/meny" className="action ghost">
            <BookOpen size={19} />
            Se menyen
          </a>
        </div>
        <HeroScores />
      </div>
      <div
        className="plate"
        role="group"
        aria-label="Mat og lokale"
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (start.current === null) return;
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 55) move(dx > 0 ? -1 : 1);
          start.current = null;
        }}
      >
        <img src={slide.image} alt={slide.alt} key={slide.image} />
        <div className="plate-caption">
          <a href={slide.href} aria-live="polite" aria-atomic="true">
            {slide.label}
            <ArrowUpRight size={18} />
          </a>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Forrige bilde"
          >
            <ArrowLeft />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Neste bilde"
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <StationHero />
      <VisitBar />
      <Signature />
      <House />
      <Testimonials />
      <Press />
      <PhotoAlbum />
    </>
  );
}

export function Preview() {
  useEffect(() => {
    document.title = "Spor 3 · Design B";
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
  }, []);
  return <App home={<Home />} />;
}
