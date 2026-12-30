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
  groupMailto,
  maxDiningGroup,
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
function kitchenWeek(english: boolean, days = hours) {
  const groups: { first: string; last: string; start: string | null }[] = [];
  for (const row of days) {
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
  const book = {
    href: bookingUrl,
    link: t("Bestill bord for 1–6 personer", "Book a table for 1–6 guests"),
  };
  const group = {
    href: groupMailto(english),
    link: t("Send forespørsel på e-post", "Email a group enquiry"),
  };
  const bookingInfo = t(
    `Bestill bord for 1–6 personer på nett. Er dere 7 eller flere, send oss dato, klokkeslett og antall gjester på e-post. Vi kan ta imot grupper på opptil ${maxDiningGroup} til middag.`,
    `Book online for 1–6 guests. For 7 or more, email us your date, time and party size. We can host groups of up to ${maxDiningGroup} for dinner.`,
  );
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
            "Uteserveringen i Kirkegata er stengt for sesongen. Velkommen inn i gastropuben rett over gata fra Sandnes sentrum stasjon.",
            "Our terrace on Kirkegata is closed for the season. Join us indoors just across from Sandnes sentrum station.",
          ),
          href: url("/uteservering"),
          link: t("Mer om uteserveringen", "Explore outdoor dining"),
        },
        {
          id: "reservations",
          question: t("Hvordan bestiller vi bord?", "How do we book a table?"),
          answer: bookingInfo,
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
          answer:
            bookingInfo +
            t(
              " Velg et tidspunkt mens kjøkkenet er åpent hvis dere skal spise.",
              " Pick a time during kitchen hours if you’re coming for dinner.",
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
          id: "steak-review",
          question: t(
            "Hvilken biff fikk terningkast seks i Sandnesposten?",
            "Which steak earned six out of six from Sandnesposten?",
          ),
          answer: t(
            "Sandnesposten ga den grillede indrefileten på Spor 3 terningkast seks under 100-ugå i Sandnes. I tilbakeblikket 8. oktober 2021 trakk avisen særlig frem det møre kjøttet og peppersausen.",
            "Sandnesposten gave the grilled beef fillet at Spor 3 six out of six during the 100-ugå food festival in Sandnes. In its retrospective on 8 October 2021, the newspaper highlighted the tender beef and pepper sauce.",
          ),
          href: url("/anmeldelser") + "#sekser",
          link: t("Les om terningkastet", "Read about the review"),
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
          href: "#story",
          link: t("Historien bak marinaden", "The story behind the marinade"),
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
          id: "burger-for-two",
          question: t(
            "Hva koster en burgermiddag for to?",
            "How much are two burgers with sides?",
          ),
          answer: t(
            `Én Ulf-burger og én BBQ Cheeseburger spesial koster til sammen ${ulfBurger.price + bbqBurger.price} kr på Spor 3 i Sandnes. Tilbehør og to dipper per person er inkludert. Drikke kommer i tillegg.`,
            `One Ulf burger and one BBQ Cheeseburger Special at Spor 3 in Sandnes cost ${ulfBurger.price + bbqBurger.price} kr in total. A side and two dips per person are included. Drinks are extra.`,
          ),
          href: "#retter",
          link: t("Sammenlign priser og tilbehør", "Compare prices and sides"),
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
    case "/om-spor-3":
      return [
        {
          id: "gastropub",
          question: t(
            "Hva slags mat har dere på gastropuben?",
            "What can I eat at the gastropub?",
          ),
          answer: t(
            `På Spor 3 i Sandnes sentrum får du blant annet marinert indrefilet fra ${steak.price} kr, Ulf-burger til ${ulfBurger.price} kr og fish & chips til ${fishAndChips.price} kr. Kjøkkenet har egne åpningstider.`,
            `At Spor 3 in central Sandnes, try marinated fillet steak from ${steak.price} kr, the Ulf burger for ${ulfBurger.price} kr or fish & chips for ${fishAndChips.price} kr. The kitchen has separate opening hours.`,
          ),
          ...menu,
        },
        {
          id: "gastropub-hours",
          question: t("Når er kjøkkenet åpent?", "When is the kitchen open?"),
          answer:
            kitchenWeek(english) +
            t(
              " Tidene kan variere på helligdager.",
              " Holiday hours may vary.",
            ),
          href: "#apningstider",
          link: t(
            "Se åpningstider for pub og kjøkken",
            "Check pub and kitchen hours",
          ),
        },
      ];
    case "/arrangementer":
      return [
        {
          id: "next-event",
          question: t(
            "Når er neste temakveld i Sandnes?",
            "When is the next food event in Sandnes?",
          ),
          answer: t(
            "Vi har som regel temakvelder på fredager. Ring Spor 3 på 51 53 69 00 for å få vite dato, meny, pris og hvordan du melder deg på neste kveld.",
            "Our food events usually take place on Fridays. Call Spor 3 on +47 51 53 69 00 for the next date, menu, price and booking details.",
          ),
          ...call,
        },
        {
          id: "seasonal-menu",
          question: t(
            "Kan jeg bestille lutefisk og pinnekjøtt hele året?",
            "Can I order lutefisk and pinnekjøtt all year round?",
          ),
          answer: t(
            "Lutefisk og pinnekjøtt har hver sin årlige temakveld på Spor 3. Ingen av rettene står på den faste menyen.",
            "We serve lutefisk and pinnekjøtt on separate annual theme nights at Spor 3. Neither dish is on our regular menu.",
          ),
          ...menu,
        },
      ];
    case "/grupper-og-selskap":
      return [
        {
          id: "groups",
          question: t(
            "Hvor mange kan spise sammen på Spor 3?",
            "How many people can dine together at Spor 3?",
          ),
          answer: t(
            `Vi kan ta imot opptil ${maxDiningGroup} gjester samlet til middag i Sandnes sentrum. Send oss en e-post med dato, klokkeslett og antall gjester hvis dere er 7 eller flere. Vi bekrefter om vi har plass.`,
            `Groups of up to ${maxDiningGroup} can dine together at Spor 3 in central Sandnes. For 7 or more, email us the date, time and number of guests. We’ll confirm availability.`,
          ),
          ...group,
        },
        {
          id: "seating",
          question: t(
            "Kan vi få eget rom eller langbord?",
            "Can we have a private room or one long table?",
          ),
          answer: t(
            "Trenger dere et eget selskapslokale eller vil dere sitte ved ett langbord? Skriv det i e-posten, så avklarer vi hva som er mulig før dere bestiller.",
            "If your group needs a private dining room or a single long table, mention it in your enquiry. Please confirm the seating arrangements with us before booking.",
          ),
          ...group,
        },
        {
          id: "group-dinner-price",
          question: t(
            `Hva kan en biffmiddag for ${maxDiningGroup} koste?`,
            `How much would a steak dinner for ${maxDiningGroup} cost?`,
          ),
          answer: t(
            `Med dagens menypris på ${steak.price} kr for 100 g marinert indrefilet med fries og saus blir det ${(maxDiningGroup * steak.price).toLocaleString("nb-NO")} kr for ${maxDiningGroup} personer før drikke. Dette er et regneeksempel. Spør oss om meny og pris for deres dato.`,
            `At the current menu price of ${steak.price} kr for a 100 g marinated fillet steak with fries and sauce, dinner for ${maxDiningGroup} comes to ${(maxDiningGroup * steak.price).toLocaleString("en-GB")} kr before drinks. This is an example. Ask us about the menu and prices for your date.`,
          ),
          href: url("/biff"),
          link: t("Se biffpriser og tilbehør", "See steak prices and sides"),
        },
        {
          id: "after-work",
          question: t(
            "Når kan vi spise middag etter jobb i Sandnes?",
            "When can we have dinner after work in Sandnes?",
          ),
          answer:
            kitchenWeek(english, hours.slice(0, 5)) +
            t(
              " Vi holder til rett over gata fra Sandnes sentrum stasjon. Helligdager kan ha andre tider.",
              " We’re just across from Sandnes sentrum station. Holiday hours may vary.",
            ),
          href: "#apningstider",
          link: t("Sjekk åpningstidene", "Check opening hours"),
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
            "Send oss en e-post med ønsket dato, tid og antall gjester. Ta kontakt før dere bestiller hvis noen har allergier eller dere har spesielle ønsker for feiringen.",
            "Email us your preferred date, time and party size. Please contact us before booking if anyone has allergies or you have special plans for the celebration.",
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
