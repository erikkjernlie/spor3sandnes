import { useNotices } from "./Notices";
import { trailFor, useLanguage } from "@/language";
import type { Question } from "@/data/questions";
import { menuFor } from "@/data/menu";
import {
  addressPoint,
  tripadvisor,
  bookingUrl,
  email,
  hours,
  mapUrl,
  phone,
  siteUrl,
} from "@/data/place";

function foodMenu(menuUrl: string, english: boolean) {
  return {
    "@type": "Menu",
    "@id": menuUrl + "#menu",
    url: menuUrl,
    name: english ? "Spor 3 food menu" : "Matmeny på Spor 3",
    inLanguage: english ? "en" : "nb",
    hasMenuSection: menuFor(english).map(({ id, title, items }) => ({
      "@type": "MenuSection",
      name: title,
      url: menuUrl + "#" + id,
      hasMenuItem: items.map(
        ({ id, name, description, price, largePrice }) => ({
          "@type": "MenuItem",
          url: menuUrl + "#" + id,
          name,
          description,
          offers: largePrice
            ? [
                {
                  "@type": "Offer",
                  name: "100 g",
                  price,
                  priceCurrency: "NOK",
                },
                {
                  "@type": "Offer",
                  name: "160 g",
                  price: largePrice,
                  priceCurrency: "NOK",
                },
              ]
            : { "@type": "Offer", price, priceCurrency: "NOK" },
        }),
      ),
    })),
  };
}

const restaurant = {
  "@context": "https://schema.org",
  "@type": ["Restaurant", "BarOrPub"],
  "@id": siteUrl + "/#restaurant",
  name: "Spor 3 Sandnes",
  alternateName: "Spor 3",
  url: siteUrl + "/",
  telephone: phone,
  email,
  image: ["stue", "biff", "burger"].map(
    (name) => siteUrl + "/images/" + name + ".jpg",
  ),
  logo: siteUrl + "/spor3.png",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Kirkegata 1",
    addressLocality: "Sandnes",
    postalCode: "4307",
    addressRegion: "Rogaland",
    addressCountry: "NO",
  },
  geo: { "@type": "GeoCoordinates", ...addressPoint },
  hasMap: mapUrl,
  openingHoursSpecification: hours.map(({ day, open, close }) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: "https://schema.org/" + day,
    opens: open,
    closes: close,
  })),

  priceRange: "$$",
  currenciesAccepted: "NOK",
  sameAs: ["https://www.facebook.com/SPOR3Sandnes/", tripadvisor],
  acceptsReservations: bookingUrl,
};

export default function JsonLd({ questions }: { questions: Question[] }) {
  const { notices } = useNotices();
  const locale = useLanguage();
  const { page, english, url } = locale;
  if (!page) return null;
  const pageUrl = siteUrl + url(page);
  const menuUrl = siteUrl + url("/meny");
  const hasMenu = page === "/meny" ? foodMenu(menuUrl, english) : menuUrl;
  const subjectOf = {
    "@type":
      page === "/om-spor-3"
        ? "AboutPage"
        : page === "/apningstider-og-kontakt"
          ? "ContactPage"
          : "WebPage",
    "@id": pageUrl + "#webpage",
    url: pageUrl,
    inLanguage: english ? "en" : "nb",
    about: { "@id": restaurant["@id"] },
    breadcrumb:
      page === "/"
        ? undefined
        : {
            "@type": "BreadcrumbList",
            itemListElement: trailFor(locale).map(({ name, href }, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name,
              item: siteUrl + href,
            })),
          },
    hasPart: questions.length
      ? questions.map(({ id, question, answer }) => ({
          "@type": "Question",
          "@id": pageUrl + "#" + id,
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        }))
      : undefined,
  };
  const servesCuisine = english
    ? ["Pub food", "Steak", "Burgers", "Pizza"]
    : ["Pubmat", "Biff", "Burger", "Pizza"];
  const json = JSON.stringify({
    ...restaurant,
    specialOpeningHoursSpecification: notices.exceptions.length
      ? notices.exceptions.map(({ date, open, close }) => ({
          "@type": "OpeningHoursSpecification",
          validFrom: date,
          validThrough: date,
          opens: open ?? "00:00",
          closes: close ?? "00:00",
        }))
      : undefined,
    servesCuisine,
    hasMenu,
    subjectOf,
  }).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
