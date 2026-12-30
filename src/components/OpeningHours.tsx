import { useLanguage } from "@/language";
import { useNotices } from "./Notices";
import {
  ArrowUpRight,
  CalendarDays,
  ChefHat,
  Clock3,
  MapPin,
  Phone,
} from "lucide-react";
import {
  hours,
  kitchenClose,
  dateLabel,
  mapUrl,
  phone,
  groupMailto,
  maxDiningGroup,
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

function HolidayHours({ seasonal }: { seasonal: boolean }) {
  const { t } = useLanguage();
  return (
    <a
      className={seasonal ? "holiday-hours seasonal" : "holiday-hours"}
      href="https://www.facebook.com/SPOR3Sandnes/"
    >
      <CalendarDays aria-hidden="true" />
      <div>
        <strong>
          {seasonal
            ? t(
                "Jul og nyttår kan ha andre åpningstider",
                "Hours may vary over Christmas and New Year",
              )
            : t(
                "Helligdager kan ha andre åpningstider",
                "Holiday hours may vary",
              )}
        </strong>
        <span>
          {t("Se oppdateringer på Facebook", "Check Facebook for updates")}
        </span>
      </div>
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}

export default function OpeningHours() {
  const { english, page, url, t } = useLanguage();
  const { clock, notices } = useNotices();
  const special = notices.exceptions.filter(
    (row) => clock && row.date >= clock.date,
  );
  // Use the restaurant's Oslo date, also for visitors in other time zones.
  const monthDay = clock?.date.slice(5);
  const christmas = !!monthDay && (monthDay >= "12-15" || monthDay <= "01-01");
  return (
    <section id="apningstider" className="visit-section">
      <div className="wrap pair">
        <div>
          <h2>{english ? "Opening hours" : "Åpningstider"}</h2>
          {christmas && !special.length && <HolidayHours seasonal />}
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
          {!christmas && !special.length && <HolidayHours seasonal={false} />}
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
              <h3>
                {english ? "Party of 7 or more?" : "Er dere 7 eller flere?"}
              </h3>
              <p>
                <a href={groupMailto(english)} data-inquiry="">
                  {t("Send oss en e-post", "Email us")}
                </a>{" "}
                {t(
                  `med dato, klokkeslett og antall gjester. Opptil ${maxDiningGroup} kan spise sammen hos oss.`,
                  `with your date, time and party size. Up to ${maxDiningGroup} guests can dine together.`,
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
