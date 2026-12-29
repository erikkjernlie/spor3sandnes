import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  Megaphone,
  Pencil,
  Trash2,
} from "lucide-react";
import type { Snapshot } from "./Admin";
import { BannerStrip } from "@/components/Notices";
import {
  dateLabel,
  osloTime,
  schedule,
  type Banner,
  type Exception,
  type Notices,
} from "@/data/place";
import { parseNotices, validDay } from "@/data/notices.js";
import "./NoticeEditor.css";
type Area = keyof Notices;

const templates = [
  [
    "Avvikende åpningstider",
    "Vi har endrede åpningstider. Se hvilke dager det gjelder.",
    "Our hours have changed on selected dates.",
  ],
  [
    "Jul",
    "Se åpningstidene våre for jul og nyttår.",
    "See our opening hours for Christmas and New Year.",
  ],
  [
    "17. mai",
    "Velkommen til Spor 3 på 17. mai!",
    "Celebrate Norwegian Constitution Day with us on 17 May!",
  ],
  [
    "Stengt kjøkken",
    "Kjøkkenet er stengt i dag. Gastropuben er åpen.",
    "The kitchen is closed today. The pub is open.",
  ],
];

function blank(today: string): Banner {
  return { start: today, end: today, nb: "", en: "", link: "hours" };
}

function dayValues(date: string): Exception {
  if (!validDay(date))
    return { date, open: null, close: null, kitchen: null, kitchenClose: null };
  const { open, close, kitchen, kitchenClose } = schedule(date);
  return { date, open, close, kitchen, kitchenClose };
}

function range(start: string | null, end: string | null) {
  return start && end
    ? start + "–" + end + (end < start ? " (+1 dag)" : "")
    : "Stengt";
}

function dayText(day: Exception) {
  return day.open
    ? "Pub " +
        range(day.open, day.close) +
        " · Kjøkken " +
        range(day.kitchen, day.kitchenClose).toLowerCase()
    : "Stengt hele dagen";
}

