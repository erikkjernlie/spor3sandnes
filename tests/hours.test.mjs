import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { transformWithEsbuild } from "vite";

const path = "src/data/place.ts";
const { code } = await transformWithEsbuild(await readFile(path, "utf8"), path);
const { osloTime, upcomingSundays } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);

test("Søndagsmiddag følger lokal dato, sommertid og avvik i kjøkkentidene", () => {
  const exceptions = [
    {
      date: "2027-03-28",
      open: "15:00",
      close: "23:00",
      kitchen: null,
      kitchenClose: null,
    },
    {
      date: "2027-04-04",
      open: "14:00",
      close: "23:00",
      kitchen: "14:30",
      kitchenClose: "20:00",
    },
  ];
  const today = osloTime(new Date("2027-03-27T23:00Z")).date;
  assert.deepEqual(
    upcomingSundays(today, exceptions).map(
      ({ date, kitchen, kitchenClose }) => [date, kitchen, kitchenClose],
    ),
    [
      ["2027-03-28", null, null],
      ["2027-04-04", "14:30", "20:00"],
      ["2027-04-11", "15:00", "21:00"],
    ],
  );
  assert.equal(upcomingSundays("2027-03-29", exceptions)[0].date, "2027-04-04");
  assert.equal(upcomingSundays("2026-12-29", [])[0].date, "2027-01-03");
});

test("Én stengt dag, forrige kveld, neste servering og retur til ukeplan", () => {
  const closed = {
    date: "2027-05-16",
    open: null,
    close: null,
    kitchen: null,
    kitchenClose: null,
  };
  const monday = {
    date: "2027-05-17",
    open: "13:00",
    close: "01:30",
    kitchen: "13:30",
    kitchenClose: "00:45",
  };
  const clock = (time) =>
    osloTime(new Date("2027-05-" + time + ":00+02:00"), [closed, monday]);
  assert(clock("16T00:20").pastMidnight);
  assert(!clock("16T00:30").open);
  assert(!clock("16T17:00").open);
  assert.equal(clock("16T17:00").nextKitchen.date, monday.date);
  assert(!clock("17T00:10").open);
  assert(clock("17T13:00").open);
  assert(clock("18T00:44").lateKitchen);
  assert(!clock("18T00:45").lateKitchen);
  assert(!clock("18T01:30").open);
  assert.equal(clock("18T16:40").today.open, "17:00");
  assert.equal(clock("18T16:40").today.kitchen, null);
});

test("Datoer følger norsk tid ved skiftet til sommertid og vintertid", () => {
  for (const [utc, date] of [
    ["2027-03-27T23:00Z", "2027-03-28"],
    ["2027-03-28T22:00Z", "2027-03-29"],
    ["2027-10-30T22:00Z", "2027-10-31"],
    ["2027-10-31T22:30Z", "2027-10-31"],
  ])
    assert.equal(osloTime(new Date(utc)).date, date);
});
