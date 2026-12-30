import type { resolvePage } from "@/language";
import {
  steak,
  ulfBurger,
  bbqBurger,
  steakSandwich,
  nachos,
  fishAndChips,
  dishId,
  localizeItem,
} from "./menu";
import {
  hours,
  kitchenClose,
  mapUrl,
  bookingUrl,
  phone,
  stationInfo,
} from "./place";

export interface Question {
  id: string;
  question: string;
  answer: string;
  href: string;
  link: string;
}

// Keep consecutive days with the same kitchen hours together.
function kitchenWeek(english: boolean) {
  const groups: { first: string; last: string; start: string | null }[] = [];
  for (const row of hours) {
    const label = english ? row.day : row.label.toLowerCase();
    const prev = groups[groups.length - 1];
    if (prev && prev.start === row.kitchen) prev.last = label;
    else groups.push({ first: label, last: label, start: row.kitchen });
  }
  return groups
    .map(({ first, last, start }) => {
      const days = first === last ? first : first + "–" + last;
      const times = start
        ? start + "–" + kitchenClose
        : english
          ? "closed"
          : "stengt";
      return days.charAt(0).toUpperCase() + days.slice(1) + " " + times + ".";
    })
    .join(" ");
}

export function questionsFor({
  page,
  english,
  t,
  url,
}: ReturnType<typeof resolvePage>): Question[] {
  const call = {
    href: "tel:" + phone,
    link: t("Ring 51 53 69 00", "Call +47 51 53 69 00"),
  };
  const book = { href: bookingUrl, link: t("Bestill bord", "Book a table") };
  const menu = {
    href: url("/meny"),
    link: t("Se hele menyen", "View the menu"),
  };
  switch (page) {
    case "/":
      return [
        {
          id: "location",
          question: t("Hvor ligger Spor 3?", "Where is Spor 3?"),
          answer: t(
            "Spor 3 er en gastropub og restaurant i Kirkegata 1 i Sandnes sentrum. Du finner oss i Folkets Hus, rett over gata fra Sandnes sentrum stasjon.",
            "Spor 3 is a gastropub and restaurant at Kirkegata 1 in central Sandnes, Norway. Look for Folkets Hus just across the street from Sandnes sentrum station.",
          ),
          href: mapUrl,
          link: t("Vis på kart", "Get directions"),
        },
        {
          id: "before-train",
          question: t(
            "Rekker vi å spise før toget?",
            "Can we have dinner before our train?",
          ),
          answer: t(
            "Sandnes sentrum stasjon ligger rett over gata fra Spor 3. Har dere kort tid til avgang, ring 51 53 69 00 og si når toget går. Da kan vi sjekke med kjøkkenet før dere kommer.",
            "Spor 3 is just across the street from Sandnes sentrum station. If you’re short on time, call +47 51 53 69 00 with your departure time so we can check with the kitchen before you arrive.",
          ),
          ...call,
        },
        {
          id: "kitchen",
          question: t("Når serverer dere mat?", "When do you serve food?"),
          answer:
            kitchenWeek(english) +
            t(
              " På helligdager kan tidene variere.",
              " Holiday hours may vary.",
            ),
          href: "#apningstider",
          link: t("Se alle åpningstider", "View opening hours"),
        },
        {
          id: "signature",
          question: t(
            "Hva er signaturretten på Spor 3?",
            "What is your signature dish?",
          ),
          answer: t(
            `Husets signaturrett er marinert indrefilet av okse med fries og valgfri saus. Den minste porsjonen koster ${steak.price} kr. Jakob anbefaler peppersausen.`,
            `Our signature dish is marinated beef fillet with fries and your choice of sauce, from ${steak.price} kr. Jakob recommends the pepper sauce.`,
          ),
          href: url("/biff"),
          link: t("Se porsjoner og priser", "See portions and prices"),
        },
        {
          id: "sunday-dinner",
          question: t(
            "Hva kan vi spise til søndagsmiddag?",
            "What can we order for Sunday dinner?",
          ),
          answer: t(
            `På Spor 3 i Sandnes sentrum kan du blant annet velge marinert indrefilet fra ${steak.price} kr eller Ulf-burger med jalapeños til ${ulfBurger.price} kr. Sjekk kjøkkentiden for søndagen du vil komme.`,
            `At Spor 3 in central Sandnes, try the marinated beef fillet from ${steak.price} kr or the Ulf burger with jalapeños for ${ulfBurger.price} kr. Check the kitchen hours for the Sunday you plan to visit.`,
          ),
          href: url("/sondagsmiddag"),
          link: t("Planlegg søndagsmiddagen", "Plan Sunday dinner"),
        },
        {
          id: "outdoors",
          question: t(
            "Har Spor 3 uteservering?",
            "Can we eat outside at Spor 3?",
          ),
          answer: t(
            "Ja, vi har utebord i Kirkegata med parasoller og varmeovner. Ring oss på 51 53 69 00 samme dag for å sjekke om uteplassen er åpen.",
            "Yes, our terrace on Kirkegata has parasols and outdoor heaters. Call +47 51 53 69 00 on the day to check if it’s open.",
          ),
          href: url("/uteservering"),
          link: t("Mer om uteserveringen", "Explore outdoor dining"),
        },
        {
          id: "reservations",
          question: t("Hvordan bestiller vi bord?", "How do we book a table?"),
          answer: t(
            "Velg dato, tidspunkt og antall gjester i bordbestillingen. Hvis du ikke finner plass til hele gruppen, kan du ringe oss på 51 53 69 00.",
            "Select your date, time and party size when booking online. If you can’t find a table for the whole group, call +47 51 53 69 00.",
          ),
          ...book,
        },
      ];
    case "/meny": {
      const weekend = hours
        .filter((row) => row.day === "Saturday" || row.day === "Sunday")
        .map((row) => {
          const day = t(row.label, row.day);
          if (!row.kitchen)
            return t(
              `${day} er kjøkkenet stengt.`,
              `The kitchen is closed on ${day}.`,
            );
          if (row.open !== row.kitchen)
            return t(
              `${day} åpner gastropuben kl. ${row.open}, og kjøkkenet serverer mat fra ${row.kitchen} til ${kitchenClose}.`,
              `On ${day} the pub opens at ${row.open} and the kitchen serves food from ${row.kitchen} to ${kitchenClose}.`,
            );
          return t(
            `${day} serverer vi mat fra ${row.kitchen} til ${kitchenClose}.`,
            `On ${day} we serve food from ${row.kitchen} to ${kitchenClose}.`,
          );
        })
        .join(" ");
      const answers: Question[] = [
        {
          id: "pub-food",
          question: t(
            "Hva slags pubmat serverer dere?",
            "What pub food do you serve?",
          ),
          answer: t(
            `På Spor 3 i Sandnes sentrum får du blant annet nachos med tacokjøtt til ${nachos.price} kr og fish & chips med remulade til ${fishAndChips.price} kr. Kjøkkenet stenger før baren.`,
            `At Spor 3 in central Sandnes, try the nachos with seasoned minced beef for ${nachos.price} kr or fish & chips with remoulade for ${fishAndChips.price} kr. The kitchen closes before the bar.`,
          ),
          href: "#pubmat",
          link: t("Se all pubmaten", "See all pub food"),
        },
        {
          id: "weekend",
          question: t(
            "Når kan vi spise i helgen?",
            "When can we eat at the weekend?",
          ),
          answer:
            weekend +
            t(" Helligdager kan ha andre tider.", " Holiday hours may vary."),
          href: url("/sondagsmiddag") + "#sondager",
          link: t("Se kommende søndager", "Check upcoming Sundays"),
        },
      ];
      const under200 = [steakSandwich, nachos].filter(
        (item) => item.price < 200,
      );
      if (under200.length) {
        const examples = under200.map(
          (item) =>
            localizeItem(item, english).name +
            t(" til ", " for ") +
            item.price +
            " kr",
        );
        answers.push({
          id: "under-200",
          question: t(
            "Hva kan jeg spise for under 200 kr?",
            "What can I order for under NOK 200?",
          ),
          answer:
            t("Prøv ", "Try ") + examples.join(t(" eller ", " or ")) + ".",
          href: "#" + dishId(under200[0]),
          link: t("Se retten og allergenene", "See the dish and allergens"),
        });
      }
      return answers;
    }
    case "/sondagsmiddag":
      return [
        {
          id: "dinner-for-two",
          question: t("Hva koster biff for to?", "How much is steak for two?"),
          answer: t(
            `To porsjoner marinert indrefilet på 100 g koster ${2 * steak.price} kr til sammen. Velger begge 160 g, blir det ${2 * steak.largePrice} kr. Fries og valgfri saus er inkludert. Drikke kommer i tillegg.`,
            `Two 100 g servings of marinated beef fillet cost ${2 * steak.price} kr in total. Two 160 g servings cost ${2 * steak.largePrice} kr. Both options include fries and a choice of sauce. Drinks are extra.`,
          ),
          href: url("/biff"),
          link: t("Se biff og tilbehør", "See steak and sides"),
        },
        {
          id: "sunday-booking",
          question: t(
            "Hvordan finner vi ledige bord på søndag?",
            "How do we check Sunday availability?",
          ),
          answer: t(
            "Velg søndagen og antall gjester i bordbestillingen for å se ledige tider. Velg et tidspunkt mens kjøkkenet er åpent hvis dere skal spise.",
            "Choose your Sunday and party size in the booking form to see available times. Pick a time during kitchen hours if you’re coming for dinner.",
          ),
          ...book,
        },
      ];
    case "/biff":
      return [
        {
          id: "portions",
          question: t(
            "Hva koster en biffmiddag på Spor 3?",
            "How much is a steak dinner at Spor 3?",
          ),
          answer: t(
            `På Spor 3 koster 100 g marinert indrefilet ${steak.price} kr og 160 g koster ${steak.largePrice} kr. Fries og valgfri saus følger med begge størrelsene.`,
            `Our marinated beef fillet comes in two sizes, 100 g for ${steak.price} kr or 160 g for ${steak.largePrice} kr. Both come with fries and your choice of sauce.`,
          ),
          ...book,
        },
        {
          id: "pepper-sauce",
          question: t(
            "Hvilken saus anbefaler Jakob til indrefileten?",
            "Which sauce does Jakob recommend with the fillet?",
          ),
          answer: t(
            "Jakob Sanne anbefaler husets peppersaus til den grillede indrefileten. Han har finjustert marinaden i over 30 år.",
            "Jakob Sanne recommends the house pepper sauce with the grilled beef fillet. He’s spent over 30 years refining the marinade.",
          ),
          href: url("/anmeldelser") + "#sekser",
          link: t(
            "Les hva Sandnesposten mente",
            "Read the local paper’s verdict",
          ),
        },
        {
          id: "other-steaks",
          question: t(
            "Har dere andre biffretter?",
            "What other steak dishes do you serve?",
          ),
          answer: t(
            `Ja, i biffsnadder deluxe får du strimler av indrefilet med løk, paprika, fries og valgfri saus. Vi har også steak sandwich med marinert roastbiff, løk og remulade på husets focaccia til ${steakSandwich.price} kr.`,
            `Yes. Our deluxe beef strips come with onions, peppers, fries and your choice of sauce. We also serve a steak sandwich with marinated roast beef, onion and remoulade on house focaccia for ${steakSandwich.price} kr.`,
          ),
          href: url("/meny") + "#biff",
          link: t("Se alle biffrettene", "See all steak dishes"),
        },
      ];
    case "/burger":
      return [
        {
          id: "spicy",
          question: t(
            "Hva skiller de to burgerne på Spor 3?",
            "How do the two burgers at Spor 3 differ?",
          ),
          answer: t(
            `Ulf-burgeren har jalapeños og chilimayo og koster ${ulfBurger.price} kr. BBQ Cheeseburger spesial får du med husets BBQ-saus og hjemmelaget dressing til ${bbqBurger.price} kr. Begge er storfeburgere på 150 g med ost i briochebrød.`,
            `The Ulf burger comes with jalapeños and chilli mayo for ${ulfBurger.price} kr. The BBQ Cheeseburger Special comes with house BBQ sauce and homemade dressing for ${bbqBurger.price} kr. Both have a 150 g beef patty and cheese in a brioche bun.`,
          ),
          ...book,
        },
        {
          id: "ulf",
          question: t(
            "Hvorfor heter den Ulf-burgeren?",
            "Why is it called the Ulf burger?",
          ),
          answer: t(
            "Spillere, supportere og samarbeidspartnere fra Sandnes Ulf smakte på tre burgere før 2026-sesongen. Burgeren med jalapeños og chilimayo fikk flest stemmer og ble Ulf-burgeren på Spor 3.",
            "Players, fans and sponsors of local football club Sandnes Ulf tried three burgers before the 2026 season. The one with jalapeños and chilli mayo won the vote and became the Ulf burger at Spor 3.",
          ),
          href: url("/meny") + "#" + dishId(ulfBurger),
          link: t(
            "Se Ulf-burgeren på menyen",
            "Find the Ulf burger on the menu",
          ),
        },
        {
          id: "sides",
          question: t(
            "Følger det med fries?",
            "Do the burgers come with fries?",
          ),
          answer: t(
            "Begge burgerne serveres med fries og to dipper. Til Ulf-burgeren kan du velge løkringer i stedet for fries.",
            "Both burgers come with fries and two dips. With the Ulf burger you can choose onion rings instead of fries.",
          ),
          href: url("/meny") + "#burger",
          link: t("Se burgere og allergener", "See burgers and allergens"),
        },
      ];
    case "/grupper-og-selskap":
      return [
        {
          id: "groups",
          question: t(
            "Hvordan får vi bord til hele gruppen?",
            "Can our whole group sit together?",
          ),
          answer: t(
            "Ring Spor 3 eller send oss en e-post med dato, klokkeslett og antall gjester. Vi sjekker bordene for den aktuelle kvelden. Avtal plassering med oss før dere bestiller flere separate bord.",
            "Call or email Spor 3 with the date, time and number of guests. We’ll check the seating plan for that evening. Talk to us before making several separate bookings.",
          ),
          ...call,
        },
        {
          id: "team-dinner",
          question: t(
            "Må vi velge samme rett til firmamiddagen?",
            "Does everyone need to order the same dish for a team dinner?",
          ),
          answer: t(
            "Det avklarer vi med dere når vi vet hvor mange dere blir og når dere vil spise. Fortell oss gjerne hvilke retter dere vurderer og hva dere vil bruke per person.",
            "We’ll check with the kitchen once we know your group size and preferred time. Tell us which dishes you have in mind and your budget per person.",
          ),
          ...menu,
        },
        {
          id: "birthday",
          question: t(
            "Hvordan avtaler vi en bursdagsmiddag?",
            "How do we arrange a birthday dinner?",
          ),
          answer: t(
            "Ring oss eller send en e-post med ønsket dato, tid og antall gjester. Ta kontakt før dere bestiller hvis noen har allergier eller dere har spesielle ønsker for feiringen.",
            "Call or email with your preferred date, time and party size. Please contact us before booking if anyone has allergies or you have special plans for the celebration.",
          ),
          href: url("/meny") + "#allergener",
          link: t("Les om allergener", "Read about allergens"),
        },
        {
          id: "christmas",
          question: t(
            "Hvem kan vi spørre om julebord?",
            "Who can we ask about Christmas dinner?",
          ),
          answer: t(
            "Send en forespørsel direkte til Spor 3 med ønskede datoer og budsjett per person. Vi avklarer meny og plass med dere.",
            "Send your preferred dates and budget per person directly to Spor 3 so we can discuss the menu and availability.",
          ),
          href: url("/julebord"),
          link: t("Spør om julebord", "Ask about Christmas dinner"),
        },
      ];
    case "/apningstider-og-kontakt":
      return [
        {
          id: "train",
          question: t(
            "Hvilken stasjon skal jeg gå av på?",
            "Which train station should I use?",
          ),
          answer: t(
            "Gå av på Sandnes sentrum stasjon. Spor 3 ligger i Folkets Hus i Kirkegata 1, rett over gata. Kommer du med bil, er det parkeringshus ved stasjonen.",
            "Get off at Sandnes sentrum station. Spor 3 is across the street in Folkets Hus at Kirkegata 1. If you’re driving, there is a car park by the station.",
          ),
          href: english ? stationInfo.en : stationInfo.nb,
          link: t(
            "Se stasjonen hos Bane NOR",
            "Station information from Bane NOR",
          ),
        },
        {
          id: "bar",
          question: t(
            "Serverer dere mat hele åpningstiden?",
            "Do you serve food whenever the pub is open?",
          ),
          answer:
            t(
              "Nei, kjøkkenet har egne åpningstider. ",
              "No. The kitchen has its own hours. ",
            ) + kitchenWeek(english),
          ...menu,
        },
        {
          id: "holidays",
          question: t(
            "Gjelder de vanlige tidene 17. mai?",
            "Do regular hours apply on 17 May?",
          ),
          answer: t(
            "Åpningstider og matservering på nasjonaldagen kan avvike fra en vanlig uke. Ta kontakt før du planlegger måltidet.",
            "Opening hours and food service on Norway’s Constitution Day may differ. Contact us before planning your meal.",
          ),
          href: url("/17-mai"),
          link: t("Spør om 17. mai", "Ask about 17 May"),
        },
      ];
    default:
      return [];
  }
}
