import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "About us" };

export default async function AboutPage() {
  const content = await getSiteContent();
  const partners = [
    { name: "Global Justice Initiative", focus: "International legal support" },
    { name: "Community First", focus: "Local empowerment programs" },
    { name: "Legal Aid Foundation", focus: "Pro bono legal services" },
    { name: "Health & Hope", focus: "Psychosocial support" },
  ];
  const teamMembers = [
    {
      name: "Victor Batali Sillas",
      role: "Executive Director",
      bio: "15+ years in humanitarian work",
      image: "/upload/img%20(91).jpeg",
    },
    {
      name: "Atanazio Mamgbi",
      role: "Programme Coordinator",
      bio: "Specializing on gender and and child welfare",
      image: "/upload/img%20(90).jpeg",
    },
    {
      name: "Babra Naiza",
      role: "Lead Legal Team",
      bio: "Leading legal empowerment and information, providing legal aid and counselling, legal representation, and ensuring compliance with refugee laws and other regulations.",
      image: "/upload/babra.jpeg",
    },
    {
      name: "Emmanuel Mutto John",
      role: "Research and Policy developer",
      bio: "Human rights and governance",
      image: "/upload/img%20(89).jpeg",
    },
  ];

  return (
    <SiteShell content={content}>
      <main>
        <PageIntro
          eyebrow="Our story"
          title="Justice begins with dignity."
          description="The people closest to a challenge are essential to shaping its solutions. That belief is at the heart of J-RENO."
          image={content.about.image}
        />
        <section className="section" id="our-story">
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
        <section className="section values-section" id="values">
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
        <section className="section" id="objectives">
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
        <section className="section values-section" id="achievements">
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
        <section className="section" id="partners">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Our partners</p>
                <h2>Collaborating for impact.</h2>
                <p>
                  We work with organizations to support the communities we
                  serve.
                </p>
              </div>
            </div>
            <div className="partner-grid">
              {partners.map((partner) => (
                <article className="partner-card" key={partner.name}>
                  <span className="partner-mark" aria-hidden="true">✳</span>
                  <h3>{partner.name}</h3>
                  <p>{partner.focus}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section values-section" id="team">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Our team</p>
                <h2>Meet our experts.</h2>
                <p>Our dedicated team of professionals working to create positive change.</p>
              </div>
            </div>
            <div className="team-grid">
              {teamMembers.map((member) => (
                <article className="team-card" key={member.name}>
                  <img src={member.image} alt={member.name} />
                  <div className="team-card-copy">
                    <h3>{member.name}</h3>
                    <p className="team-role">{member.role}</p>
                    <p>{member.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
