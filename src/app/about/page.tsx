import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About us" };

export default async function AboutPage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <section className="page-hero">
          <div className="container">
            <p className="eyebrow">Our story</p>
            <h1>Justice begins with dignity.</h1>
            <p>
              The people closest to a challenge are essential to shaping its
              solutions. That belief is at the heart of J-RENO.
            </p>
          </div>
        </section>
        <section className="section">
          <div className="container article-layout">
            <div>
              <p className="eyebrow">Our background</p>
              <h2>{content.about.title}</h2>
              <p>{content.about.body}</p>
              <p>
                J-RENO was founded by Victor Batali Sillas, a lawyer and
                environmental rights defender who fled threats in South Sudan.
                In Uganda, he and fellow refugees built a network to support
                human rights, justice, and community wellbeing.
              </p>
              <div className="vision-card">
                <span className="vision-label">Our vision</span>
                <p>{content.about.vision}</p>
              </div>
            </div>
            <img
              className="article-image"
              src={content.about.image}
              alt="Community members working together"
            />
          </div>
        </section>
        <section className="section values-section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">What guides us</p>
                <h2>Our work is grounded in shared values.</h2>
              </div>
            </div>
            <div className="values-grid">
              {[
                ["Justice", "Protecting the rights and dignity of every person."],
                ["Equity", "Working to remove barriers to safety and opportunity."],
                ["Solidarity", "Building solutions with refugees and host communities."],
                ["Accountability", "Acting transparently and learning from our work."],
              ].map(([title, description]) => (
                <article className="value-card" key={title}>
                  <span className="value-mark" aria-hidden="true">✳</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Our objectives</p>
                <h2>Work that responds to real community needs.</h2>
              </div>
            </div>
            <div className="values-grid objectives-grid">
              {content.objectives.map((objective, index) => (
                <article className="value-card" key={objective.title}>
                  <span className="value-mark" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{objective.title}</h3>
                  <p>{objective.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section values-section">
          <div className="container article-layout">
            <div>
              <p className="eyebrow">Progress through partnership</p>
              <h2>From dialogue to practical action.</h2>
            </div>
            <ul className="achievement-list">
              {content.achievements.map((achievement) => (
                <li key={achievement.description}>{achievement.description}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
