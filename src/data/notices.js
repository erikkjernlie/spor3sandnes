// Only public, scheduled content belongs here. Rebuild each object from the
// allowed fields so extra data from a request never ends up in public Blob.
export const emptyNotices = { banners: [], exceptions: [] };

export function validDay(value) {
  if (typeof value !== "string" || !/^20\d\d-\d\d-\d\d$/.test(value))
    return false;
  const date = new Date(value + "T12:00:00Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
  );
}

function minutes(value) {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value))
    throw new Error("Fyll ut klokkeslettene.");
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

function span(from, to) {
  return (minutes(to) - minutes(from) + 1440) % 1440;
}

function exception(row) {
  const { date, open, close, kitchen, kitchenClose } = row ?? {};
  if (!validDay(date)) throw new Error("Velg en gyldig dato.");
  if (
    open === null &&
    close === null &&
    kitchen === null &&
    kitchenClose === null
  )
    return { date, open, close, kitchen, kitchenClose };
  const length = span(open, close);
  if (!length) throw new Error("Åpning og stenging må ha ulike klokkeslett.");
  if (kitchen !== null || kitchenClose !== null) {
    const food = span(kitchen, kitchenClose);
    if (!food || kitchen < open || span(open, kitchen) + food > length)
      throw new Error("Kjøkkentidene må være innenfor pubens åpningstid.");
  }
  return { date, open, close, kitchen, kitchenClose };
}

function message(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 140)
    throw new Error("Skriv en tekst på begge språk, maks 140 tegn per språk.");
  return value.trim();
}

function banner(row) {
  const { start, end, nb, en, link } = row ?? {};
  if (!validDay(start) || !validDay(end) || end < start)
    throw new Error("Sjekk første og siste visningsdag.");
  if (!["hours", "booking", "none"].includes(link))
    throw new Error("Velg en gyldig lenke.");
  return { start, end, nb: message(nb), en: message(en), link };
}

export function parseNotices(value) {
  if (!Array.isArray(value?.banners) || !Array.isArray(value?.exceptions))
    throw new Error("Ugyldig innhold.");
  if (value.banners.length > 30 || value.exceptions.length > 100)
    throw new Error(
      "Fjern gamle oppføringer først. Det er plass til 30 bannere og 100 avvik.",
    );
  const banners = value.banners
    .map(banner)
    .sort((a, b) => a.start.localeCompare(b.start));
  const exceptions = value.exceptions
    .map(exception)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (banners.some((row, i) => i && banners[i - 1].end >= row.start))
    throw new Error(
      "Det er allerede et banner i denne perioden. Velg andre datoer.",
    );
  if (exceptions.some((row, i) => i && exceptions[i - 1].date === row.date))
    throw new Error("Denne datoen finnes allerede. Rediger den i listen.");
  return { banners, exceptions };
}
