# Spor 3 Sandnes – instruks for AI

## Ved oppstart

1. Les [prosjektoversikten](docs/PROSJEKT.md) og de nyeste oppføringene øverst i [endringsloggen](docs/ENDRINGSLOGG.md).
2. Les `.context/AI-STATUS.md` dersom den finnes. Den inneholder lokale beslutninger, driftsstatus og uferdige oppgaver. Mangler filen, sjekk gjeldende tilstand i relevante systemer før du konkluderer. Ikke gjenskap kontostatus fra gamle planer.
3. Les [ADMIN.md](ADMIN.md) ved arbeid med meny, banner, åpningstider eller administrasjon. Sjekk `git status --short --branch` før filendringer. Ta vare på andres arbeid.
4. Bruk siste beskjed fra brukeren som oppdrag. En åpen oppgave i dokumentasjonen er ingen fullmakt til publisering, pengebruk, meldinger, reservasjoner eller kontoendringer.

Ved bytte av arbeidsområde følger bare filer som ligger i den aktuelle Git-versjonen automatisk med fra prosjektet. For å videreføre lokale notater, ta med `.context/AI-STATUS.md` og relevante rapporter og CSV-filer den viser til. Kontroller lenkene. Unngå å kopiere hele `.context/`, som kan inneholde hemmeligheter og private vedlegg.

## Oppdater dokumentasjonen som del av oppgaven

Oppdater dokumentasjonen på eget initiativ i samme oppgave, uten å vente på at brukeren ber om det. Dette gjelder også arbeid uten kodeendringer, for eksempel i resOS, Google Ads, GA4, Google Bedriftsprofil, Tripadvisor, Search Console og Vercel. Det finnes ingen bakgrunnssynkronisering med disse tjenestene.

Ved parallelt arbeid, les siste versjon av de berørte notatene rett før lagring og bevar andres oppføringer. Hvis en annen tråd har behandlet samme sak, sjekk hva som faktisk ble lagret før du gjentar et tiltak. Oppgi dato og kilde i den lokale statusen, og skill forslag fra innsendte endringer og offentlig bekreftede resultater.

| Når noe endres | Oppdater før du avslutter |
|---|---|
| Kode, innhold, funksjon, tester eller drift av nettstedet | Skriv en kort oppføring i [endringsloggen](docs/ENDRINGSLOGG.md). Rett også berørte rutiner i [prosjektoversikten](docs/PROSJEKT.md) eller [ADMIN.md](ADMIN.md). |
| Kontoer, tilganger, kampanjer, budsjetter, publisering, målinger, driftsavvik eller brukerbeslutninger | Oppdater nåsituasjonen og legg til en datert linje i loggen i `.context/AI-STATUS.md`. Opprett filen lokalt ved behov. Legg kontospesifikke detaljer bare der. |
| Flere av disse samtidig | Oppdater alle relevante steder. En oppgave som stopper underveis skal dokumentere hva som faktisk ble lagret, hva som mangler og neste trygge steg. |

Før én oppføring per sammenhengende oppgave, også ved feil som etterlater endringer. Rene spørsmål uten nye funn eller beslutninger trenger ingen logg. Bruk dato i Europe/Oslo, nyeste først. Skill mellom plan, lokalt arbeid, publisert og verifisert. Erstatt foreldet nåstatus, behold historikken.

**Mal for en oppføring**

    ## ÅÅÅÅ-MM-DD · Kort beskrivelse
    - Endret … fordi …
    - Kontrollert … i … med resultat …
    - Gjenstår … / ingen kjente oppfølgingspunkter

## Før du svarer

- Kontroller virkningen der endringen ble gjort. En publisering krever kontroll av produksjon før du kaller den verifisert. Bruk relevante tester i prosjektoversikten.
- Gå gjennom endringene med `git status --short` og `git diff --check`. Les også nye filer og lokale notater som ikke vises i diffen. Kontroller at oppdateringen svarer på hva som er gjort, hva som er verifisert og hva neste økt må vite.
- Ved endringer, oppgi kort i svaret hva du dokumenterte og hvor. Ved publisering av kode følger den delbare dokumentasjonen med endringen.
- Hold passord, kortdata, kundeopplysninger, autentiseringslenker, engangskoder og tokens ute av alle notater. Hold `.context/` utenfor Git og nettstedet. Bruk `.context/tmp/` til midlertidige filer.
