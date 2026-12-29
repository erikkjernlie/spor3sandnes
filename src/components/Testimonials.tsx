import { useLanguage } from "@/language";
import { ArrowRight, ArrowUpRight, Dice6, Star } from "lucide-react";
import { mapUrl, tripadvisor } from "@/data/place";
import "./reviews.css";

const restaurantGuru = "https://restaurantguru.com/Spor-3-Sandnes";
const facebook = "https://www.facebook.com/SPOR3Sandnes/reviews/";
const aftenbladet = "https://www.aftenbladet.no/kultur/i/dwv3qO/paa-sporet";

// Snapshots from the restaurant's December 2026 clippings. Not a live feed.
const scores = [
  { source: "Google", score: "4,5", count: 244, url: mapUrl },
  { source: "Tripadvisor", score: "4,4", count: 40, url: tripadvisor },
];

export function HeroScores() {
  const { english, url } = useLanguage();
  return (
    <a href={url("/anmeldelser")} className="hero-scores">
      {scores.map(({ source, score }) => (
        <span key={source}>
          <Star aria-hidden="true" size={16} fill="currentColor" />
          <b>{english ? score.replace(",", ".") : score}</b> {source}
        </span>
      ))}
      <ArrowRight size={16} aria-hidden="true" />
    </a>
  );
}

export function RatingSummary() {
  const { english, t } = useLanguage();
  return (
    <section
      className="wrap ratings"
      aria-label={t("Vurderinger og terningkast", "Ratings and press scores")}
    >
      <div className="ratings-row">
        {scores.map(({ source, score, count, url }) => (
          <a key={source} href={url}>
            <Star aria-hidden="true" fill="currentColor" />
            <b>
              {english ? score.replace(",", ".") : score}
              <small> / 5</small>
            </b>
            <span>
              <strong>{source}</strong>
              {count} {t("vurderinger", "ratings")}
            </span>
          </a>
        ))}
        <a href="#sekser">
          <Dice6 aria-hidden="true" />
          <span>
            <strong>{t("Terningkast 6", "Top score, 6/6")}</strong>
            {t("Indrefilet under 100-ugå", "Beef fillet at 100-ugå")}
          </span>
        </a>
      </div>
    </section>
  );
}

export function Press({ full = false }: { full?: boolean }) {
  const { english, t, url } = useLanguage();
  return (
    <section className="coverage" id="presse" aria-labelledby="presse-tittel">
      <div className="wrap">
        <div className="award" id="sekser">
          <Dice6 size={54} strokeWidth={1.45} aria-hidden="true" />
          <div>
            <h2 id="presse-tittel">
              {t(
                "Terningkast seks for indrefileten",
                "Top marks for our steak",
              )}
            </h2>
            <p>
              {t(
                "Sandnesposten ga den grillede indrefileten vår en sekser under 100-ugå.",
                "Sandnesposten gave our grilled beef fillet six out of six during the 100-ugå food festival.",
              )}
            </p>
            {full && (
              <p>
                {t(
                  "I tilbakeblikket 8. oktober 2021 trakk avisen særlig frem det møre kjøttet og peppersausen. Vurderingen gjaldt retten vi serverte under matuka.",
                  "In its retrospective on 8 October 2021 the paper singled out the tenderness of the meat and the pepper sauce. The score was for the dish served during the festival.",
                )}
              </p>
            )}
          </div>
          <a href={url("/biff")} className="line-link">
            {t("Se biffretten", "See the steak")} <ArrowRight />
          </a>
        </div>
        {english && (
          <p className="translation-note">
            Press excerpts translated from Norwegian
          </p>
        )}
        <div className="clippings">
          <figure>
            <h3>Sandnesposten</h3>
            <blockquote>
              {t(
                "«Biffen de serverer er kjempegod – og med tanke på prisen, er den et kupp.»",
                "“The steak they serve is delicious, and at that price it’s a bargain.”",
              )}
            </blockquote>
            <figcaption>
              {t(
                "Tore Bruland · 8. august 2026",
                "Tore Bruland · 8 August 2026",
              )}
            </figcaption>
            {full && (
              <p>
                {t(
                  "Bruland satte seg til bords med Jakob og smakte på indrefilet, steak sandwich og nachos. Han ga særlig ros til den hjemmelagde peppersausen og den nybakte focacciaen.",
                  "Bruland joined Jakob for beef fillet, a steak sandwich and nachos. He particularly enjoyed the homemade pepper sauce and freshly baked focaccia.",
                )}
              </p>
            )}
          </figure>
          <figure>
            <h3>Stavanger Aftenblad</h3>
            <blockquote>
              {t(
                "«Jeg kan ikke huske at jeg noensinne har spist et så godt pubmåltid.»",
                "“I can’t remember ever having such a good pub meal.”",
              )}
            </blockquote>
            <figcaption>
              {t(
                "Arild I. Olsson · 12. januar 2023",
                "Arild I. Olsson · 12 January 2023",
              )}
            </figcaption>
            {full && (
              <p>
                {t(
                  "I «På sporet» beskrev Olsson en kveld i gastropuben ved jernbanen, med gambas pil pil til forrett, indrefilet og spareribs på bordet og oppmerksom betjening.",
                  "In “På sporet”, Olsson described an evening at the gastropub by the railway, with gambas pil pil to start, fillet steak and spare ribs on the table and attentive service.",
                )}
              </p>
            )}
            <a href={aftenbladet}>
              {t("Les «På sporet»", "Read “På sporet” in Norwegian")}{" "}
              <ArrowUpRight size={16} />
            </a>
          </figure>
        </div>
      </div>
    </section>
  );
}

