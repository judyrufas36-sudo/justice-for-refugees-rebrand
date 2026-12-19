"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteContent } from "@/lib/content-schema";
import { storySlug } from "@/lib/story-slug";

export function StoryCarousel({
  stories,
  article,
  newsImage,
}: {
  stories: SiteContent["stories"];
  article: SiteContent["article"];
  newsImage: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const activeStoryIndex = activeIndex % stories.length;
  const activeStory = stories[activeStoryIndex];

  useEffect(() => {
    if (isPaused || stories.length < 2) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % stories.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [activeStoryIndex, isPaused, stories.length]);

  if (!activeStory) {
    return null;
  }

  return (
    <div
      className="story-editorial-grid"
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
      onFocusCapture={() => setIsPaused(true)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="story-carousel"
        role="region"
        aria-label="Community stories"
        aria-roledescription="carousel"
      >
        <article
          className="story-feature"
          key={activeStoryIndex}
          aria-labelledby="active-story-title"
          aria-roledescription="slide"
          aria-label={`${activeStoryIndex + 1} of ${stories.length}`}
        >
          <div className="story-feature-media">
            <img src={activeStory.image} alt="" />
          </div>
          <div className="story-feature-copy">
            <p className="eyebrow">Featured community story</p>
            <h3 id="active-story-title">{activeStory.title}</h3>
            <p>{activeStory.description}</p>
            <Link
              className="text-link text-link-light"
              href={`/stories/${storySlug(activeStory.title)}`}
            >
              Read this community story <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </article>
        <div className="story-carousel-controls">
          <div className="story-pagination" role="group" aria-label="Choose a story">
            {stories.map((story, index) => (
              <button
                aria-label={`Show story ${index + 1}: ${story.title}`}
                aria-pressed={index === activeStoryIndex}
                className="story-pagination-button"
                key={`${index}-${story.title}`}
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="story-count" aria-live="polite" aria-atomic="true">
            {String(activeStoryIndex + 1).padStart(2, "0")} /{" "}
            {String(stories.length).padStart(2, "0")}
            <span className="visually-hidden">: {activeStory.title}</span>
          </p>
          <div className="story-arrows" role="group" aria-label="Story navigation">
            <button
              aria-label="Previous story"
              className="story-arrow"
              disabled={stories.length < 2}
              onClick={() =>
                setActiveIndex((index) => (index - 1 + stories.length) % stories.length)
              }
              type="button"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              aria-label="Next story"
              className="story-arrow"
              disabled={stories.length < 2}
              onClick={() => setActiveIndex((index) => (index + 1) % stories.length)}
              type="button"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
      <article className="story-news-feature">
        <div className="story-news-media">
          <img src={newsImage} alt="" />
          <span>News</span>
        </div>
        <div className="story-news-copy">
          <p className="eyebrow">{article.category}</p>
          <h3>{article.title}</h3>
          <p>{article.excerpt}</p>
          <Link className="text-link" href="/blog">
            Read the story <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </article>
    </div>
  );
}
