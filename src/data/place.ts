export const siteUrl = "https://www.spor3sandnes.no";
// Largest group for a seated meal, not the venue's occupancy limit.
export const maxDiningGroup = 40;
export const bookingUrl = "https://spor-3.resos.com/booking";
export const email = "sanne.jakob@gmail.com";
export const phone = "+4751536900";
export const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Spor+3+Kirkegata+1+Sandnes";
export const kitchenClose = "21:00";
export const hours = [
  {
    day: "Monday",
    label: "Mandag",
    open: "17:00",
    close: "00:30",
    kitchen: null,
  },
  {
    day: "Tuesday",
    label: "Tirsdag",
    open: "17:00",
    close: "00:30",
    kitchen: null,
  },
  {
    day: "Wednesday",
    label: "Onsdag",
    open: "17:00",
    close: "00:30",
    kitchen: "17:00",
  },
  {
    day: "Thursday",
    label: "Torsdag",
    open: "17:00",
    close: "00:30",
    kitchen: "17:00",
  },
  {
    day: "Friday",
    label: "Fredag",
    open: "15:00",
    close: "00:30",
    kitchen: "15:00",
  },
  {
    day: "Saturday",
    label: "Lørdag",
    open: "13:00",
    close: "00:30",
    kitchen: "15:00",
  },
  {
    day: "Sunday",
    label: "Søndag",
    open: "15:00",
    close: "00:30",
    kitchen: "15:00",
  },
];

export type Exception = {
  date: string;
  open: string | null;
  close: string | null;
  kitchen: string | null;
  kitchenClose: string | null;
};

export type Banner = {
  start: string;
  end: string;
  nb: string;
  en: string;
  link: "none" | "hours" | "booking";
};
export type Notices = { banners: Banner[]; exceptions: Exception[] };

export function dateLabel(day: string, english = false) {
  return new Date(day + "T12:00:00Z").toLocaleDateString(
    english ? "en-GB" : "nb-NO",
    {
      timeZone: "Europe/Oslo",
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );
}

export function schedule(date: string, exceptions: Exception[] = []) {
  const row = hours[(new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7];
  const special = exceptions.find((entry) => entry.date === date);
  return {
    ...row,
    date,
    kitchenClose: row.kitchen ? kitchenClose : null,
    ...special,
  };
}

// Start from the local calendar date, including today if it is Sunday.
export function upcomingSundays(date: string, exceptions: Exception[]) {
  const first = new Date(date + "T12:00:00Z");
  const untilSunday = (7 - first.getUTCDay()) % 7;
  return [0, 7, 14].map((days) => {
    const sunday = new Date(first);
    sunday.setUTCDate(first.getUTCDate() + untilSunday + days);
    return schedule(sunday.toISOString().slice(0, 10), exceptions);
  });
}

export function osloTime(now: Date, exceptions: Exception[] = []) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Oslo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) =>
    parts.find((item) => item.type === type)!.value;
  const date = [part("year"), part("month"), part("day")].join("-");
  const time = part("hour") + ":" + part("minute");
  // Offset calendar dates, never elapsed hours, across daylight-saving changes.
  const base = Date.parse(date + "T12:00:00Z");
  const offset = (n: number) =>
    schedule(
      new Date(base + n * 86400000).toISOString().slice(0, 10),
      exceptions,
    );
  const today = offset(0);
  const yesterday = offset(-1);
  function overnight(start: string | null, end: string | null) {
    return !!start && !!end && end < start && time < end;
  }
  const pastMidnight = overnight(yesterday.open, yesterday.close);
  const lateKitchen = overnight(yesterday.kitchen, yesterday.kitchenClose);
  const open =
    pastMidnight ||
    (!!today.open &&
      time >= today.open &&
      (today.close < today.open || time < today.close));
  let nextKitchen: ReturnType<typeof schedule> | undefined;
  if (
    !today.kitchen ||
    (today.kitchenClose > today.kitchen && time >= today.kitchenClose)
  ) {
    for (let n = 1; n <= exceptions.length + 7; n++) {
      const candidate = offset(n);
      if (candidate.kitchen) {
        nextKitchen = candidate;
        break;
      }
    }
  }
  return {
    date,
    today,
    open,
    pastMidnight,
    lateKitchen,
    yesterday,
    nextKitchen,
    time,
  };
}

export const tripadvisor =
  "https://no.tripadvisor.com/Restaurant_Review-g226926-d21186516-Reviews-Spor_3-Sandnes_Rogaland_Western_Norway.html";

// Kartverket, address ID 162710598 (Kirkegata 1, EPSG:4326).
export const addressPoint = { latitude: 58.8522831, longitude: 5.7358362 };
export const stationInfo = {
  nb: "https://www.banenor.no/reise-og-trafikk/stasjoner/-s-/sandnes/",
  en: "https://www.banenor.no/en/traffic-and-travel/railway-stations/-s-/sandnes/",
};

export function inquiryMailto(
  english: boolean,
  subject: string,
  message: string,
) {
  const body =
    (english ? "Hello Spor 3!\r\n\r\n" : "Hei Spor 3!\r\n\r\n") +
    message +
    (english ? "\r\n\r\nBest wishes, " : "\r\n\r\nHilsen ");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function groupMailto(english: boolean) {
  const t = (nb: string, en: string) => (english ? en : nb);
  const subject = t("Bord til en gruppe", "Table for a group");
  const message = t(
    "Kan vi sitte sammen hos dere?\r\nDato og klokkeslett: \r\nAntall gjester: \r\nAnledning og ønsker: \r\nBudsjett per person (valgfritt): \r\n\r\nTrenger vi å bestille maten på forhånd?",
    "Can you seat us together?\r\nDate and time: \r\nNumber of guests: \r\nOccasion and requests: \r\nBudget per person (optional): \r\n\r\nDo we need to order the food in advance?",
  );
  return inquiryMailto(english, subject, message);
}