export default function Testimonials({ full = false }: { full?: boolean }) {
  const { english, t, url } = useLanguage();
  const guests = [
    {
      author: "Lene Margrethe K.",
      source: "Facebook",
      url: facebook,
      stars: 5,
      quote: t(
        "Endte opp med å spise middag på Spor 3 begge kveldene! Lenge siden vi har fått så mør biff!",
        "We ended up having dinner at Spor 3 both nights! It’s been a long time since we had steak that tender!",
      ),
    },
    {
      author: "Kent H.",
      source: "Tripadvisor",
      date: t("mars 2026", "March 2026"),
      url:
        tripadvisor +
        "#:~:text=" +
        encodeURIComponent("Personalet var vennlige, imøtekommende"),
      stars: 5,
      quote: t(
        "Personalet var vennlige, imøtekommende og sørget for at vi følte oss velkomne hele kvelden.",
        "The staff were friendly and accommodating and made us feel welcome all evening.",
      ),
    },
    {
      author: "Torbjørn O.",
      source: "Google",
      url: mapUrl,
      stars: 5,
      quote: t(
        "For meg er Spor 3 den viktigste uteplassen i Sandnes. Der har jeg truffet kompiser hver Torsdag siden oppstarten av stedet i 2020.",
        "For me, Spor 3 is the most important meeting place in Sandnes. I’ve met friends there every Thursday since it opened in 2020.",
      ),
    },
    {
      author: "Anita A.",
      source: "Google",
      url: mapUrl,
      stars: 4,
      quote: t(
        "Servitørene gjør denne plassen til et av våre stamsted! Maten er bra - men servicen er unikt god.",
        "The waiting staff make this one of our regular spots! The food is good and the service is exceptionally good.",
      ),
    },
    {
      author: "Jan Inge J.",
      source: "Tripadvisor",
      date: t("desember 2026", "December 2026"),
      url:
        tripadvisor +
        "#:~:text=" +
        encodeURIComponent("Et koselig sted med nydelig mat"),
      stars: 5,
      quote: t(
        "Et koselig sted med nydelig mat […]",
        "A cosy place with lovely food […]",
      ),
    },
    {
      author: "Mangor M.",
      source: "Facebook",
      url: facebook,
      stars: 5,
      quote: t(
        "Rask servering, bra musikk, rett ut en trivelig plass. Anbefales.",
        "Quick service, good music, just a lovely place. Highly recommended.",
      ),
    },
  ];
  return (
    <section className="wrap voices" id="gjester">
      <h2>{t("Gjestene forteller", "What our guests say")}</h2>
      {english && !full && (
        <p className="translation-note">Translated from Norwegian</p>
      )}
      <div className="guest-list">
        {guests
          .slice(0, full ? guests.length : 3)
          .map(({ author, quote, stars, source, date, url }) => (
            <figure key={author}>
              <div
                className="guest-stars"
                role="img"
                aria-label={stars + t(" av 5 stjerner", " out of 5 stars")}
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    aria-hidden="true"
                    key={i}
                    size={17}
                    fill={i <= stars ? "currentColor" : "none"}
                  />
                ))}
              </div>
              <blockquote>
                {english ? "“" + quote + "”" : "«" + quote + "»"}
              </blockquote>
              <figcaption>
                <strong>{author}</strong> ·{" "}
                <a
                  href={url}
                  aria-label={t("Se Spor 3 på ", "See Spor 3 on ") + source}
                >
                  {source} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                {date && " · " + date}
              </figcaption>
            </figure>
          ))}
      </div>
      {full ? (
        <p>
          {t(
            "Utvalgte utdrag fra gjesteomtaler. Se flere på",
            "Selected guest reviews translated from Norwegian. Read more on",
          )}{" "}
          <a href={mapUrl}>Google Maps</a>,{" "}
          <a href={tripadvisor}>Tripadvisor</a>, <a href={facebook}>Facebook</a>{" "}
          {t("og", "and")} <a href={restaurantGuru}>Restaurant Guru</a>.
        </p>
      ) : (
        <a className="line-link" href={url("/anmeldelser")}>
          {t(
            "Flere anmeldelser og presseomtaler",
            "More reviews and press coverage",
          )}{" "}
          <ArrowRight />
        </a>
      )}
    </section>
  );
}
