type PageIntroProps = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  meta?: string;
  tone?: "light" | "dark";
};

export function PageIntro({
  eyebrow,
  title,
  description,
  image,
  meta,
  tone = "light",
}: PageIntroProps) {
  return (
    <section className={`page-intro${tone === "dark" ? " page-intro-dark" : ""}`}>
      <div className="page-intro-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-intro-description">{description}</p>
        {meta && <p className="page-intro-meta">{meta}</p>}
      </div>
      <div className="page-intro-media" aria-hidden="true">
        <img src={image} alt="" fetchPriority="high" />
      </div>
    </section>
  );
}
