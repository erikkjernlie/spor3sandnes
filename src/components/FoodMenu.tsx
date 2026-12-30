import { useLanguage } from "@/language";
import { ArrowRight, ArrowUp } from "lucide-react";
import { menuFor, type MenuItem } from "../data/menu";
import "./FoodMenu.css";

function Dish({ item }: { item: MenuItem & { id: string } }) {
  const { t } = useLanguage();
  return (
    <li className="food-menu__dish" id={item.id}>
      <div className="food-menu__heading">
        <h3>{item.name}</h3>
        <span className="food-menu__leader" aria-hidden="true" />
        <span className="food-menu__price">
          {item.price}
          {item.largePrice && ` / ${item.largePrice}`} kr
        </span>
      </div>
      {item.description && <p>{item.description}</p>}
      {item.allergens && (
        <p className="food-menu__allergens">
          <strong>{t("Allergener", "Allergens")}</strong>{" "}
          {item.allergens.join(", ")}
        </p>
      )}
      {item.allergyNote && (
        <p>
          <strong>{item.allergyNote}</strong>
        </p>
      )}
    </li>
  );
}

export default function FoodMenu() {
  const { english, t, url } = useLanguage();
  const menuSections = menuFor(english);
  return (
    <div className="food-menu">
      <div className="food-menu__layout">
        <nav
          id="menyvalg"
          className="food-menu__index"
          aria-label={t("Kategorier på menyen", "Menu categories")}
        >
          {menuSections.map(({ id, title }) => (
            <a key={id} href={`#${id}`}>
              {title}
            </a>
          ))}
          <a href="#allergener">{t("Allergener", "Allergens")}</a>
        </nav>
        <div>
          {menuSections.map(({ id, title, items }) => (
            <section key={id} id={id} aria-labelledby={`meny-${id}`}>
              <h2 id={`meny-${id}`}>{title}</h2>
              <ul>
                {items.map((item) => (
                  <Dish key={item.name} item={item} />
                ))}
              </ul>
              {(id === "biff" || id === "burger") && (
                <a
                  className="food-menu__story line-link"
                  href={url(id === "biff" ? "/biff" : "/burger") + "#story"}
                >
                  {id === "biff"
                    ? t(
                        "Indrefileten og Jakobs marinade",
                        "The fillet steak and Jakob’s marinade",
                      )
                    : t(
                        "Sammenlign burgerne og les om smakstesten",
                        "Compare burgers and read about the taste test",
                      )}{" "}
                  <ArrowRight aria-hidden="true" />
                </a>
              )}
            </section>
          ))}
          <section id="allergener" aria-labelledby="meny-allergener">
            <h2 id="meny-allergener">{t("Allergener", "Allergens")}</h2>
            <p>
              {t(
                "Har du matallergi? Si fra når du bestiller. Spør oss om kornslag, sauser og tilbehør. Dessertene og tilvalgene har ingen allergenliste her, så sjekk med oss før du velger.",
                "If you have a food allergy, please tell us when ordering. Ask us about grains, sauces and sides. Desserts and extras have no allergens listed here, so please check with us before ordering.",
              )}
            </p>
          </section>
          <a className="food-menu__back" href="#menyvalg">
            <ArrowUp size={17} aria-hidden="true" />{" "}
            {t("Tilbake til menyvalgene", "Back to menu categories")}
          </a>
        </div>
      </div>
    </div>
  );
}