interface EditorProps {
  saved: Snapshot;
  busy: boolean;
  error: string;
  clearError: () => void;
  publish: (data: Notices, done: () => void) => void;
}
export default function NoticeEditor({
  saved,
  busy,
  error,
  clearError,
  publish,
}: EditorProps) {
  const today = osloTime(new Date()).date;
  const [area, setArea] = useState<Area>("banners");
  const [index, setIndex] = useState(-1);
  const [banner, setBanner] = useState<Banner>(() => blank(today));
  const [day, setDay] = useState<Exception>(() => dayValues(today));
  const [message, setMessage] = useState("");
  const [english, setEnglish] = useState(false);
  const isBanner = area === "banners";
  const editing = index >= 0;
  const data = saved.data;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

  function select(key: Area, i = -1) {
    clearError();
    setMessage("");
    setEnglish(false);
    setArea(key);
    setIndex(i);
    if (key === "banners") setBanner(data.banners[i] ?? blank(today));
    else setDay(data.exceptions[i] ?? dayValues(today));
    window.scrollTo(0, 0);
  }
  const candidate = {
    banners: [...data.banners],
    exceptions: [...data.exceptions],
  };
  if (editing) candidate[area].splice(index, 1);
  if (isBanner) candidate.banners.push(banner);
  else candidate.exceptions.push(day);
  let problem = "";
  try {
    parseNotices(candidate);
  } catch (e) {
    problem = e.message;
  }
  if (!problem && (isBanner ? banner.end : day.date) < today)
    problem = "Velg en dato som ikke er passert.";

  function save(event: FormEvent) {
    event.preventDefault();
    if (problem || busy) return;
    publish(candidate, () => {
      select(area);
      setMessage(
        (local
          ? "Lagret lokalt."
          : "Lagret. Oppdateringen kan ta et par minutter.") +
          (!isBanner ? " Husk også Google-bedriftsprofilen og Resos." : ""),
      );
    });
  }

  function remove() {
    if (!editing || !window.confirm("Fjerne denne oppføringen fra nettsiden?"))
      return;
    const updated = {
      ...data,
      [area]: data[area].filter((_, i) => i !== index),
    };
    publish(updated, () => {
      select(area);
      setMessage("Oppføringen er fjernet.");
    });
  }

  return (
    <main className="admin-wrap admin-work">
      <h1>Administrasjon</h1>
      {local && <p>Lokal prøveversjon. Endringer vises bare her.</p>}
      {message && <p role="status">{message}</p>}
      <div className="admin-grid">
        <form
          onSubmit={save}
          onChange={() => {
            clearError();
            setMessage("");
          }}
        >
          <fieldset disabled={busy}>
            <nav aria-label="Velg hva du vil endre">
              <button
                type="button"
                aria-pressed={isBanner}
                onClick={() => !isBanner && select("banners")}
              >
                <Megaphone />
                Banner
              </button>
              <button
                type="button"
                aria-pressed={!isBanner}
                onClick={() => isBanner && select("exceptions")}
              >
                <CalendarDays />
                Åpningstider
              </button>
            </nav>
            {isBanner ? (
              <>
                <label>
                  Velg en mal
                  <select
                    value={
                      templates.find(
                        (row) => row[1] === banner.nb && row[2] === banner.en,
                      )?.[0] ?? ""
                    }
                    onChange={(e) => {
                      const row = templates.find(
                        (row) => row[0] === e.target.value,
                      );
                      setBanner({
                        ...banner,
                        nb: row?.[1] ?? "",
                        en: row?.[2] ?? "",
                        link: row?.[0] === "17. mai" ? "booking" : "hours",
                      });
                    }}
                  >
                    <option value="">Egen beskjed</option>
                    {templates.map(([title]) => (
                      <option key={title}>{title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Norsk tekst
                  <textarea
                    rows={2}
                    maxLength={140}
                    placeholder="Hva vil du fortelle gjestene?"
                    required
                    value={banner.nb}
                    onChange={(e) =>
                      setBanner({ ...banner, nb: e.target.value })
                    }
                  />
                </label>
                <label>
                  Engelsk tekst
                  <textarea
                    lang="en"
                    rows={2}
                    maxLength={140}
                    required
                    value={banner.en}
                    onChange={(e) =>
                      setBanner({ ...banner, en: e.target.value })
                    }
                  />
                </label>
                <div className="admin-pair">
                  <label>
                    Første dag
                    <input
                      type="date"
                      required
                      value={banner.start}
                      onChange={(e) =>
                        setBanner({
                          ...banner,
                          start: e.target.value,
                          end:
                            banner.end < e.target.value
                              ? e.target.value
                              : banner.end,
                        })
                      }
                    />
                  </label>
                  <label>
                    Siste dag
                    <input
                      type="date"
                      required
                      value={banner.end}
                      onChange={(e) =>
                        setBanner({ ...banner, end: e.target.value })
                      }
                    />
                  </label>
                </div>
                <label>
                  Lenke i banneret
                  <select
                    value={banner.link}
                    onChange={(e) =>
                      setBanner({
                        ...banner,
                        link: e.target.value as Banner["link"],
                      })
                    }
                  >
                    <option value="hours">Se åpningstider</option>
                    <option value="booking">Bestill bord</option>
                    <option value="none">Ingen lenke</option>
                  </select>
                </label>
                <p className="admin-help">
                  Vises øverst på alle sider til og med siste dag. Endre selve
                  tidene under «Åpningstider».
                </p>
                <div className="admin-preview">
                  <strong>Forhåndsvisning</strong>
                  <button type="button" onClick={() => setEnglish(!english)}>
                    {english ? "Vis norsk" : "Vis engelsk"}
                  </button>
                </div>
                <BannerStrip
                  preview
                  english={english}
                  banner={{
                    ...banner,
                    nb: banner.nb || "Din beskjed",
                    en: banner.en || "Your message",
                  }}
                />
              </>
            ) : (
              <>
                <label>
                  Dato
                  <input
                    type="date"
                    required
                    value={day.date}
                    onChange={(e) => setDay(dayValues(e.target.value))}
                  />
                </label>
                <p className="admin-help">
                  Endringen gjelder bare denne datoen. Etter midnatt gjelder
                  forrige kvelds stengetid.
                </p>
                <label className="admin-check">
                  <input
                    type="checkbox"
                    checked={day.open === null}
                    onChange={(e) =>
                      setDay(
                        e.target.checked
                          ? {
                              ...day,
                              open: null,
                              close: null,
                              kitchen: null,
                              kitchenClose: null,
                            }
                          : dayValues(day.date),
                      )
                    }
                  />
                  Stengt hele dagen
                </label>
                {day.open !== null && (
                  <>
                    <div className="admin-pair">
                      <label>
                        Puben åpner
                        <input
                          type="time"
                          required
                          value={day.open}
                          onChange={(e) =>
                            setDay({ ...day, open: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Puben stenger
                        <input
                          type="time"
                          required
                          value={day.close}
                          onChange={(e) =>
                            setDay({ ...day, close: e.target.value })
                          }
                        />
                      </label>
                    </div>
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={day.kitchen === null}
                        onChange={(e) =>
                          setDay({
                            ...day,
                            kitchen: e.target.checked ? null : day.open,
                            kitchenClose: e.target.checked ? null : day.close,
                          })
                        }
                      />
                      Kjøkkenet er stengt
                    </label>
                    {day.kitchen !== null && (
                      <div className="admin-pair">
                        <label>
                          Kjøkkenet åpner
                          <input
                            type="time"
                            required
                            value={day.kitchen}
                            onChange={(e) =>
                              setDay({ ...day, kitchen: e.target.value })
                            }
                          />
                        </label>
                        <label>
                          Kjøkkenet stenger
                          <input
                            type="time"
                            required
                            value={day.kitchenClose}
                            onChange={(e) =>
                              setDay({ ...day, kitchenClose: e.target.value })
                            }
                          />
                        </label>
                      </div>
                    )}
                  </>
                )}
                <div className="admin-preview">
                  <strong>Forhåndsvisning</strong>
                </div>
                <div className="admin-day">
                  {validDay(day.date) && <strong>{dateLabel(day.date)}</strong>}{" "}
                  {dayText(day)}
                </div>
              </>
            )}
            {problem && !(isBanner && !banner.nb && !banner.en) && (
              <p role="alert">{problem}</p>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="admin-actions">
              <button className="admin-primary" disabled={!!problem}>
                {editing
                  ? "Lagre endringer"
                  : isBanner
                    ? "Lagre banner"
                    : "Lagre åpningstider"}{" "}
                <ArrowRight size={18} />
              </button>
              {editing && (
                <>
                  <button type="button" onClick={() => select(area)}>
                    Avbryt
                  </button>
                  <button
                    className="admin-delete"
                    type="button"
                    onClick={remove}
                  >
                    <Trash2 size={16} />
                    Fjern
                  </button>
                </>
              )}
            </div>
          </fieldset>
        </form>
        <aside>
          <h2>{isBanner ? "Lagrede bannere" : "Avvikende åpningstider"}</h2>
          {!data[area].length && (
            <p>
              {isBanner
                ? "Ingen bannere er lagt inn ennå."
                : "Vanlige åpningstider gjelder alle dager."}
            </p>
          )}
          {data[area].map((item: Banner | Exception, i: number) => {
            const start = "date" in item ? item.date : item.start;
            const end = "date" in item ? item.date : item.end;
            return (
              <button
                type="button"
                className="admin-item"
                key={start}
                disabled={busy}
                aria-pressed={i === index}
                onClick={() => select(area, i)}
              >
                <span>
                  <small>
                    {end < today
                      ? "Utløpt"
                      : start > today
                        ? "Planlagt"
                        : "Aktiv i dag"}
                  </small>
                  <strong>
                    {dateLabel(start)}
                    {end !== start && " – " + dateLabel(end)}
                  </strong>
                  {"date" in item ? dayText(item) : item.nb}
                </span>
                <Pencil size={16} />
              </button>
            );
          })}
          <a href="/#apningstider" target="_blank" rel="noreferrer">
            Se nettsiden <ArrowRight size={16} />
          </a>
        </aside>
      </div>
    </main>
  );
}
