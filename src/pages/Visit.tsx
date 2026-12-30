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
import {
  bookingUrl,
  phone,
  mapUrl,
  groupMailto,
  maxDiningGroup,
  inquiryMailto,
} from "@/data/place";
import "./Visit.css";

function Inquiry({
  href,
  group = false,
  compact = false,
}: {
  href: string;
  group?: boolean;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const label = group
    ? t("Spør om bord på e-post", "Email about a table")
    : t("Skriv til oss", "Email us");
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
        {label}
      </a>
      {group ? (
        <a className="action ghost" href={bookingUrl}>
          {t("1–6 personer · Bestill på nett", "1–6 guests · Book online")}
        </a>
      ) : (
        <a className="action ghost" href={"tel:" + phone}>
          <Phone size={18} />
          {t("51 53 69 00", "+47 51 53 69 00")}
        </a>
      )}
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
  const href = groupMailto(english);
  const dinner = 4 * bbqBurger.price + 4 * fishAndChips.price;
  const number = new Intl.NumberFormat(english ? "en-GB" : "nb-NO");
  return (
    <>
      <Intro
        photo="interior"
        title={t("Middag for grupper i Sandnes", "Group dining in Sandnes")}
      >
        <p>
          {t(
            `På Spor 3 kan opptil ${maxDiningGroup} gjester spise sammen, rett over gata fra Sandnes sentrum stasjon. Er dere 7 eller flere, send oss dato, klokkeslett og antall gjester på e-post, så sjekker vi om vi har plass.`,
            `Groups of up to ${maxDiningGroup} can dine together at Spor 3, just across from Sandnes sentrum station. For 7 or more, email us your date, time and party size so we can check availability.`,
          )}
        </p>
        <Inquiry href={href} group />
        <p className="food-links">
          <a href="#gruppepris">
            {t(
              `Middag for åtte · se eksempel til ${number.format(dinner / 8)} kr per person`,
              `Dinner for eight · see an example at ${number.format(dinner / 8)} kr per person`,
            )}
          </a>
        </p>
      </Intro>
      <section className="wrap pair feature">
        <div>
          <h2>{t("Hva skal dere feire?", "What’s the occasion?")}</h2>
          <h3>{t("Firmamiddag", "Team dinner")}</h3>
          <p>
            {t(
              "Skal dere spise sammen etter jobb eller før en firmafest? Ta gjerne med budsjett per person i e-posten, så avklarer vi også om dere bør bestille maten på forhånd.",
              "Meeting after work or before an office party? Feel free to include your budget per person in the email. We can also let you know if you need to order food in advance.",
            )}
          </p>
          <h3>{t("Bursdagsmiddag", "Birthday dinner")}</h3>
          <p>
            {t(
              "Skal dere feire bursdag hos oss? Skriv gjerne hva dere ønsker for kvelden, og si fra om eventuelle matallergier.",
              "Celebrating a birthday with us? Include any special requests and food allergies in your email.",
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
        <div className="price-list" id="gruppepris">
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
          <Inquiry href={href} group compact />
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
            "Uteserveringen i Kirkegata er stengt for sesongen. Du finner oss inne i Folkets Hus, rett over gata fra Sandnes sentrum stasjon.",
            "Our terrace on Kirkegata is closed for the season. Join us inside Folkets Hus, just across from Sandnes sentrum station.",
          )}
        </p>
        <div className="actions">
          <a className="action" href={"tel:" + phone}>
            <Phone size={18} />
            {t("Ring oss", "Call us")}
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
            "I utesesongen har vi parasoller og varmeovner ved bordene i Kirkegata.",
            "During the outdoor dining season, we have parasols and heaters by our tables on Kirkegata.",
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
            "Tre–fire ganger om våren og like ofte om høsten lager vi en egen meny for én kveld. Som regel skjer det på en fredag i Kirkegata.",
            "Three or four times each spring and again in autumn, we cook a special menu for one night only. It’s usually a Friday here on Kirkegata.",
          )}
        </p>
        <div className="actions">
          <a className="action" href="https://www.facebook.com/SPOR3Sandnes/">
            {t("Se nytt på Facebook", "Updates on Facebook")}{" "}
            <ArrowUpRight size={18} />
          </a>
          <a className="action ghost" href={"tel:" + phone}>
            <Phone size={18} aria-hidden="true" />
            {t("Spør om neste kveld", "Ask about the next event")}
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
        <h2>{t("To kvelder som går igjen", "Two annual traditions")}</h2>
        <p>
          {t(
            "Hvert år inviterer vi til lutefiskaften og pinnekjøttkveld på Spor 3 i Sandnes. Flere av gjestene våre ber om plass til neste år når de har vært med én gang.",
            "Every year we host two traditional Norwegian dinners at Spor 3 in Sandnes. One is devoted to lutefisk, a cured white fish, and the other to pinnekjøtt, salted and dried lamb ribs. Some guests ask to come back the following year.",
          )}
        </p>
        <p>
          {t(
            "På temakveldene lager Jakob mye av maten selv. Han har også stått på kjøkkenet til hummerkveld og biffkveld. Vil du smake på",
            "Jakob does much of the cooking himself. He’s also hosted lobster nights and steak dinners. You can try",
          )}{" "}
          <a href={url("/biff")}>
            {t("den marinerte indrefileten", "his marinated fillet steak")}
          </a>
          {t(
            ", finner du den på den vanlige menyen også.",
            " on the regular menu, too.",
          )}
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
  const { english, t } = useLanguage();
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
          href={inquiryMailto(
            english,
            t("Forespørsel om julebord", "Christmas dinner enquiry"),
            t(
              "Kan dere ta imot oss til julebord, og hva kan dere tilby av mat?\r\nØnskede datoer: \r\nAntall gjester: \r\nBudsjett per person: ",
              "Can you host our Christmas dinner? What menu options do you have?\r\nPreferred dates: \r\nNumber of guests: \r\nBudget per person: ",
            ),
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
  const { english, t } = useLanguage();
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
          href={inquiryMailto(
            english,
            t("17. mai på Spor 3", "17 May at Spor 3"),
            t(
              "Holder dere åpent 17. mai, og er det mulig å bestille bord til mat?\r\nØnsket tidspunkt: \r\nAntall voksne og barn: ",
              "Will you be open on 17 May, and can we reserve a table for a meal?\r\nPreferred time: \r\nNumber of adults and children: ",
            ),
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
