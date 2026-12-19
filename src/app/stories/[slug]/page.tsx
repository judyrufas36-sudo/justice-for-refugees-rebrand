import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import { getSiteContent } from "@/lib/database";
import { storySlug } from "@/lib/story-slug";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const content = await getSiteContent();
  const story = content.stories.find((item) => storySlug(item.title) === slug);
  return story ? { title: story.title } : { title: "Community story" };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const content = await getSiteContent();
  const storyIndex = content.stories.findIndex(
    (item) => storySlug(item.title) === slug,
  );
  const story = content.stories[storyIndex];

  if (!story) {
    notFound();
  }

  const nextStory = content.stories[(storyIndex + 1) % content.stories.length];

  return (
    <SiteShell content={content}>
      <main>
        <PageIntro
          eyebrow="Community story"
          title={story.title}
          description={story.description}
          image={story.image}
          meta="J-RENO Community Team"
          tone="dark"
        />
        <article className="section">
          <div className="container article-layout article-layout-readable">
            <div className="article-body">
              <p className="article-lede">{story.description}</p>
              <p>
                J-RENO works alongside people closest to these challenges,
                combining community dialogue, practical support, and local
                leadership to create lasting change.
              </p>
              <p>
                These stories reflect the lived experiences and verified work of
                refugees and host communities supported through J-RENO programs
                in Uganda.
              </p>
              <Link className="text-link" href="/blog">
                Back to news &amp; stories <span aria-hidden="true">←</span>
              </Link>
            </div>
            <aside className="article-sidebar">
              <p className="eyebrow">Next story</p>
              <h2>{nextStory.title}</h2>
              <Link
                className="button button-dark"
                href={`/stories/${storySlug(nextStory.title)}`}
              >
                Continue reading <span aria-hidden="true">→</span>
              </Link>
            </aside>
          </div>
        </article>
      </main>
    </SiteShell>
  );
}
