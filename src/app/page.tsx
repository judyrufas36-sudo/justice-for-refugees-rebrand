import Link from "next/link";
import { HeroSlider } from "@/components/hero-slider";
import { JoinUsForm } from "@/components/join-us-form";
import { CustomHomepageSection } from "@/components/custom-homepage-section";
import { SiteShell } from "@/components/site-shell";
import { StoryCarousel } from "@/components/story-carousel";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await getSiteContent();

  return (
    <SiteShell content={content}>
      <main>
        <HeroSlider hero={content.hero} stories={content.stories} />

        {content.homepage.showStats && (
          <section className="stats-strip" aria-label="J-RENO at a glance">
            <div className="container stats-grid">
              {content.stats.map((stat) => (
                <div className="stat" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
              <div className="stats-approach">
                <p className="eyebrow">Our approach</p>
                <h2>{content.hero.eyebrow}</h2>
              </div>
            </div>
          </section>
        )}

        {content.homepage.showAbout && (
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
        )}

        {content.homepage.showPrograms && (
          <section className="section section-programs" id="work">
            <div className="container">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">{content.homepage.programsEyebrow}</p>
                  <h2>{content.homepage.programsTitle}</h2>
                </div>
                <Link className="text-link" href="/programs">
                  Explore our work <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <div className="program-grid">
                {content.programs.slice(0, 3).map((program, index) => (
                  <Link className="program-card" href="/programs" key={program.title}>
                    <img src={program.image} alt="" />
                    <div className="program-card-body">
                      <span className="card-index">0{index + 1}</span>
                      <h3>{program.title}</h3>
                      <p>{program.description}</p>
                      <span className="program-card-link">
                        Explore this work <span aria-hidden="true">↗</span>
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {content.homepage.showStories && (
          <section className="section section-stories" id="impact">
            <div className="container">
              <div className="section-heading section-heading-light">
                <div>
                  <p className="eyebrow">{content.homepage.storiesEyebrow}</p>
                  <h2>{content.homepage.storiesTitle}</h2>
                  <p className="stories-section-description">
                    Stories of transformation from our programs and communities.
                  </p>
                </div>
                <Link className="text-link text-link-light" href="/gallery">
                  View stories <span aria-hidden="true">↗</span>
                </Link>
              </div>
              <StoryCarousel
                stories={content.stories}
                article={content.article}
                newsImage={content.gallery[1]?.image ?? content.gallery[0].image}
              />
              <div className="impact-metrics" aria-label="Community impact metrics">
                <div>
                  <strong>500+</strong>
                  <span>Cases resolved through legal aid and mediation</span>
                </div>
                <div>
                  <strong>1,000+</strong>
                  <span>People educated on rights and laws</span>
                </div>
                <div>
                  <strong>50+</strong>
                  <span>Communities actively engaged</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {content.homepage.showResources && (
          <section className="section section-resources" id="resources">
            <div className="container resource-callout">
              <div>
                <p className="eyebrow">{content.homepage.resourcesEyebrow}</p>
                <h2>{content.homepage.resourcesTitle}</h2>
                <p>{content.homepage.resourcesDescription}</p>
              </div>
              <Link className="button button-dark" href="/resources">
                Explore resources <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>
        )}

        {content.homepage.customSections
          .filter((section) => section.enabled)
          .map((section) => (
            <CustomHomepageSection key={section.id} section={section} />
          ))}

        {content.homepage.showContact && (
          <section className="section join-section" id="contact">
            <div className="container join-layout">
              <div className="join-intro">
                <p className="eyebrow">{content.homepage.contactEyebrow}</p>
                <h2>{content.homepage.contactTitle}</h2>
                <p>
                  Tell us how you would like to get involved. We will help you
                  find a way to support community-led work.
                </p>
                <a className="text-link" href={`mailto:${content.contact.email}`}>
                  {content.homepage.contactActionLabel}{" "}
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div id="join-us">
                <JoinUsForm email={content.contact.email} />
              </div>
            </div>
          </section>
        )}
      </main>
    </SiteShell>
  );
}
