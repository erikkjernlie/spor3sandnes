import { useLanguage } from "@/language";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Intro from "@/components/Intro";

import {
  steak,
  localizeItem,
  bbqBurger,
  fishAndChips,
  nachos,
} from "@/data/menu";
import { email, phone, mapUrl } from "@/data/place";
import "./Visit.css";

function Inquiry({
  subject,
  message,
  label,
  compact = false,
}: {
  subject: string;
  message: string;
  label?: string;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const body =
    t("Hei Spor 3!\r\n\r\n", "Hello Spor 3!\r\n\r\n") +
    message +
    t("\r\n\r\nHilsen ", "\r\n\r\nBest wishes, ");
  const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  if (compact)
    return (
      <a data-inquiry="" href={href}>
        <strong>{label}</strong>
        <Mail size={20} aria-hidden="true" />
      </a>
    );
  return (
    <div className="actions">
      <a className="action" data-inquiry="" href={href}>
        <Mail size={18} />
        {label ?? t("Skriv til oss", "Email us")}
      </a>
      <a className="action ghost" href={"tel:" + phone}>
        <Phone size={18} />
        {t("51 53 69 00", "+47 51 53 69 00")}
      </a>
    </div>
  );
}

function Feature({
  photo,
  alt,
  children,
}: {
  photo: string;
  alt: string;
  children: React.ReactNode;
}) {
  return (
    <section className="wrap pair feature">
      <img loading="lazy" src={"/images/" + photo + ".webp"} alt={alt} />
      <div>{children}</div>
    </section>
  );
}

export function Groups() {
  const { english, t, url } = useLanguage();
  const inquiry = {
    label: t("Spør om bord på e-post", "Email about a table"),
    subject: t("Bord til en gruppe", "Table for a group"),
    message: t(
      "Kan vi sitte sammen hos dere?\r\nDato og klokkeslett: \r\nAntall gjester: \r\nAnledning og ønsker: \r\nBudsjett per person (valgfritt): \r\n\r\nTrenger vi å bestille maten på forhånd?",
      "Can you seat us together?\r\nDate and time: \r\nNumber of guests: \r\nOccasion and requests: \r\nBudget per person (optional): \r\n\r\nDo we need to order the food in advance?",
    ),
  };
  const dinner = 4 * bbqBurger.price + 4 * fishAndChips.price;
  const number = new Intl.NumberFormat(english ? "en-GB" : "nb-NO");
  return (
    <>
      <Intro
        photo="interior"
        title={t("Grupper og selskap", "Groups and celebrations")}
      >
        <p>
          {t(
            "Samle kollegaer eller venner til middag rett ved Sandnes sentrum stasjon. Send oss dato, klokkeslett og antall gjester, så sjekker vi om dere kan sitte sammen.",
            "Meet friends or colleagues for dinner just across from Sandnes sentrum station. Tell us your date, time and group size so we can check if we can seat you together.",
          )}
        </p>
        <Inquiry {...inquiry} />
      </Intro>
      <section className="wrap pair feature">
        <div>
          <h2>{t("Middag for flere", "Dinner together")}</h2>
          <h3>{t("Firmamiddag", "Team dinner")}</h3>
          <p>
            {t(
              "Har dere et budsjett per person? Ta det med i forespørselen. Vi kan også avklare om dere bør bestille maten på forhånd.",
              "Have a budget per person in mind? Include it in your email. We can also let you know if you need to order food in advance.",
            )}
          </p>
          <h3>{t("Bursdagsmiddag", "Birthday dinner")}</h3>
          <p>
            {t(
              "Si gjerne fra om det er noe dere ønsker til feiringen. Har noen i følget matallergi?",
              "Let us know if you have any special requests for the celebration. Does anyone in your group have a food allergy?",
            )}{" "}
            <a href={url("/meny") + "#allergener"}>
              {t("Se allergenene på menyen", "Check the allergens on our menu")}
            </a>{" "}
            {t(
              "og snakk med oss før besøket.",
              "and talk to us before your visit.",
            )}
          </p>
          <h3>{t("En kveld med venner", "Dinner with friends")}</h3>
          <p>
            {t(
              "Kommer dere med ulike tog? Møt hverandre i Folkets Hus, rett over gata fra stasjonen. Del gjerne menyen med gjengen før dere kommer.",
              "Arriving on different trains? Meet at Folkets Hus, just across the street from the station. Share the menu with your friends before you come.",
            )}
          </p>
          <a className="line-link" href={url("/meny")}>
            {t("Se hele menyen", "View the full menu")} <ArrowRight />
          </a>
        </div>
        <div className="price-list">
          <h3>
            {t("Hva koster middag for åtte?", "How much is dinner for eight?")}
          </h3>
          <p>
            {t(
              `Fire BBQ Cheeseburger spesial og fire fish & chips koster ${number.format(dinner)} kr til sammen. Det blir ${number.format(dinner / 8)} kr per person i snitt, før drikke.`,
              `Four BBQ Cheeseburger Specials and four orders of fish & chips cost ${number.format(dinner)} kr in total. That’s an average of ${number.format(dinner / 8)} kr per person before drinks.`,
            )}
          </p>
          <p>
            {t(
              `Velger alle indrefilet på 160 g, blir det ${number.format(8 * steak.largePrice)} kr før drikke. Begge eksemplene følger den vanlige menyen.`,
              `If everyone orders the 160 g beef fillet, the total is ${number.format(8 * steak.largePrice)} kr before drinks. Both examples use regular menu prices.`,
            )}
          </p>
          <a href={url("/biff")}>
            {t("Indrefilet, 100 g", "Beef fillet, 100 g")}{" "}
            <span>{steak.price} kr</span>
          </a>
          <a href={url("/biff")}>
            {t("Indrefilet, 160 g", "Beef fillet, 160 g")}{" "}
            <span>{steak.largePrice} kr</span>
          </a>
          <a href={url("/burger")}>
            {localizeItem(bbqBurger, english).name}{" "}
            <span>{bbqBurger.price} kr</span>
          </a>
          <a href={url("/meny") + "#pubmat"}>
            {fishAndChips.name} <span>{fishAndChips.price} kr</span>
          </a>
          <Inquiry {...inquiry} compact />
        </div>
      </section>
    </>
  );
}

export function Terrace() {
  const { t, url } = useLanguage();
  return (
    <>
      <Intro
        photo="vindu"
        title={t("Uteservering i Sandnes", "Outdoor dining in Sandnes")}
      >
        <p>
          {t(
            "Rett over gata fra Sandnes sentrum stasjon finner du utebordene våre i Kirkegata. Vi har parasoller og varmeovner for kjølige kvelder.",
            "Our outdoor tables are on Kirkegata, just across from Sandnes sentrum station. We have parasols and outdoor heaters for cooler evenings.",
          )}
        </p>
        <div className="actions">
          <a className="action" href={"tel:" + phone}>
            <Phone size={18} />
            {t("Spør om utebord", "Ask about a table")}
          </a>
          <a className="action ghost" data-directions="" href={mapUrl}>
            <MapPin size={18} />
            {t("Vis i kart", "View map")}
          </a>
        </div>
      </Intro>
      <Feature
        photo="fish-chips"
        alt={t(
          "Fish & chips med fries og remulade",
          "Fish and chips with remoulade",
        )}
      >
        <h2>{t("På vei gjennom byen?", "Passing through?")}</h2>
        <p>
          {t(
            "Ta en pause med en porsjon nachos til",
            "Stop for a plate of nachos for",
          )}{" "}
          {nachos.price}{" "}
          {t("kr eller fish & chips til", "kr or fish and chips for")}{" "}
          {fishAndChips.price} {t("kr. Sjekk", "kr. Check our")}{" "}
          <a href="#apningstider">{t("kjøkkentidene", "kitchen hours")}</a>{" "}
          {t("hvis du har et tog å rekke.", "if you have a train to catch.")}
        </p>
        <p>
          {t(
            "Vil du helst sitte ute? Ring oss samme dag for å høre om uteserveringen er åpen og om det er ledige bord.",
            "Prefer to sit outside? Call us on the day to check whether the terrace is open and if we have a table for you.",
          )}
        </p>
        <a className="line-link" href={url("/meny")}>
          {t("Se matmenyen", "View the menu")} <ArrowRight />
        </a>
      </Feature>
    </>
  );
}

export function Events() {
  const { t, url } = useLanguage();
  return (
    <>
      <Intro
        photo="stue"
        title={t("Temakvelder på Spor 3", "Food events at Spor 3")}
      >
        <p>
          {t(
            "En hel kveld viet én råvare. Tidligere har Jakob stått på kjøkkenet til både hummerkveld, lutefiskaften og biffkveld i Sandnes.",
            "An entire evening built around one ingredient. Jakob has cooked everything from lobster and traditional Norwegian lutefisk to steak at past events in Sandnes.",
          )}
        </p>
        <div className="actions">
          <a className="action" href="https://www.facebook.com/SPOR3Sandnes/">
            {t("Se nytt på Facebook", "Updates on Facebook")}{" "}
            <ArrowUpRight size={18} />
          </a>
        </div>
      </Intro>
      <Feature
        photo="biff-mork"
        alt={t(
          "Husets indrefilet med peppersaus",
          "Our beef fillet with pepper sauce",
        )}
      >
        <h2>{t("Når er neste kveld?", "When is the next event?")}</h2>
        <p>
          {t("Ta kontakt på", "Call")}{" "}
          <a href={"tel:" + phone}>{t("51 53 69 00", "+47 51 53 69 00")}</a>{" "}
          {t(
            "for å høre hvilke kvelder som er planlagt, hva som står på menyen og hvordan du melder deg på.",
            "to find out what’s coming up, what we’re serving and how to book.",
          )}
        </p>
        <p>
          {t("Frister biff allerede nå?", "In the mood for steak today?")}{" "}
          <a href={url("/biff")}>
            {t("Jakobs marinerte indrefilet", "Jakob’s marinated fillet")}
          </a>{" "}
          {t("står også på den vanlige menyen.", "is on our regular menu too.")}
        </p>
        <a className="line-link" href={url("/grupper-og-selskap")}>
          {t("Planlegg en kveld med venner", "Plan a night out with friends")}{" "}
          <ArrowRight />
        </a>
      </Feature>
    </>
  );
}

export function Christmas() {
  const { t } = useLanguage();
  return (
    <>
      <Intro
        photo="stue"
        title={t("Julebord i Sandnes", "Christmas dinner in Sandnes")}
      >
        <p>
          {t(
            "Vil dere samle kollegaer eller venner til årets julebord? Spør oss om aktuelle datoer, meny og pris per person.",
            "Getting friends or colleagues together for a Norwegian Christmas dinner, or julebord? Ask us about dates, dishes and prices per person.",
          )}
        </p>
        <Inquiry
          subject={t("Forespørsel om julebord", "Christmas dinner enquiry")}
          message={t(
            "Kan dere ta imot oss til julebord, og hva kan dere tilby av mat?\r\nØnskede datoer: \r\nAntall gjester: \r\nBudsjett per person: ",
            "Can you host our Christmas dinner? What menu options do you have?\r\nPreferred dates: \r\nNumber of guests: \r\nBudget per person: ",
          )}
        />
      </Intro>
      <Feature
        photo="interior"
        alt={t("Bordene langs vinduene på Spor 3", "Window tables at Spor 3")}
      >
        <h2>{t("På hjemveien med toget", "Taking the train home")}</h2>
        <p>
          {t(
            "Kommer dere fra forskjellige steder på Jæren? Fra Sandnes sentrum stasjon ser dere rett over til de store vinduene våre i Folkets Hus.",
            "Coming from different parts of Jæren? From Sandnes sentrum station, look across the street for our large windows in Folkets Hus.",
          )}
        </p>
        <p>
          {t(
            "Gi oss gjerne et par datoer som passer. Vi avklarer plass og meny med dere før dere bestiller.",
            "Send us a couple of dates that work for you. We’ll discuss availability and the menu before you book.",
          )}
        </p>
        <a data-directions="" href={mapUrl} className="line-link">
          {t("Finn Kirkegata 1", "Find Kirkegata 1")} <ArrowUpRight />
        </a>
      </Feature>
    </>
  );
}

export function May() {
  const { t } = useLanguage();
  return (
    <>
      <Intro photo="vindu" title={t("17. mai i Sandnes", "17 May in Sandnes")}>
        <p>
          {t(
            "Planlegger du et måltid i sentrum på nasjonaldagen? Kontakt oss for å høre om åpningstider, matservering og bordbestilling 17. mai.",
            "Planning a meal in town on Norway’s Constitution Day? Contact us about opening hours, food and reservations for 17 May.",
          )}
        </p>
        <Inquiry
          subject={t("17. mai på Spor 3", "17 May at Spor 3")}
          message={t(
            "Holder dere åpent 17. mai, og er det mulig å bestille bord til mat?\r\nØnsket tidspunkt: \r\nAntall voksne og barn: ",
            "Will you be open on 17 May, and can we reserve a table for a meal?\r\nPreferred time: \r\nNumber of adults and children: ",
          )}
        />
      </Intro>
      <Feature
        photo="stue"
        alt={t(
          "Vindusbord med utsikt mot Sandnes sentrum stasjon",
          "Window seats overlooking Sandnes sentrum station",
        )}
      >
        <h2>{t("Et enkelt møtested", "Where to meet")}</h2>
        <p>
          {t(
            "Avtal å møtes i Kirkegata 1, rett ved Sandnes sentrum stasjon. Tar dere toget, se etter Folkets Hus på andre siden av gata.",
            "Meet at Kirkegata 1, next to Sandnes sentrum station. If you’re coming by train, look for Folkets Hus across the street.",
          )}
        </p>
        <p>
          {t(
            "Tidene nedenfor gjelder vanlige uker. Vi har ennå ikke lagt ut egne tider for 17. mai.",
            "The hours below are our regular weekly hours. We haven’t posted special hours for 17 May yet.",
          )}
        </p>
        <a className="line-link" data-directions="" href={mapUrl}>
          {t("Se veien på kartet", "Get directions")} <ArrowUpRight />
        </a>
      </Feature>
    </>
  );
}
