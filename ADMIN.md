# Spor 3 – administrasjon

Gå til `/admin` og bruk fellespassordet. «Husk meg» gjelder i opptil 90 dager i samme nettleser. Uten avkrysning varer økten i opptil åtte timer. Bruk utlogging på delte enheter. Et felles passord gir ingen historikk over hvem som gjorde en endring.

## Daglig bruk

- Velg **Banner**, fyll inn norsk og engelsk tekst eller velg en mal. Sjekk begge språk i forhåndsvisningen. Første og siste visningsdag følger norsk tid og er inkludert. Bare ett banner kan vises om gangen.
- Velg **Åpningstider** for hvert datoavvik. Et banner alene endrer ingen klokkeslett. Kjøkkenet kan stenge separat. Stenging etter midnatt hører til kvelden før. Skal det være stengt allerede fra midnatt på julaften, må 23. desember også avsluttes kl. 00.00.
- Lagre for å publisere. Velg en rad i listen for å endre eller fjerne den. Ved samtidig redigering må den som fikk konflikt, laste inn på nytt og legge inn sin endring igjen.
- Sjekk også Google-bedriftsprofilen og Resos ved avvik. Panelet oppdaterer kun nettsiden.
- Send nye menyer til den som drifter siden. Oppdater `src/data/menu.ts` og `public/meny.pdf` i samme endring. Kontroller priser, allergener med kjøkkenet, norsk og engelsk tekst og byggesjekken. Den gamle lenken `/api/menu` går til `/meny.pdf`. Ingen PDF-opplasting eller automatisk oversettelse ligger i panelet.

## Lokal kjøring

1. Kjør `npm run admin:setup` i en privat terminal og velg passord. Tast Enter uten passord for å få et tilfeldig passord. Sett `ADMIN_AUTH=<verdien fra terminalen>` i `.env.local`. Lagre passordet i en passordbehandler. Filen skal aldri sjekkes inn.
2. Kjør `npm run dev` og åpne `/admin` på localhost. Start serveren på nytt etter endring i miljøvariabler. Både dev og lokal Vite-forhåndsvisning lagrer i `.context/tmp/admin-notices.json`, isolert fra produksjon.
3. Kjør `npm test` og `npm run build -- --outDir .context/tmp/build`. Bygget inkluderer SEO-kontroller. For lokal kontroll av produksjonsbygget, kjør `npm run preview -- --outDir .context/tmp/build --port 4143`.

## Aktivering på Vercel

1. Kjør `npm run admin:setup` på nytt for produksjon. Velg et unikt passord og del bare passordet med Jakob via passordbehandleren. I Vercel under Settings → Environment Variables, sett `ADMIN_AUTH` som [Secret for Production](https://vercel.com/docs/environment-variables) før publisering. Lim inn hele verdien fra oppsettet. Den inneholder både passordhash og en tilfeldig signeringsnøkkel. På Mac kan du bruke `npm run --silent admin:setup | pbcopy` for å kopiere verdien direkte. Bruk aldri VITE-prefiks. Bekreft at den eksisterende offentlige Blob-lagringen er tilkoblet med `BLOB_READ_WRITE_TOKEN`.
2. Pålogging er begrenset til fem mislykkede forsøk per IP per ti minutter per kjørende serverinstans. Telleren nullstilles ved kaldstart. For en felles grense på tvers av instanser anbefales en [Vercel Firewall-regel](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for POST til `/api/admin`. Ta høyde for at lagring og utlogging bruker samme rute.
3. Publiser til det ordinære domenet. Admin-API-et avviser andre produksjonsverter enn `www.spor3sandnes.no` og `spor3sandnes.no`. Kontroller at gamle forhåndsvisninger med den utgåtte opplastingsruten ikke har skrivetilgang til dagens lager. Kontroller innlogging, lagring, utlogging, PDF-lenke og norsk og engelsk gjestevisning.
4. Ved mistet telefon eller passordbytte, kjør oppsettet på nytt, erstatt `ADMIN_AUTH` i Vercel og publiser på nytt. Det avslutter alle tidligere økter. Vanlig utlogging sletter bare øktens informasjonskapsel på den aktuelle enheten.

### Hva blir offentlig?

Kun tekst, lenkevalg, datoer og åpningstider lagres i den offentlige filen `site/notices.json`. Også fremtidige og utløpte oppføringer er lesbare der. Ikke legg inn fortrolig informasjon. [Versjonskontroll med ETag](https://vercel.com/docs/vercel-blob/using-blob-sdk) reduserer risikoen for at samtidige endringer overskriver hverandre.

Nettleseren henter endringene fra `/api/notices`. Visningen kan ligge noen minutter etter lagring. Ved feil beholdes siste gyldige data i den åpne fanen. Uten JavaScript eller ved feil på første innlasting vises den faste ukeplanen uten banner eller sanntidsstatus. Datoavvik legges også inn i strukturerte data i nettleseren.
