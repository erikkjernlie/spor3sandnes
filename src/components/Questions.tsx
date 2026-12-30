import { mapUrl } from "@/data/place";
import { useEffect } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { useLanguage } from "@/language";
import type { Question } from "@/data/questions";
import "./Questions.css";

export default function Questions({ items }: { items: Question[] }) {
  const { t } = useLanguage();
  useEffect(() => {
    // A link to a specific answer should reveal it, including after a language switch.
    function reveal() {
      const id = window.location.hash.slice(1);
      if (!items.some((item) => item.id === id)) return;
      const details = document.getElementById(id);
      if (details instanceof HTMLDetailsElement) details.open = true;
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [items]);
  if (!items.length) return null;
  return (
    <section className="wrap answers" aria-labelledby="questions">
      <h2 id="questions">{t("Før du kommer", "Before you visit")}</h2>
      <div>
        {items.map(({ id, question, answer, href, link }, i) => (
          <details key={id} id={id} open={i === 0}>
            <summary>
              {question}
              <Plus aria-hidden="true" />
            </summary>
            <p>{answer}</p>
            <a
              className="line-link"
              data-inquiry={href.startsWith("mailto:") ? "" : undefined}
              data-directions={href === mapUrl ? "" : undefined}
              href={href}
            >
              {link}
              <ArrowRight aria-hidden="true" />
            </a>
          </details>
        ))}
      </div>
    </section>
  );
}
