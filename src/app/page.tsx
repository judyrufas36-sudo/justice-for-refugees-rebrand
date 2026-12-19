import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <section className="hero">
          <div className="hero-image" aria-hidden="true">
            <img src={content.hero.image} alt="" />
          </div>
          <div className="container hero-content">
            <p className="eyebrow hero-eyebrow">{content.hero.eyebrow}</p>
            <h1>{content.hero.title}</h1>
            <p className="hero-copy">{content.hero.description}</p>
            <div className="hero-actions">
              <Link className="button button-light" href="/programs">
                {content.hero.actionLabel} <span aria-hidden="true">→</span>
              </Link>
              <Link className="text-link text-link-light" href="/about">
                Discover our story
              </Link>
            </div>
          </div>
          <span className="hero-index">01 / 04</span>
        </section>

        <section className="stats-strip" aria-label="J-RENO at a glance">
          <div className="container stats-grid">
            {content.stats.map((stat) => (
              <div className="stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
            <p className="stats-note">
              Rooted in community. Working toward lasting change.
            </p>
          </div>
        </section>

        <section className="section section-about" id="about">
          <div className="container about-grid">
            <div className="about-photo">
              <img src={content.about.image} alt="J-RENO community gathering" />
              <span className="photo-caption">Led by refugees, together with communities</span>
            </div>
            <div className="about-copy">
              <p className="eyebrow">Who we are</p>
              <h2>{content.about.title}</h2>
              <p>{content.about.body}</p>
              <div className="vision-card">
                <span className="vision-label">Our vision</span>
                <p>{content.about.vision}</p>
              </div>
              <Link className="text-link" href="/about">
                Learn about our story <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="section section-programs" id="work">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">What we do</p>
                <h2>Justice in action, shaped by community.</h2>
              </div>
              <Link className="text-link" href="/programs">
                Explore our work <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="program-grid">
              {content.programs.slice(0, 3).map((program, index) => (
                <article className="program-card" key={program.title}>
                  <img src={program.image} alt="" />
                  <div className="program-card-body">
                    <span className="card-index">0{index + 1}</span>
                    <h3>{program.title}</h3>
                    <p>{program.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-stories" id="impact">
          <div className="container">
            <div className="section-heading section-heading-light">
              <div>
                <p className="eyebrow">Community voices</p>
                <h2>Change begins when people come together.</h2>
              </div>
              <Link className="text-link text-link-light" href="/gallery">
                View stories <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className="story-grid">
              {content.stories.slice(0, 3).map((story) => (
                <article className="story-card" key={story.title}>
                  <img src={story.image} alt="" />
                  <div>
                    <p className="eyebrow">From our communities</p>
                    <h3>{story.title}</h3>
                    <p>{story.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-resources" id="resources">
          <div className="container resource-callout">
            <div>
              <p className="eyebrow">Knowledge & support</p>
              <h2>Useful information, made easier to find.</h2>
              <p>
                Browse practical resources on rights, protection, wellbeing, and
                community support.
              </p>
            </div>
            <Link className="button button-dark" href="/resources">
              Explore resources <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="contact-band" id="contact">
          <div className="container contact-band-inner">
            <div>
              <p className="eyebrow">Stand with communities</p>
              <h2>There is a place for you in this work.</h2>
            </div>
            <a className="button button-light" href={`mailto:${content.contact.email}`}>
              Start a conversation <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
