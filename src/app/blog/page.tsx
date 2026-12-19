import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";
import { storySlug } from "@/lib/story-slug";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reclaiming Our Voices" };

export default async function BlogPage() {
  const content = await getSiteContent();
  const leadStory = content.stories[0];
  const topicLabels = [
    "All",
    "Justice",
    "Legal aid",
    "Peacebuilding",
    "Health",
    "Livelihoods",
  ];
  const storyCategories = [
    "Justice",
    "Legal aid",
    "Peacebuilding",
    "Livelihoods",
    "Health",
  ];

  return (
    <SiteShell content={content}>
      <main>
        <section className="news-page-head">
          <div className="container">
            <p className="eyebrow">News &amp; stories</p>
            <h1>News &amp; stories</h1>
          </div>
        </section>
        <section className="container news-topic-bar" aria-label="Filter stories by topic">
          {topicLabels.map((topic, index) => (
            <a
              className={index === 0 ? "news-topic is-active" : "news-topic"}
              href={index === 0 ? "#news-grid" : `#topic-${topic.toLowerCase().replace(/\s+/g, "-")}`}
              key={topic}
            >
              {topic}
            </a>
          ))}
        </section>

        <section className="container news-lead" aria-labelledby="lead-story-title">
          <Link
            className="news-lead-image"
            href={`/stories/${storySlug(leadStory.title)}`}
          >
            <img src={leadStory.image} alt="" />
          </Link>
          <div className="news-lead-copy">
            <p className="eyebrow">Featured story · {storyCategories[0]}</p>
            <h2 id="lead-story-title">{leadStory.title}</h2>
            <p>{leadStory.description}</p>
            <p className="news-byline">J-RENO Community Team</p>
            <Link
              className="text-link"
              href={`/stories/${storySlug(leadStory.title)}`}
            >
              Read story <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="container news-grid" id="news-grid" aria-label="Latest news and stories">
          {content.stories.slice(1).map((story, index) => (
            <article
              className="news-card"
              id={`topic-${storyCategories[index + 1]?.toLowerCase().replace(/\s+/g, "-") ?? "community"}`}
              key={story.title}
            >
              <Link
                className="news-card-image"
                href={`/stories/${storySlug(story.title)}`}
                aria-label={`Read ${story.title}`}
              >
                <img src={story.image} alt="" />
              </Link>
              <div className="news-card-copy">
                <p className="news-card-category">{storyCategories[index + 1] ?? "Community"}</p>
                <h2>
                  <Link href={`/stories/${storySlug(story.title)}`}>{story.title}</Link>
                </h2>
                <p>{story.description}</p>
                <p className="news-byline">J-RENO Community Team</p>
                <Link
                  className="text-link"
                  href={`/stories/${storySlug(story.title)}`}
                >
                  Read more <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
          <article className="news-card news-card-feature">
            <Link
              className="news-card-image"
              href="/blog/reclaiming-our-voices"
              aria-label={`Read ${content.article.title}`}
            >
              <img src={content.gallery[0].image} alt="" />
            </Link>
            <div className="news-card-copy">
              <p className="news-card-category">{content.article.category}</p>
              <h2>
                <Link href="/blog/reclaiming-our-voices">{content.article.title}</Link>
              </h2>
              <p>{content.article.excerpt}</p>
              <p className="news-byline">By {content.article.author}</p>
              <Link className="text-link" href="/blog/reclaiming-our-voices">
                Read more <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        </section>

        <section className="container news-support">
          <div>
            <p className="eyebrow">Stand with communities</p>
            <h2>Help J-RENO respond to community needs.</h2>
          </div>
          <Link className="button button-dark" href="/get-involved">
            Get involved <span aria-hidden="true">→</span>
          </Link>
        </section>

        <nav className="container news-pagination" aria-label="News pagination">
          <span aria-current="page">1</span>
          <span aria-disabled="true">Next →</span>
        </nav>
      </main>
    </SiteShell>
  );
}
