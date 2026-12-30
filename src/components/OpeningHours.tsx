import { useLanguage } from "@/language";
import { useNotices } from "./Notices";
import { ArrowUpRight, ChefHat, Clock3, MapPin, Phone } from "lucide-react";
import {
  hours,
  kitchenClose,
  dateLabel,
  mapUrl,
  phone,
  email,
} from "@/data/place";

const format = (time: string) => time.replace(":", ".");
const range = (from: string, to: string) => format(from) + "–" + format(to);

export function KitchenLabel() {
  const { english, t } = useLanguage();
  const { clock, notices } = useNotices();
  if (!clock) return t("Se kjøkkentider", "Kitchen hours");
  const { today, nextKitchen: next } = clock;
  if (clock.lateKitchen)
    return t("Til kl. ", "Until ") + format(clock.yesterday.kitchenClose);
  if (today.kitchen && !next) return range(today.kitchen, today.kitchenClose);
  if (
    !next ||
    notices.exceptions.some((row) => row.date === clock.date && !row.kitchen)
  )
    return t("Stengt i dag", "Closed today");
  const when = notices.exceptions.some(
    (row) => row.date > clock.date && row.date <= next.date,
  )
    ? dateLabel(next.date, english)
    : t(next.label.toLowerCase(), next.day);
  return english
    ? "Opens " + when + " at " + next.kitchen
    : "Åpner " + when + " kl. " + format(next.kitchen);
}

export function VisitBar() {
  const { english, t } = useLanguage();
  const { clock } = useNotices();
  const day = clock?.today;
  function hoursLabel() {
    if (!clock) return t("Se alle tider", "All hours");
    if (clock.pastMidnight)
      return t("Til kl. ", "Until ") + format(clock.yesterday.close);
    return day.open
      ? range(day.open, day.close)
      : t("Stengt i dag", "Closed today");
  }
  return (
    <div className="visit-bar">
      <div className="wrap visit-items">
        <a data-directions="" href={mapUrl}>
          <MapPin />
          <span>
            <strong>{t("Her finner du oss", "Find us")}</strong>Kirkegata 1,
            Sandnes
          </span>
        </a>
        <a href="#apningstider">
          <Clock3 />
          <span>
            <strong>
              {clock?.open
                ? t("Åpent nå", "Open now")
                : t("Åpningstider i dag", "Today’s hours")}
            </strong>
            {hoursLabel()}
          </span>
        </a>
        <a href="#apningstider">
          <ChefHat />
          <span>
            <strong>{t("Kjøkkenet", "Kitchen")}</strong>
            <KitchenLabel />
          </span>
        </a>
        <a href={"tel:" + phone}>
          <Phone />
          <span>
            <strong>{t("Ring oss", "Call us")}</strong>
            {english && "+47 "}51 53 69 00
          </span>
        </a>
      </div>
    </div>
  );
}

export default function OpeningHours() {
  const { english, page, url, t } = useLanguage();
  const { clock, notices } = useNotices();
  const special = notices.exceptions.filter(
    (row) => clock && row.date >= clock.date,
  );
  return (
    <section id="apningstider" className="visit-section">
      <div className="wrap pair">
        <div>
          <h2>{english ? "Opening hours" : "Åpningstider"}</h2>
          {special.length > 0 && (
            <table className="week special-week">
              <caption>
                {t("Avvikende åpningstider", "Special opening hours")}
              </caption>
              <thead>
                <tr>
                  <th>{t("Dato", "Date")}</th>
                  <th>Gastropub</th>
                  <th>{t("Kjøkken", "Kitchen")}</th>
                </tr>
              </thead>
              <tbody>
                {special.map((row) => (
                  <tr
                    key={row.date}
                    aria-current={clock?.date === row.date ? "date" : undefined}
                  >
                    <th scope="row">{dateLabel(row.date, english)}</th>
                    <td>
                      {row.open
                        ? range(row.open, row.close)
                        : t("Stengt", "Closed")}
                    </td>
                    <td>
                      {row.kitchen
                        ? range(row.kitchen, row.kitchenClose)
                        : t("Stengt", "Closed")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <table className="week">
            {special.length > 0 && (
              <caption>
                {t("Vanlige åpningstider", "Regular opening hours")}
              </caption>
            )}
            <thead>
              <tr>
                <th>{english ? "Day" : "Dag"}</th>
                <th>Gastropub</th>
                <th>{english ? "Kitchen" : "Kjøkken"}</th>
              </tr>
            </thead>
            <tbody>
              {hours.map((row) => (
                <tr
                  key={row.day}
                  aria-current={
                    clock?.today.day === row.day &&
                    !special.some((s) => s.date === clock.date)
                      ? "date"
                      : undefined
                  }
                >
                  <th scope="row">{english ? row.day : row.label}</th>
                  <td>{range(row.open, row.close)}</td>
                  <td>
                    {row.kitchen
                      ? range(row.kitchen, kitchenClose)
                      : english
                        ? "Closed"
                        : "Stengt"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!special.length && (
            <p className="exceptions">
              {english
                ? "Holiday hours may vary."
                : "Helligdager kan ha andre åpningstider."}{" "}
              <a href="https://www.facebook.com/SPOR3Sandnes/">
                {english
                  ? "Check Facebook for updates"
                  : "Se oppdateringer på Facebook"}
              </a>
              .
            </p>
          )}
        </div>
        <div id="kontakt">
          <h2>{english ? "Find us" : "Finn oss"}</h2>
          <p>
            {english
              ? "Look for the large windows facing St. Olavs gate in Folkets Hus, opposite Sandnes sentrum station."
              : "Vi holder til i Folkets Hus, rett over gata for Sandnes sentrum stasjon. Se etter de store vinduene mot St. Olavs gate."}
          </p>
          <address>
            <a data-directions="" href={mapUrl}>
              <MapPin />
              Kirkegata 1, 4307 Sandnes <ArrowUpRight size={16} />
            </a>
            <a href={"tel:" + phone}>
              <Phone />
              {english && "+47 "}51 53 69 00
            </a>
            <a href={"mailto:" + email}>{email}</a>
          </address>
          {page !== "/grupper-og-selskap" && (
            <>
              <h3>{english ? "Coming with a group?" : "Er dere mange?"}</h3>
              <p>
                {t(
                  "Ring oss med dato og antall gjester, så ser vi om vi har plass til hele gjengen.",
                  "Call us with your preferred date, time and party size so we can check availability.",
                )}{" "}
                <a href={url("/grupper-og-selskap")}>
                  {t("Mer om grupper og selskap", "More about group bookings")}
                </a>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
