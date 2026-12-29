import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LogOut } from "lucide-react";
import type { Notices } from "@/data/place";
import "./Admin.css";

const Editor = lazy(() => import("./NoticeEditor"));

export interface Snapshot {
  data: Notices;
  version: string;
}

async function request(body?: object) {
  const response = await fetch(
    "/api/admin",
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const result = await response.json();
  if (!response.ok)
    throw Object.assign(new Error(result.error || "Kunne ikke lagre."), {
      status: response.status,
    });
  return result;
}

export default function Admin() {
  const [saved, setSaved] = useState<Snapshot>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);

  async function run(task: () => Promise<void>, initial = false) {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (e) {
      if (e.status === 401) setSaved(undefined);
      if (!initial || e.status !== 401)
        setError(
          e.status ? e.message : "Ingen kontakt med serveren. Prøv igjen.",
        );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void run(async () => setSaved(await request()), true);
  }, []);

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    void run(async () => {
      await request({
        action: "login",
        password: fields.get("password"),
        remember: fields.has("remember"),
      });
      setVisible(false);
      setSaved(await request());
    });
  }

  if (!saved)
    return (
      <main className="admin admin-login">
        <div className="admin-sign">
          <img src="/images/brand.webp" width="110" height="110" alt="Spor 3" />
        </div>
        <div className="admin-entry">
          <form method="post" onSubmit={login}>
            <a href="/">
              <ArrowLeft size={17} />
              Til nettsiden
            </a>
            <h1>Administrasjon</h1>
            <p>Logg inn for å endre bannere og åpningstider på Spor 3.</p>
            <label htmlFor="password">Passord</label>
            <div className="admin-password">
              <input
                id="password"
                name="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                required
                maxLength={256}
              />
              <button
                type="button"
                onClick={() => setVisible(!visible)}
                aria-label={visible ? "Skjul passord" : "Vis passord"}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
            <label className="admin-check">
              <input type="checkbox" name="remember" />
              Husk meg i 90 dager på denne enheten
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="admin-primary" disabled={busy}>
              Logg inn <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </main>
    );

  return (
    <div className="admin">
      <header>
        <div className="admin-wrap">
          <a href="/" title="Til nettsiden">
            <img src="/images/brand.webp" width="64" height="64" alt="Spor 3" />
            Til nettsiden
          </a>
          <button
            disabled={busy}
            onClick={() =>
              run(async () => {
                await request({ action: "logout" });
                setSaved(undefined);
              })
            }
          >
            <LogOut size={17} />
            Logg ut
          </button>
        </div>
      </header>
      <Suspense
        fallback={
          <p className="admin-wrap" role="status">
            Henter redigering …
          </p>
        }
      >
        <Editor
          saved={saved}
          error={error}
          busy={busy}
          clearError={() => setError("")}
          publish={(data, done) =>
            run(async () => {
              setSaved(
                await request({ action: "save", data, version: saved.version }),
              );
              done();
            })
          }
        />
      </Suspense>
    </div>
  );
}
