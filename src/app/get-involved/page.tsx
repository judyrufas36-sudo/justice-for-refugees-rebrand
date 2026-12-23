import type { Metadata } from "next";
import Link from "next/link";
import { JoinUsForm } from "@/components/join-us-form";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "How to help" };

export default async function GetInvolvedPage() {
  const content = await getSiteContent();
  const donationSubject = encodeURIComponent("Donation information for J-RENO");

  return (
    <SiteShell content={content}>
      <main>
        <PageIntro
          eyebrow="How to help"
          title="Stand with refugees and host communities."
          description="Bring your time, skills, partnership, or support to community-led work for justice and dignity."
          image={content.about.image}
        />
        <section className="section" aria-labelledby="help-options-title">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Take part</p>
                <h2 id="help-options-title">Find your way to help.</h2>
              </div>
            </div>
            <div className="help-options">
              <article className="help-option help-option-featured" id="donate">
                <p className="eyebrow">Ways to give</p>
                <h3>Support J-RENO’s work.</h3>
                <p>
                  Help advance legal aid, peacebuilding, wellbeing, and
                  community-led livelihoods. Contact J-RENO for current donation
                  options.
                </p>
                <a
                  className="button"
                  href={`mailto:${content.contact.email}?subject=${donationSubject}`}
                >
                  Request donation information <span aria-hidden="true">↗</span>
                </a>
              </article>
              <article className="help-option" id="speak-out">
                <p className="eyebrow">Speak out</p>
                <h3>Use your voice.</h3>
                <p>
                  Raise awareness, share J-RENO stories, and advocate for justice,
                  inclusion, and the rights of refugees and host communities.
                </p>
                <a
                  className="text-link"
                  href={`mailto:${content.contact.email}?subject=${encodeURIComponent("Advocacy with J-RENO")}`}
                >
                  Start an advocacy conversation <span aria-hidden="true">→</span>
                </a>
              </article>
              <article className="help-option" id="committee">
                <p className="eyebrow">Join a committee</p>
                <h3>Stay involved throughout the year.</h3>
                <p>
                  Work alongside J-RENO on legal aid, community outreach,
                  wellbeing, advocacy, or fundraising committees that match your
                  experience and interests.
                </p>
                <a
                  className="text-link"
                  href={`mailto:${content.contact.email}?subject=${encodeURIComponent("Join a J-RENO committee")}`}
                >
                  Ask about committees <span aria-hidden="true">→</span>
                </a>
              </article>
              <article className="help-option" id="events">
                <p className="eyebrow">Attend an event</p>
                <h3>Meet the J-RENO community.</h3>
                <p>
                  Learn about upcoming gatherings, community meetings,
                  fundraising activities, and events supporting refugees and
                  host communities.
                </p>
                <a
                  className="text-link"
                  href={`mailto:${content.contact.email}?subject=${encodeURIComponent("Upcoming J-RENO events")}`}
                >
                  Request event updates <span aria-hidden="true">→</span>
                </a>
              </article>
              <article className="help-option">
                <p className="eyebrow">Volunteer</p>
                <h3>Share your time and skills.</h3>
                <p>
                  Learn about volunteer opportunities that match your experience,
                  availability, and interests.
                </p>
                <Link className="text-link" href="#join-us">
                  Join us <span aria-hidden="true">↓</span>
                </Link>
              </article>
              <article className="help-option">
                <p className="eyebrow">Partner with us</p>
                <h3>Build community solutions together.</h3>
                <p>
                  Explore partnerships with J-RENO through institutions,
                  organizations, professional networks, or community groups.
                </p>
                <a
                  className="text-link"
                  href={`mailto:${content.contact.email}?subject=${encodeURIComponent("Partnership opportunity")}`}
                >
                  Discuss a partnership <span aria-hidden="true">→</span>
                </a>
              </article>
              <article className="help-option">
                <p className="eyebrow">Community action</p>
                <h3>Attend and connect.</h3>
                <p>
                  Discover J-RENO activities, community gatherings, and ways to
                  meet people supporting the work.
                </p>
                <a className="text-link" href="/gallery">
                  View community gallery <span aria-hidden="true">→</span>
                </a>
              </article>
            </div>
          </div>
        </section>
        <section
          className="section join-section"
          id="join-us"
          aria-labelledby="join-us-title"
        >
          <div className="container join-layout">
            <div className="join-intro">
              <p className="eyebrow">Get involved</p>
              <h2 id="join-us-title">Let’s make a difference together.</h2>
              <p>
                Share a little about yourself and the kind of support you have
                in mind. Your email app will open with a message addressed to
                J-RENO.
              </p>
            </div>
            <JoinUsForm email={content.contact.email} />
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
