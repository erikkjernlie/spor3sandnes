import { useLanguage } from "@/language";
import { useState } from "react";
import { ArrowRight, BookOpen, Plus, Minus } from "lucide-react";
import { localizeItem, steak, bbqBurger, nachos } from "@/data/menu";

export default function Signature() {
  const { english, t, url } = useLanguage();
  const dishes = [
    {
      item: localizeItem(steak, english),
      image: "biff",
      url: url("/biff"),
      label: t("Biffpriser og tilbehør", "Steak prices and sides"),
    },
    {
      item: localizeItem(bbqBurger, english),
      image: "burger",
      url: url("/burger"),
      label: t("Sammenlign burgerne", "Compare our burgers"),
    },
    {
      item: localizeItem(nachos, english),
      image: "nachos",
      url: url("/meny") + "#pubmat",
      label: t("Mer pubmat", "More pub food"),
    },
  ];
  const [active, select] = useState(0);
  const choice = dishes[active];
  return (
    <section className="wrap chef">
      <div className="chef-picture">
        <img
          key={choice.image}
          loading="lazy"
          src={"/images/" + choice.image + ".webp"}
          alt={choice.item.name}
        />
      </div>
      <div>
        <h2>{t("Middag i Sandnes sentrum", "Dinner in central Sandnes")}</h2>
        {dishes.map(({ item, url, label }, i) => (
          <div key={item.name} className="chef-option">
            <h3>
              <button
                type="button"
                onClick={() => select(i)}
                aria-controls={"dish-" + i}
                aria-expanded={i === active}
                aria-disabled={i === active}
              >
                {item.name}
                <span>
                  {"largePrice" in item && t("Fra ", "From ")}
                  {item.price} kr
                </span>
                {i === active ? <Minus /> : <Plus />}
              </button>
            </h3>
            <div id={"dish-" + i} hidden={i !== active}>
              <p>{item.description}</p>
              <a href={url}>
                {label} <ArrowRight size={17} />
              </a>
            </div>
          </div>
        ))}
        <footer className="actions">
          <a className="action" href={url("/meny")}>
            <BookOpen size={18} />
            {t("Se hele menyen", "View the full menu")}
          </a>
          <a className="line-link" href={url("/grupper-og-selskap")}>
            {t("Middag for grupper", "Group dining")} <ArrowRight />
          </a>
        </footer>
      </div>
    </section>
  );
}
