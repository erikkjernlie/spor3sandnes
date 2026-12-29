import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App";
import { siteUrl } from "./data/place";

import {
  englishPaths,
  resolvePage,
  pagePaths,
  type PagePath,
} from "./language";

interface Page {
  path: string;
  title: string;
  description?: string;
  image?: string;
}

const norwegianPages: Page[] = [
  {
    path: "/",
    title: "Restaurant i Sandnes sentrum | Spor 3 Gastropub",
    description:
      "Spis middag hos Spor 3 i Kirkegata 1 i Sandnes sentrum. Se menyen med marinert indrefilet, burgere og pubmat, finn kjøkkentider og bestill bord.",
  },
  {
    path: "/meny",
    title: "Meny med priser og allergener | Spor 3 Sandnes",
    description:
      "Se hele matmenyen på Spor 3 i Sandnes. Velg blant annet mellom marinert indrefilet, Ulf-burger, pizza, nachos og fish & chips.",
    image: "biff",
  },
  {
    path: "/biff",
    title: "Biff i Sandnes – marinert indrefilet | Spor 3",
    description:
      "Marinert indrefilet er signaturretten på Spor 3. Se porsjoner, tilbehør og priser, og bestill bord ved Sandnes sentrum stasjon.",
    image: "biff",
  },
  {
    path: "/burger",
    title: "Burger i Sandnes – Ulf-burger og BBQ Cheeseburger | Spor 3",
    description:
      "Hva skiller en Ulf-burger fra en BBQ Cheeseburger spesial? Finn din favoritt hos Spor 3 i Sandnes sentrum og bestill bord.",
    image: "burger",
  },
  {
    path: "/anmeldelser",
    title: "Anmeldelser og presseomtaler av Spor 3 Sandnes",
    description:
      "Se hva gjestene, Sandnesposten og Stavanger Aftenblad sier om maten, servicen og stemningen på Spor 3 i Sandnes.",
  },
  {
    path: "/om-spor-3",
    title: "Historien om Spor 3 | Gastropub i Sandnes siden 2020",
    description:
      "Bli kjent med Spor 3, gastropuben som åpnet i Kirkegata i Sandnes i 2020. Les om familien Sanne og maten vi serverer.",
  },
  {
    path: "/apningstider-og-kontakt",
    title: "Åpningstider og kontakt | Spor 3 Sandnes",
    description:
      "Når er kjøkkenet åpent? Finn åpningstider for bar og kjøkken, telefonnummer og veien til Spor 3 i Kirkegata 1 ved Sandnes sentrum stasjon.",
  },
  {
    path: "/grupper-og-selskap",
    title: "Firmamiddag og bursdag i Sandnes | Grupper på Spor 3",
    description:
      "Planlegg middag for en gruppe i Sandnes sentrum. Se priser fra menyen og spør Spor 3 om bord til firmamiddag, bursdag eller en kveld med venner.",
  },
  {
    path: "/uteservering",
    title: "Uteservering i Sandnes sentrum | Spor 3",
    description:
      "Se menyen, finn kjøkkentidene og ring oss om utebord i Kirkegata 1. Spor 3 har uteservering med parasoller og varmeovner rett ved Sandnes sentrum stasjon.",
  },
  {
    path: "/arrangementer",
    title: "Temakvelder og arrangementer i Sandnes | Spor 3",
    description:
      "Les om tidligere temakvelder med hummer, lutefisk og biff hos Spor 3 i Sandnes. Ta kontakt for å høre om nye datoer, meny og påmelding.",
    image: "biff",
  },
  // No description means these pages are excluded from both the sitemap and search.
  // Keep seasonal previews out of search until the restaurant confirms details.
  { path: "/julebord", title: "Julebord i Sandnes | Spor 3" },
  { path: "/17-mai", title: "17. mai i Sandnes sentrum | Spor 3" },
];

