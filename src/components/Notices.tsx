import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Booking } from "./Navigation";
import { osloTime, type Notices, type Banner } from "@/data/place";
import { emptyNotices, parseNotices } from "@/data/notices.js";
import { useLanguage } from "@/language";

const Context = createContext<{
  clock?: ReturnType<typeof osloTime>;
  notices: Notices;
}>({ notices: emptyNotices });
export const useNotices = () => useContext(Context);

export function NoticesProvider({ children }: { children: ReactNode }) {
  const [notices, setNotices] = useState<Notices>();
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const abort = new AbortController();
    let fetching = false;
    const update = () => setNow(new Date());
    const refresh = async () => {
      update();
      if (document.hidden || fetching) return;
      fetching = true;
      try {
        const res = await fetch("/api/notices", {
          signal: abort.signal,
          credentials: "omit",
        });
        if (res.ok) setNotices(parseNotices(await res.json()));
      } catch {
        // Keep the last good schedule, or the pre-rendered week on first load.
      } finally {
        fetching = false;
      }
    };
    refresh();
    const tick = setInterval(update, 15000);
    const reload = setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      abort.abort();
      clearInterval(tick);
      clearInterval(reload);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const clock = now && notices && osloTime(now, notices.exceptions);
  return (
    <Context.Provider value={{ clock, notices: notices ?? emptyNotices }}>
      {children}
    </Context.Provider>
  );
}

export function BannerStrip({
  banner,
  english,
  preview = false,
}: {
  banner: Banner;
  english: boolean;
  preview?: boolean;
}) {
  const hours = banner.link === "hours";
  const label = hours
    ? english
      ? "Opening hours"
      : "Se åpningstider"
    : english
      ? "Book a table"
      : "Bestill bord";
  return (
    <div className="notice-strip">
      <span>{english ? banner.en : banner.nb}</span>
      {banner.link !== "none" &&
        (preview ? (
          <u>{label}</u>
        ) : hours ? (
          <a href="#apningstider">{label}</a>
        ) : (
          <Booking plain />
        ))}
    </div>
  );
}

export function SiteBanner() {
  const { clock, notices } = useNotices();
  const { english } = useLanguage();
  const banner =
    clock &&
    notices.banners.find(
      (row) => row.start <= clock.date && row.end >= clock.date,
    );
  return banner ? <BannerStrip banner={banner} english={english} /> : null;
}
