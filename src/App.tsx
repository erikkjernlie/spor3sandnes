import { NoticesProvider, SiteBanner, useNotices } from "@/components/Notices";
import Questions from "@/components/Questions";
import { questionsFor } from "@/data/questions";
import { useLanguage } from "@/language";
import { useEffect } from "react";
import "./index.css";
import "./site.css";
import { Route, Routes } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navigation, { Booking } from "@/components/Navigation";
import Signature from "@/components/Signature";
import History, { PhotoAlbum } from "@/components/History";
import Testimonials, { Press, RatingSummary } from "@/components/Testimonials";
import Hero from "@/components/Hero";
import OpeningHours, {
  KitchenLabel,
  VisitBar,
} from "@/components/OpeningHours";
import Footer from "@/components/Footer";
import FoodMenu from "@/components/FoodMenu";
import JsonLd from "@/components/JsonLd";
import Admin from "@/pages/Admin";
import BookingRedirect from "@/pages/BookingRedirect";
import { storyDishes, steak, bbqBurger, ulfBurger } from "@/data/menu";

import "./experience.css";
import Intro from "@/components/Intro";
import { Groups, Terrace, Events, Christmas, May } from "@/pages/Visit";
import SundayDinner from "@/pages/SundayDinner";

export function House({ full = false }: { full?: boolean }) {
  const { t, url } = useLanguage();
  return (
    <section className="house">
      <div className="wrap pair">
        <img
          src="/images/vindu.webp"
          srcSet="/images/vindu-480.webp 480w, /images/vindu.webp 1024w"
          sizes="100vw"
          width="1024"
          height="683"
          loading="lazy"
          alt={t(
            "Røde skinnbenker og utsikt mot stasjonen fra Spor 3",
            "Red leather benches overlooking Sandnes sentrum station",
          )}
        />
        <div>
          <p className="kicker">
            {t("Kirkegata 1 · Siden 2020", "Kirkegata 1 · Since 2020")}
          </p>
          <h2>
            {t("Rett over gata", "Just across")}
            <br />
            {t("fra perrongen", "from the station")}
          </h2>
          <p>
            {t(
              "Fra vindusbordene i restauranten kan du følge togene som kommer og går. På varme dager trekker vi ut på",
              "From our window tables you can watch trains come and go. On warm days we head outside to",
            )}{" "}
            <a href={url("/uteservering")}>
              {t("uteserveringen i Kirkegata", "our terrace on Kirkegata")}
            </a>
            .
          </p>
          {full ? (
            <p>
              {t(
                "Den 4. juni 2020 åpnet Jakob Sanne og sønnene Arne og Erik dørene til gastropuben Spor 3. Med seg hadde de oppskrifter og mange år i utelivet i Sandnes. Tanken var enkel. Her skulle du kunne komme innom for en liten matbit og bli sittende hele kvelden.",
                "Jakob Sanne and his sons Arne and Erik opened Spor 3 on 4 June 2020. They brought family recipes and years of experience in Sandnes nightlife. They wanted a place where you could pop in for a bite and end up staying all evening.",
              )}
            </p>
          ) : (
            <div className="house-links">
              <a className="line-link" href={url("/om-spor-3")}>
                {t("Mer om Spor 3", "About Spor 3")} <ArrowRight />
              </a>
              <a className="line-link" href={url("/arrangementer")}>
                {t("Temakvelder", "Food events")} <ArrowRight />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FoodStory({ burger = false }: { burger?: boolean }) {
  const { english, t, url } = useLanguage();
  const items = storyDishes(burger, english);
  return (
    <>
      <Intro
        photo={burger ? "burger" : "biff-mork"}
        title={
          burger
            ? t("Burger i Sandnes", "Burgers in Sandnes")
            : t("Biff i Sandnes", "Steak in Sandnes")
        }
      >
        <p>
          {burger
            ? t(
                `Rett over gata fra Sandnes sentrum stasjon serverer vi Ulf-burger med jalapeños til ${ulfBurger.price} kr og BBQ Cheeseburger spesial til ${bbqBurger.price} kr.`,
                `Just across from Sandnes sentrum station, we serve the Ulf burger with jalapeños for ${ulfBurger.price} kr and the BBQ Cheeseburger Special for ${bbqBurger.price} kr.`,
              )
            : t(
                `På Spor 3 ved Sandnes sentrum stasjon får du marinert indrefilet av okse med fries og valgfri saus. Velg 100 g til ${steak.price} kr eller 160 g til ${steak.largePrice} kr.`,
                `At Spor 3 by Sandnes sentrum station, we serve marinated beef fillet with fries and your choice of sauce. Choose 100 g for ${steak.price} kr or 160 g for ${steak.largePrice} kr.`,
              )}
        </p>
        <p>
          <a href="#retter">
            {t("Priser og allergener", "Prices and allergens")}
          </a>{" "}
          ·{" "}
          <a href="#story">
            {burger
              ? t("Smakstesten", "Taste test")
              : t("Jakobs marinade", "Jakob’s marinade")}
          </a>{" "}
          · <a href="#apningstider">{t("Kjøkkentider", "Kitchen hours")}</a>
        </p>
      </Intro>
      <section className="wrap pair story" id="story">
        <div>
          <h2>
            {burger
              ? t(
                  "Da Sandnes Ulf valgte burger",
                  "How Sandnes Ulf picked a burger",
                )
              : t(
                  "Jakobs marinade gjennom 30 år",
                  "Jakob’s marinade, 30 years in the making",
                )}
          </h2>
          {burger ? (
            <p>
              {t(
                "Før seriestart i 2026 inviterte vi spillere, supportere og samarbeidspartnere fra Sandnes Ulf til en smakstest. Tre burgere lå på bordet. Varianten med jalapeños og chilimayo fikk flest stemmer og en fast plass på menyen som Ulf-burger.",
                "Before the 2026 season we invited Sandnes Ulf players, fans and sponsors to try three burgers. The one with jalapeños and chilli mayo won the vote and a permanent spot on the menu as the Ulf burger.",
              )}
            </p>
          ) : (
            <>
              <p>
                {t(
                  "Jakob Sanne har finjustert marinaden i over 30 år. Oppskriften holder han for seg selv og kjøkkenet. Spør du Jakob hvilken saus som passer til biffen, velger han den hjemmelagde peppersausen.",
                  "Jakob Sanne has spent over 30 years refining his marinade. Only Jakob and the kitchen team know the recipe. Ask Jakob what goes best with the steak and he’ll recommend the homemade pepper sauce.",
                )}
              </p>
              <p>
                {t(
                  "Under 100-ugå ga Sandnesposten terningkast seks til den grillede indrefileten vår. Avisen trakk særlig frem det møre kjøttet og peppersausen.",
                  "During the 100-ugå food festival, local newspaper Sandnesposten gave our grilled beef fillet six out of six, praising the tender meat and pepper sauce.",
                )}
              </p>
            </>
          )}
          <a
            className="line-link"
            href={burger ? url("/om-spor-3") : url("/anmeldelser") + "#sekser"}
          >
            {burger
              ? t("Historien om Spor 3", "Our story")
              : t("Les om terningkastet", "Read about the review")}{" "}
            <ArrowRight />
          </a>
        </div>
        <div id="retter">
          {items.map((item) => (
            <div className="item" key={item.name}>
              <h3>{item.name}</h3>
              <strong>
                {"largePrice" in item
                  ? "100 g · " + item.price + " kr / 160 g · " + item.largePrice
                  : item.price}{" "}
                kr
              </strong>
              <p>{item.description}</p>
              <small>
                {t("Allergener ·", "Allergens ·")} {item.allergens?.join(", ")}
              </small>
            </div>
          ))}
          <div className="actions">
            <Booking />
            <a className="line-link" href={url("/meny")}>
              {t("Hele menyen", "Full menu")} <ArrowRight />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function MenuIntro() {
  const { t } = useLanguage();
  const { clock } = useNotices();
  return (
    <Intro photo="biff-mork" title={t("Matmeny", "Food menu")}>
      <p>
        <a href="#apningstider" className="menu-hours">
          {clock && t("Kjøkkenet · ", "Kitchen · ")}
          <KitchenLabel />
        </a>{" "}
        · <a href="#questions">{t("Spørsmål", "FAQs")}</a> ·{" "}
        <a href="/meny.pdf">{t("PDF-meny", "PDF in Norwegian")}</a>
      </p>
    </Intro>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <VisitBar />
      <Signature />
      <House />
      <Press />
      <Testimonials />
      <PhotoAlbum />
    </>
  );
}

interface Layout {
  home?: React.ReactNode;
}

function Site({ home }: Layout) {
  const locale = useLanguage();
  const { english, t, url } = locale;
  const questions = questionsFor(locale);
  const hoursFirst = locale.page === "/apningstider-og-kontakt";
  useEffect(() => {
    document.documentElement.lang = english ? "en" : "nb";
  }, [english]);
  useEffect(() => {
    if (
      !window.matchMedia("(prefers-reduced-motion: no-preference)").matches ||
      !window.IntersectionObserver
    )
      return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("arrive");
          observer.unobserve(entry.target);
        }
    });
    const sections = document.querySelectorAll(
      "main > section:not(.station,.intro,.hero)",
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <JsonLd questions={questions} />
      <SiteBanner />
      <div className="nav-holder">
        <Navigation />
      </div>
      <main id="innhold">
        <Routes>
          <Route
            path={url("/")}
            element={english ? <Home /> : (home ?? <Home />)}
          />
          <Route
            path={url("/meny")}
            element={
              <>
                <MenuIntro />
                <FoodMenu />
              </>
            }
          />
          <Route path={url("/grupper-og-selskap")} element={<Groups />} />
          <Route path={url("/sondagsmiddag")} element={<SundayDinner />} />
          <Route path={url("/uteservering")} element={<Terrace />} />
          <Route path={url("/arrangementer")} element={<Events />} />
          <Route path={url("/julebord")} element={<Christmas />} />
          <Route path={url("/17-mai")} element={<May />} />

          <Route path={url("/biff")} element={<FoodStory />} />
          <Route path={url("/burger")} element={<FoodStory burger />} />
          <Route
            path={url("/om-spor-3")}
            element={
              <>
                <Intro photo="interior" title={t("Om Spor 3", "About Spor 3")}>
                  <p>
                    <a href="#presse">{t("Presseomtaler", "In the press")}</a> ·{" "}
                    <a href="#gjester">
                      {t("Gjestene forteller", "What our guests say")}
                    </a>
                  </p>
                </Intro>
                <RatingSummary />
                <House full />
                <History />
                <Press />
                <Testimonials />
              </>
            }
          />
          <Route
            path={url("/anmeldelser")}
            element={
              <>
                <Intro photo="stue" title={t("Anmeldelser", "Reviews")}>
                  <p>
                    <a href="#gjester">{t("Gjesteomtaler", "Guest reviews")}</a>{" "}
                    ·{" "}
                    <a href="#presse">
                      {t("Spor 3 i pressen", "In the press")}
                    </a>
                  </p>
                </Intro>
                <RatingSummary />
                <Press full />
                <Testimonials full />
              </>
            }
          />
          <Route
            path={url("/apningstider-og-kontakt")}
            element={
              <Intro
                photo="stue"
                title={t("Planlegg besøket", "Plan your visit")}
              >
                <p>
                  <a href="#apningstider">
                    {t("Åpningstider", "Opening hours")}
                  </a>{" "}
                  · <a href="#kontakt">{t("Kontakt", "Contact")}</a> ·{" "}
                  <a href={url("/grupper-og-selskap")}>
                    {t("Grupper og selskap", "Groups and celebrations")}
                  </a>
                </p>
              </Intro>
            }
          />
          <Route
            path="*"
            element={
              <Intro
                photo="vindu"
                title={t("Vi fant ikke siden", "Page not found")}
              >
                <p>
                  <a href={url("/")}>{t("Til forsiden", "Back to home")}</a>
                </p>
              </Intro>
            }
          />
        </Routes>
        {!hoursFirst && <Questions items={questions} />}
        <OpeningHours />
        {hoursFirst && <Questions items={questions} />}
      </main>
      <Footer />
    </>
  );
}

export default function App(layout: Layout) {
  return (
    <Routes>
      <Route path="/admin" element={<Admin />} />
      <Route path="/booking" element={<BookingRedirect />} />
      <Route
        path="*"
        element={
          <NoticesProvider>
            <Site {...layout} />
          </NoticesProvider>
        }
      />
    </Routes>
  );
}