const englishCopy: Record<PagePath, [title: string, description?: string]> = {
  "/": [
    "Restaurant and gastropub in Sandnes | Spor 3",
    "Book a table across from Sandnes sentrum station. Explore the menu, kitchen hours and directions to Spor 3 at Kirkegata 1.",
  ],
  "/meny": [
    "Menu, prices and allergens | Spor 3 Sandnes",
    "See the full Spor 3 food menu in English, including steak, burgers, pizza, pub food and desserts. Prices in Norwegian kroner.",
  ],
  "/biff": [
    "Steak in Sandnes | Spor 3",
    "Discover our marinated beef fillet. Compare portions, sides and prices and reserve a table by Sandnes sentrum station.",
  ],
  "/burger": [
    "Burgers in Sandnes | Spor 3",
    "Choose between the Ulf burger with chilli mayo and jalapeños and our BBQ Cheeseburger Special. See ingredients, prices and sides.",
  ],
  "/om-spor-3": [
    "About Spor 3 | Family gastropub in Sandnes",
    "Meet the Sanne family and discover the story of our gastropub on Kirkegata, across from Sandnes sentrum station since 2020.",
  ],
  "/anmeldelser": [
    "Guest reviews and press coverage | Spor 3 Sandnes",
    "Read translated reviews from guests and local newspapers covering the food and service at Spor 3 in Sandnes.",
  ],
  "/apningstider-og-kontakt": [
    "Opening hours, directions and contact | Spor 3 Sandnes",
    "Find kitchen and pub hours, contact details and directions to Spor 3, Kirkegata 1, Sandnes, Norway.",
  ],
  "/grupper-og-selskap": [
    "Group dining and celebrations in Sandnes | Spor 3",
    "Planning a birthday, team dinner or gathering in Sandnes? Check menu prices and ask us about seating your group together.",
  ],
  "/uteservering": [
    "Outdoor dining in central Sandnes | Spor 3",
    "Find outdoor seating with parasols and heaters near Sandnes sentrum station. Call ahead for availability and check kitchen hours.",
  ],
  "/arrangementer": [
    "Food events at Spor 3 | Sandnes",
    "Read about past lobster, lutefisk and steak nights in Sandnes and find out how to ask about future food events.",
  ],
  "/julebord": ["Christmas dinner in Sandnes | Spor 3"],
  "/17-mai": ["17 May in Sandnes | Spor 3"],
};

const pages: Page[] = [
  ...norwegianPages,
  ...pagePaths.map((key) => {
    const nb = norwegianPages.find((row) => row.path === key);
    const [title, description] = englishCopy[key];
    if (!nb || !!description !== !!nb.description)
      throw new Error("Missing paired page for " + key);
    return { path: englishPaths[key], title, description, image: nb.image };
  }),
  { path: "/admin", title: "Administrasjon | Spor 3" },
  { path: "/booking", title: "Bestill bord | Spor 3 Sandnes" },
  { path: "/404", title: "Siden finnes ikke | Spor 3 Sandnes" },
];

function Metadata({ path, title, description, image = "stue" }: Page) {
  if (!description) {
    return (
      <>
        <title>{title}</title>
        <meta name="robots" content="noindex" />
      </>
    );
  }

  const { page, english } = resolvePage(path);
  const url = siteUrl + path;
  const photo = `${siteUrl}/images/${image}.jpg`;
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {page && (
        <>
          <link rel="alternate" hrefLang="nb" href={siteUrl + page} />
          <link
            rel="alternate"
            hrefLang="en"
            href={siteUrl + englishPaths[page]}
          />
        </>
      )}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={photo} />
      <meta property="og:locale" content={english ? "en_GB" : "nb_NO"} />
      <meta property="og:site_name" content="Spor 3 Sandnes" />
      <meta name="twitter:card" content="summary_large_image" />
      {page === "/" && (
        <>
          <link
            rel="preload"
            as="image"
            media="(max-width: 680px)"
            href="/images/hero-mobile.webp"
            {...{ fetchpriority: "high" }}
          />
          <link
            rel="preload"
            as="image"
            media="(min-width: 681px)"
            href="/images/hero.webp"
            {...{ fetchpriority: "high" }}
          />
        </>
      )}
    </>
  );
}

export function* renderPages(template: string) {
  const urls: string[] = [];
  for (const page of pages) {
    const head = renderToStaticMarkup(<Metadata {...page} />);
    const body = renderToString(
      <StaticRouter location={page.path}>
        <App />
      </StaticRouter>,
    );
    const html = template
      .replace(
        '<html lang="nb">',
        resolvePage(page.path).english
          ? '<html lang="en">'
          : '<html lang="nb">',
      )
      .replace("<title>Spor 3 Sandnes</title>", () => head)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
    if (page.description) {
      if (
        !html.includes("<h1") ||
        !html.includes('rel="canonical"') ||
        !body.includes("application/ld+json")
      ) {
        throw new Error(`Missing public page content for ${page.path}`);
      }
      urls.push(`  <url><loc>${siteUrl}${page.path}</loc></url>`);
    }
    yield [
      page.path === "/" ? "index.html" : page.path.slice(1) + ".html",
      html,
    ];
  }

  yield [
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
  ];
}
