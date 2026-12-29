import { ChevronRight } from "lucide-react";
import { trailFor, useLanguage } from "@/language";
export default function Intro({
  photo,
  title,
  children,
}: {
  photo: string;
  title: string;
  children?: React.ReactNode;
}) {
  const locale = useLanguage();
  const trail = trailFor(locale);
  const parents = locale.page ? trail.slice(0, -1) : trail;
  return (
    <section className="intro">
      <img
        {...{ fetchpriority: "high" }}
        src={"/images/" + photo + ".webp"}
        alt=""
      />
      <div className="wrap">
        <nav
          className="kicker"
          aria-label={locale.t("Brødsmuler", "Breadcrumbs")}
        >
          {parents.map(({ name, href }, i) => (
            <a key={href} href={href}>
              {i > 0 && <ChevronRight size={15} aria-hidden="true" />}
              {name}
            </a>
          ))}
        </nav>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
