import { ArrowRight } from "lucide-react";
import Intro from "@/components/Intro";
import { Booking } from "@/components/Navigation";
import { useNotices } from "@/components/Notices";
import {
  dishId,
  fishAndChips,
  localizeItem,
  steak,
  steakSandwich,
  ulfBurger,
} from "@/data/menu";
import { dateLabel, hours, kitchenClose, upcomingSundays } from "@/data/place";
import { useLanguage } from "@/language";

export default function SundayDinner() {
  const { t, english, url } = useLanguage();
  const { clock, notices } = useNotices();
  const sunday = hours.find((row) => row.day === "Sunday");
  const dates = clock && upcomingSundays(clock.date, notices.exceptions);
  return (
    <>
      <Intro
        photo="biff"
        title={t("Søndagsmiddag i Sandnes", "Sunday dinner in Sandnes")}
      >
        <p>
          {sunday?.kitchen
            ? t(
                `På søndager serverer vi vanligvis middag fra kl. ${sunday.kitchen} til ${kitchenClose}. Ta med familien på indrefilet fra ${steak.price} kr eller fish & chips til ${fishAndChips.price} kr. Vi tar oppvasken.`,
                `On Sundays we usually serve dinner from ${sunday.kitchen} to ${kitchenClose}. Bring the family for beef fillet from ${steak.price} kr or fish & chips for ${fishAndChips.price} kr. We’ll do the dishes.`,
              )
            : t(
                "Kjøkkenet er vanligvis stengt på søndager.",
                "Our kitchen is usually closed on Sundays.",
              )}
        </p>
        <div className="actions">
          <Booking label={t("Bestill søndagsbord", "Book a Sunday table")} />
          <a className="action ghost" href="#sondager">
            {t("Se tider og priser", "Hours and prices")}
          </a>
        </div>
      </Intro>
      <section className="wrap pair feature" id="sondager">
        <div>
          <h2>{t("Når kan vi spise?", "When can we eat?")}</h2>
          {dates ? (
            <table className="week">
              <thead>
                <tr>
                  <th scope="col">{t("Søndag", "Sunday")}</th>
                  <th scope="col">{t("Matservering", "Kitchen hours")}</th>
                </tr>
              </thead>
              <tbody>
                {dates.map(({ date, kitchen, kitchenClose: end }) => (
                  <tr
                    key={date}
                    aria-current={date === clock.date ? "date" : undefined}
                  >
                    <th scope="row">
                      <time dateTime={date}>{dateLabel(date, english)}</time>
                    </th>
                    <td>
                      {kitchen && end
                        ? kitchen + "–" + end
                        : t("Stengt", "Closed")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>
              {t(
                "Tidene kan variere på helligdager. Ring oss gjerne for å sjekke en bestemt dato.",
                "Holiday hours may vary. Call us to check a particular date.",
              )}
            </p>
          )}
          <p>
            {t(
              "Kommer dere flere familier sammen? ",
              "Bringing a few families together? ",
            )}
            <a href={url("/grupper-og-selskap")}>
              {t(
                "Spør oss om plass til hele følget",
                "Ask about seating everyone together",
              )}
            </a>
            .
          </p>
        </div>
        <div className="price-list">
          <h3>{t("Fra matmenyen", "From our menu")}</h3>
          {[steakSandwich, steak, fishAndChips, ulfBurger].map((item) => (
            <a key={dishId(item)} href={url("/meny") + "#" + dishId(item)}>
              {localizeItem(item, english).name}
              {item === steak && " (100 g)"}
              <span>{item.price} kr</span>
            </a>
          ))}
          <a href={url("/meny")}>
            {t("Hele menyen med allergener", "Full menu and allergens")}
            <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
