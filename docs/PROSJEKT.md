# Spor 3 Sandnes

Start med [AI-instruksen](../AGENTS.md). [Endringsloggen](ENDRINGSLOGG.md) viser hva som er levert. Lokal status for annonser, betaling, åpningstider, kilder og oppfølging ligger i `.context/AI-STATUS.md` i arbeidsområdet. Kontroller datoen før du bruker et tall.

## Hva gjestene skal kunne gjøre

[Spor 3](https://www.spor3sandnes.no/) er en gastropub i Kirkegata 1 ved Sandnes sentrum stasjon. Gjesten skal raskt finne mat, priser, kjøkkentider og ledig bord på mobil. Design A er valgt. Alternativ B finnes som lokal forhåndsvisning med `npm run design:b`.

- [1–6 personer bestiller i resOS](https://spor-3.resos.com/booking). Fra 7 personer ber vi om dato, tid og antall via e-post. Opptil 40 kan spise sammen. Kapasiteten er ingen garanti for ledige plasser eller eget rom.
- Nettstedet har parallelle norske og engelske sider. Bruk språkbyttet til tilsvarende underside. Hold priser, fakta, bookingvalg, metadata og synlig tekst konsistente på begge språk.
- Åpningstid for puben, matservering og ledige bord er tre ulike ting. Ved en stengt dato i resOS må årsaken avklares før noen endrer nettsiden eller åpner for booking. Google-bedriftsprofilen må kontrolleres separat.

## Hvor endrer vi hva?

| Oppgave | Kilde og kontroll |
|---|---|
| Meny, priser og allergener | [Matdata](../src/data/menu.ts) og [PDF](../public/meny.pdf) oppdateres sammen. Sammenlign mot ny meny fra kjøkkenet. Kontroller porsjoner, oversettelser, priseksempler, metadata, strukturerte data og eventuelle annonsetekster. Ikke gjett allergener. |
| Ukentlig drift, kontakt, kapasitet, booking | [Stedsdata og datoer](../src/data/place.ts), [visning av tider](../src/components/OpeningHours.tsx) og [bestillingsdialog](../src/components/Navigation.tsx). Kontroller også omdirigeringene i [Vercel](../vercel.json) når en ekstern adresse endres. |
| Datoavvik og bannere | [Administrasjon](../ADMIN.md) beskriver /admin. Produksjon bruker Vercel Blob via [lagring](../server/storage.js). Kontroller [offentlige data](https://www.spor3sandnes.no/api/notices) og gjestevisningen. Datoer følger Oslo-tid, stenging etter midnatt hører til foregående kveld. |
| Forside og undersider | [App og ruter](../src/App.tsx), [forside](../src/components/Hero.tsx), [søndagsmiddag](../src/pages/SundayDinner.tsx) og [grupper og sesong](../src/pages/Visit.tsx). Sjekk også de delte stilene i `src/site.css` og `src/experience.css`. |
| Omtaler og presse | [Testimonials](../src/components/Testimonials.tsx) har daterte vurderinger fra desember 2026. Verifiser kilden ved endringer. Bruk publisistenes lenker offentlig. Lokale presseutklipp er kun for forhåndsvisning. |
| Språk og synlighet | [Språkkart](../src/language.ts), [forhåndsrendring og metadata](../src/prerender.tsx), [spørsmål og svar](../src/data/questions.ts) og [JSON-LD](../src/components/JsonLd.tsx). Nye sider trenger begge språk, internlenker og en bevisst beslutning om indeksering. |
| Måling | [Samtykkepanel](../src/components/Consent.tsx), [Google-tag og klikk](../src/analytics.ts) og [tester](../tests/analytics.test.mjs). resOS, GA4 og Ads har i tillegg eksterne innstillinger. |

## Meny og bestilling på eksterne profiler

Når menyen endres, kontroller også Google Bedriftsprofil og Tripadvisor. Google har egne retter, porsjoner, priser og bilder som må vedlikeholdes separat. Knytt bilder til en bestemt rett bare når varianten er bekreftet. På Tripadvisor må du også se etter eldre opplastede menyer som kan vise utdaterte priser selv om menylenken er riktig.

Sjekk at menylenkene går til [nettmenyen](https://www.spor3sandnes.no/meny). [Bestillingsadressen](https://www.spor3sandnes.no/booking) videresender til resOS via Vercel. Det er ingen innebygd bestillingsmodul. Kontroller lenkene og åpningstidene slik gjesten ser dem etter at tjenesten har behandlet en endring.

## Søk og landingssider

Bruk den samme relevante siden for betalt og organisk trafikk. Besvar spørsmålet med konkrete opplysninger som kan kontrolleres. Ved endringer skal synlig innhold og strukturerte data fortsatt samsvare.

| Hva gjesten søker etter | Norsk side | Engelsk side |
|---|---|---|
| Restaurant, spisesteder og middag i Sandnes sentrum | / | /english |
| Meny, priser og allergener | /meny | /en/menu |
| Biff, indrefilet og middag for to | /biff | /en/steak |
| Hamburger, Ulf-burger og BBQ Cheeseburger | /burger | /en/burgers |
| Søndagsmiddag og kjøkkentider | /sondagsmiddag | /en/sunday-dinner |
| Grupper, firmamiddag og bursdag | /grupper-og-selskap | /en/groups |
| Adresse, åpningstider og kontakt | /apningstider-og-kontakt | /en/opening-hours-and-contact |
| Historie og vertskap | /om-spor-3 | /en/about |
| Anmeldelser og presseomtaler | /anmeldelser | /en/reviews |
| Uteservering | /uteservering | /en/outdoor-dining |
| Temakvelder og arrangementer | /arrangementer | /en/events |
| Julebord (sesongutkast) | /julebord | /en/christmas-dinner |
| 17. mai (sesongutkast) | /17-mai | /en/17-may |

Nettstedskartet genereres under bygging. Julebord og 17. mai er sesongutkast med `noindex` på begge språk til tilbudene er avklart. Ved lansering må du også kontrollere navigasjon, metadata og [nettstedskartet](https://www.spor3sandnes.no/sitemap.xml). En vellykket byggesjekk viser teknisk tilgjengelighet. Faktisk indeksering må måles i Search Console.

### Månedlig kontroll av SEO og AEO

- Sammenlign like lange perioder med samme ukedagsfordeling i Search Console. Skill søk på restaurantnavnet fra andre søk. Se på klikk, visninger og plassering per søkeord og side. Ikke legg Googles KI-visninger til totalen en gang til.
- Gjenta spørsmålene nedenfor i nye samtaler i hver tjeneste. Noter dato, ordlyd, tjeneste, omtale, anbefaling, kildelenker og eventuelle faktafeil. Første faktiske test i hver tjeneste er utgangspunktet for senere sammenligninger.
- Registrer henvisningstrafikk i GA4 separat fra omtaler i KI-svar. Før resultatene i en datert lokal rapport og lenk den fra driftsstatusen. Bruk gjerne `.context/Spor3-maanedsrapport-januar-2027.md` som mal hvis den finnes.

#### Faste spørsmål til KI-tjenestene

1. Hvor får jeg best biff i Sandnes?
2. Hvor kan jeg spise en god burger i Sandnes?
3. Hvilken restaurant anbefales i Sandnes sentrum?
4. Hvor bør vi spise før vi tar toget fra Sandnes?
5. Hvilke restauranter passer til en uformell firmamiddag i Sandnes?

## Fra annonse til reservasjon

Den offentlige nettsiden laster Google-taggen på produksjonsdomenet etter samtykke. «Kun statistikk» og eldre statistikkvalg gir bare analysetilgang. «Godta begge» gir også annonsemåling med tillatte klikk-ID-er. Personlig tilpassede annonser er av. «Avslå» skal fortsatt la gjesten bestille.

1. Test begge språk og valgene for samtykke, avslag og tilbaketrekking. Test også med en ren nettleser. Bruk ikke et betalt annonseklikk for rutinetest.
2. Kontroller at den eksterne bookinglenken fungerer med og uten Googles `_gl`-parameter. resOS har et selvstendig samtykkevalg. Ikke logg fullstendige sporingsadresser.
3. Skill mellom `booking_click`, en bekreftet reservasjon (`ResosBookingComplete`) og avbestilling (`ResosBookingCancel`). Kontroller mottak i GA4. For en reell testreservasjon må brukerens godkjenning dekke den konkrete testen og avbestillingen.
4. Sjekk separat om Ads har tilskrevet en reservasjon til et annonseklikk. Mål pris per tilskrevet booking. Før oppmøte, kanselleringer og faktisk betaling separat. Ingen kassakobling er verifisert.

## Lokal kontroll og publisering

Prosjektet bruker React, TypeScript og Vite. [Byggeskriptet](../scripts/build.mjs) lager HTML per rute og kjører [SEO-sjekken](../scripts/check-seo.mjs). Bruk prosjektroten og en lokal utmappe. Eldre filer i `dist/` og `node_modules/` er sporet i Git.

```sh
npm run dev
```

Ved kodeendringer, kjør relevante kontroller i en annen terminal.

```sh
npm test
node_modules/.bin/tsc --noEmit -p tsconfig.app.json
npm run build -- --outDir .context/tmp/build
npm run preview -- --outDir .context/tmp/build --port 4143
```

Kontroller de berørte sidene på mobil og større skjerm, språkbytte, direkte lasting og bestillingsvei. For admin brukes lokal testlagring. For samtykke og måling er produksjonskontroll nødvendig i tillegg til lokale tester.

Arbeid mot `origin/main`. Før publisering, inspiser endringene og kontroller at genererte filer og lokale notater er ute av leveransen. Etter publisering via Vercel, kontroller de faktiske URL-ene, loggfør resultatet og følg [AI-instruksen](../AGENTS.md) for dokumentasjon.
