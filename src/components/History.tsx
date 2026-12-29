import { useLanguage } from "@/language";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";

export function PhotoAlbum() {
  const { t } = useLanguage();
  const photos = [
    [
      "stue",
      t("Vindusbordene mot stasjonen", "Window tables facing the station"),
    ],
    [
      "biff-mork",
      t("Indrefilet med peppersaus", "Beef fillet with pepper sauce"),
    ],
    ["interior", t("Langs benkene i Kirkegata", "Bench seating on Kirkegata")],
    ["nachos", t("Nachos med jalapeños", "Nachos with jalapeños")],
    ["vindu", t("Utsikten fra hjørnebordet", "The view from the corner table")],
    ["burger", t("Cheeseburger med fries", "Cheeseburger and fries")],
  ];
  const modal = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const move = (by: number) =>
    setIndex((i) => (i + by + photos.length) % photos.length);
  return (
    <section className="wrap album">
      <h2>{t("Rundt bordene på Spor 3", "Around the tables at Spor 3")}</h2>
      <div className="album-grid">
        {photos.map(([photo, caption], i) => (
          <button
            key={photo}
            type="button"
            aria-label={
              t("Vis større bilde av ", "Enlarge photo of ") +
              caption.toLowerCase()
            }
            onClick={() => {
              setIndex(i);
              modal.current?.showModal();
            }}
          >
            <img
              loading="lazy"
              src={"/images/" + photo + ".webp"}
              alt={caption}
            />
            <Expand size={19} aria-hidden="true" />
          </button>
        ))}
      </div>
      <dialog
        ref={modal}
        aria-label={t("Bildegalleri", "Photo gallery")}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        onClick={(e) => {
          if (e.target === modal.current) modal.current?.close();
        }}
      >
        <div>
          <button
            type="button"
            aria-label={t("Lukk bildegalleri", "Close gallery")}
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
          <img
            loading="lazy"
            src={"/images/" + photos[index][0] + ".webp"}
            alt={photos[index][1]}
          />
          <div className="album-controls">
            <button
              type="button"
              aria-label={t("Forrige bilde", "Previous photo")}
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <span aria-live="polite">
              {photos[index][1]} · {index + 1} / {photos.length}
            </span>
            <button
              type="button"
              aria-label={t("Neste bilde", "Next photo")}
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}

export default function History() {
  const { t, url } = useLanguage();
  return (
    <>
      <section className="wrap history">
        <div className="history-lead">
          <h2>{t("Fra Atlantis til Spor 3", "From Atlantis to Spor 3")}</h2>
          <p>
            {t(
              "Jakob Sanne var 23 år da han startet Atlantis. Siden har han drevet over 25 utesteder i Sandnes. Da familien overtok lokalene i Folkets Hus, fulgte flere av stamgjestene med til Kirkegata.",
              "Jakob Sanne was 23 when he opened Atlantis. Since then he has run over 25 venues in Sandnes. When the family took over the premises in Folkets Hus, many of his regulars followed him to Kirkegata.",
            )}
          </p>
        </div>
        <div className="story-grid">
          <div>
            <h3>{t("På kjøkkenet", "In the kitchen")}</h3>
            <p>
              {t(
                "Kjøkkensjef Martin Brun Øvrebø fikk tidlig en utfordring. Bare tre måneder etter åpningen skulle Spor 3 servere tre retter under Værtskapsugå. Han valgte hvitløksreker, marinert indrefilet og sjokolademousse.",
                "Head chef Martin Brun Øvrebø faced an early challenge. Just three months after opening, Spor 3 was to serve three courses during the local food festival Værtskapsugå. He chose garlic prawns, marinated beef fillet and chocolate mousse.",
              )}
            </p>
            <p>
              {t(
                "Jakob hadde brukt over 30 år på marinaden. Martin fikk oppskriften med én beskjed. Den skulle bli på kjøkkenet.",
                "Jakob had spent over 30 years perfecting the marinade. He gave Martin the recipe on one condition. It had to stay in the kitchen.",
              )}
            </p>
            <a href={url("/biff")} className="line-link">
              {t("Husets indrefilet", "Our signature steak")} <ArrowRight />
            </a>
          </div>
          <div>
            <h3>{t("Under Tiffany-lampene", "Under the Tiffany lamps")}</h3>
            <p>
              {t(
                "Tiffany Firefly-lampene lyser opp bordene langs vinduene. Lyset faller på bordplaten, og de høye, røde benkene gir litt ro til praten selv når det er fullt rundt deg.",
                "Tiffany Firefly lamps light the tables by the windows. The high red benches give you a quiet spot to talk even when the pub is full.",
              )}
            </p>
            <p>
              {t(
                "En kveld i mars 2026 fylte vi bordene med spillere, supportere og samarbeidspartnere fra Sandnes Ulf. De smakte på tre burgere. Den med jalapeños og chilimayo ble Ulf-burgeren.",
                "One evening in March 2026 we filled the tables with Sandnes Ulf players, supporters and partners. They tried three burgers. The one with jalapeños and chilli mayo became the Ulf burger.",
              )}
            </p>
            <a href={url("/burger")} className="line-link">
              {t("Se burgerne", "Explore our burgers")} <ArrowRight />
            </a>
          </div>
        </div>
      </section>
      <PhotoAlbum />
    </>
  );
}
