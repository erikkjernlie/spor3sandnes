import { useEffect, useRef, useState } from "react";
import { saveChoice, watchConsent } from "@/analytics";
import { email } from "@/data/place";
import { useLanguage } from "@/language";
import "./Consent.css";

export default function Consent() {
  const { t, page } = useLanguage();
  const [open, setOpen] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(
    () =>
      watchConsent((choice) => {
        setAllowed(choice === "allow");
        setOpen(choice === null);
      }),
    [],
  );
  if (!page) return null;

  function choose(allow: boolean) {
    setAllowed(saveChoice(allow));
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
              "Kan vi bruke informasjonskapsler fra Google Analytics til å måle besøk og klikk? Du kan ombestemme deg nederst på siden.",
              "May we use Google Analytics cookies to measure visits and clicks? You can change your choice in the footer.",
            )}
          </p>
          <details>
            <summary>{t("Mer om personvern", "More about privacy")}</summary>
            <p>
              {t(
                "Spor 3 Sandnes bruker statistikken til å forbedre nettsiden. Google mottar nettidentifikatorer, informasjon om enhet og omtrentlig sted, sidevisninger og klikk på blant annet kart, kontakt og bordbestilling. Vi har slått av annonsefunksjonene.",
                "Spor 3 Sandnes uses these statistics to improve the website. Google receives online identifiers, device information, approximate location, page views and clicks including directions, contact and booking links. Advertising features are disabled.",
              )}
            </p>
            <p>
              {t(
                "Valget lagres i denne nettleseren i 180 dager. Godtar du, kan Google lagre _ga og _ga_LHJ8CCZ0R9 i opptil 180 dager for å skille besøkende og besøk. Velg «Avslå» for å trekke samtykket tilbake og fjerne disse informasjonskapslene.",
                "This browser remembers your choice for 180 days. If you accept, Google may store _ga and _ga_LHJ8CCZ0R9 for up to 180 days to distinguish visitors and sessions. Choose “Decline” to withdraw consent and remove these cookies.",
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
          <div>
            <button type="button" onClick={() => choose(false)}>
              {t("Avslå", "Decline")}
            </button>
            <button type="button" onClick={() => choose(true)}>
              {allowed
                ? t("Behold samtykke", "Keep consent")
                : t("Godta", "Accept")}
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
