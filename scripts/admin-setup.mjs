import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { createAdminAuth } from "../server/auth.js";

// Keep the password out of command arguments, terminal echo and shell history.
// Only the combined server secret is sent to stdout, so it can go to pbcopy.
if (!process.stdin.isTTY) {
  console.error("Kjør oppsettet i en interaktiv terminal.");
  process.exit(1);
}

const terminal = createInterface({
  input: process.stdin,
  output: new Writable({
    write(_chunk, _encoding, done) {
      done();
    },
  }),
  terminal: true,
  historySize: 0,
});
async function ask(prompt) {
  process.stderr.write(prompt);
  const value = await terminal.question("");
  process.stderr.write("\n");
  return value;
}

try {
  let password = await ask(
    "Velg passord (skjult), eller trykk Enter for et tilfeldig passord: ",
  );
  if (!password) {
    password = randomBytes(18).toString("base64url");
    console.error("Generert passord, lagre i passordbehandleren: " + password);
  } else if (password !== (await ask("Gjenta passordet: "))) {
    throw new Error("Passordene er ikke like.");
  }
  const value = await createAdminAuth(password);
  console.error("Hemmelig verdi til ADMIN_AUTH:");
  process.stdout.write(value + (process.stdout.isTTY ? "\n" : ""));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  terminal.close();
}
