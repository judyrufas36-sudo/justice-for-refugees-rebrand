import Link from "next/link";
import type { SiteContent } from "@/lib/content-schema";

type CustomSection = SiteContent["homepage"]["customSections"][number];

export function CustomHomepageSection({
  section,
}: {
  section: CustomSection;
}) {
  const image = section.image ? (
    <figure className="custom-home-section-image">
      <img src={section.image} alt={section.title} />
    </figure>
  ) : null;

  return (
    <section
      className={`section custom-home-section custom-home-section--${section.layout}`}
      id={`custom-${section.id}`}
    >
      <div
        className={`container custom-home-section-inner custom-home-section-inner--${section.layout}${image ? " has-image" : ""}`}
      >
        {section.layout === "feature" && image}
        <div className="custom-home-section-copy">
          {section.eyebrow && <p className="eyebrow">{section.eyebrow}</p>}
          <h2>{section.title}</h2>
          <p className="custom-home-section-description">
            {section.description}
          </p>
          {section.actionLabel && section.actionHref && (
            <Link
              className={`button ${section.layout === "spotlight" ? "button-light" : "button-dark"}`}
              href={section.actionHref}
            >
              {section.actionLabel} <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
        {section.layout !== "feature" && image}
      </div>
    </section>
  );
}
