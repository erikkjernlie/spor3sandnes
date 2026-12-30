import { useEffect, useRef, useState } from "react";
import { type Choice, saveChoice, watchConsent } from "@/analytics";
import { email } from "@/data/place";
import { useLanguage } from "@/language";
import "./Consent.css";

export default function Consent() {
  const { t, page } = useLanguage();
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<Choice | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(
    () =>
      watchConsent((choice) => {
        setSelection(choice);
        setOpen(choice === null);
      }),
    [],
  );
  if (!page) return null;

  function choose(choice: Choice) {
    setSelection(saveChoice(choice));
    setOpen(false);
    if (
      panel.current?.contains(document.activeElement) &&
      trigger.current?.getBoundingClientRect().top < innerHeight
    )
      trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button
        ref={trigger}
        className="privacy-toggle"
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (open) panel.current?.focus({ preventScroll: true });
          else {
            setOpen(true);
            requestAnimationFrame(() =>
              panel.current?.focus({ preventScroll: true }),
            );
          }
        }}
      >
        {t("Personvern og informasjonskapsler", "Privacy and cookies")}
      </button>
      {open && (
        <aside
          className="privacy-panel"
          aria-labelledby="privacy-heading"
          ref={panel}
          tabIndex={-1}
        >
          <h2 id="privacy-heading">
            {t("Statistikk på Spor 3", "Site analytics at Spor 3")}
          </h2>
          <p>
            {t(
              "Kan vi bruke Google Analytics med informasjonskapsler til å måle besøk, klikk og bordbestillinger? Velger du «Godta begge», kan vi også se hvilke Google-annonser som fører til bestillinger.",
              "May we use Google Analytics cookies to measure visits, clicks and table bookings? If you accept both, we can also see which Google ads lead to bookings.",
            )}
          </p>
          <details>
            <summary>{t("Mer om personvern", "More about privacy")}</summary>
            <p>
              {t(
                "Med statistikk kan en ID i bestillingslenken knytte besøket her til bestillingen hos resOS. Der velger du informasjonskapsler separat. resOS kan sende Google opplysninger om trinn i bestillingen, antall gjester, dato, tid, bestillings-ID og avbestilling.",
                "With analytics, an ID in the booking link can connect your visit here to your booking on resOS. You choose cookies separately there. resOS may send Google the booking steps, party size, date, time, booking ID and cancellations.",
              )}
            </p>
            <p>
              {t(
                "Spor 3 Sandnes bruker statistikken til å forbedre nettsiden. Google mottar nettidentifikatorer, informasjon om enhet og omtrentlig sted, sidevisninger og klikk på blant annet kart, kontakt og bordbestilling. Ved annonsemåling kan Google også lagre annonseklikk i _gcl-informasjonskapsler og dele klikk-ID og hendelser med Google Ads. Vi bruker ikke personlig tilpassede annonser.",
                "Spor 3 Sandnes uses these statistics to improve the website. Google receives online identifiers, device information, approximate location, page views and clicks including directions, contact and booking links. For ad measurement, Google may also store ad clicks in _gcl cookies and share click IDs and events with Google Ads. We do not personalise ads.",
              )}
            </p>
            <p>
              {t(
                "Valget lagres i denne nettleseren i 180 dager. Godtar du, kan Google lagre _ga og _ga_LHJ8CCZ0R9 i opptil 180 dager for å skille besøkende og besøk. Endre valget nederst på siden. Velg «Avslå» for å trekke samtykket tilbake og fjerne informasjonskapslene.",
                "This browser remembers your choice for 180 days. If you accept, Google may store _ga and _ga_LHJ8CCZ0R9 for up to 180 days to distinguish visitors and sessions. Change your choice in the footer. Choose “Decline” to withdraw consent and remove cookies.",
              )}
            </p>
            <p>
              {t(
                "Google kan behandle data utenfor EØS.",
                "Google may process data outside the EEA.",
              )}{" "}
              <a
                href="https://policies.google.com/technologies/partner-sites"
                target="_blank"
                rel="noreferrer"
              >
                {t("Slik bruker Google data", "How Google uses data")}
              </a>
              .{" "}
              {t(
                "Kontakt oss om personvern og rettighetene dine på",
                "For privacy questions and your rights, contact us at",
              )}{" "}
              <a href={"mailto:" + email}>{email}</a>.
            </p>
          </details>
          {selection && (
            <p>
              {selection === "measure"
                ? t(
                    "Nå måles statistikk og annonser.",
                    "Analytics and ad measurement are on.",
                  )
                : selection === "allow"
                  ? t("Nå måles kun statistikk.", "Only analytics is on.")
                  : t("Måling er avslått.", "Measurement is off.")}
            </p>
          )}
          <div>
            <button type="button" onClick={() => choose("measure")}>
              {t("Godta begge", "Accept both")}
            </button>
            <button type="button" onClick={() => choose("deny")}>
              {t("Avslå", "Decline")}
            </button>
            <button type="button" onClick={() => choose("allow")}>
              {t("Kun statistikk", "Analytics only")}
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
