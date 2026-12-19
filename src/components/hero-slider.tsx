"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SiteContent } from "@/lib/content-schema";
import { storySlug } from "@/lib/story-slug";

type HeroSlide = {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  actionLabel: string;
  actionHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

function excerpt(description: string) {
  if (description.length <= 220) {
    return description;
  }

  const end = description.lastIndexOf(" ", 220);
  return `${description.slice(0, end > 0 ? end : 220).trim()}…`;
}

export function HeroSlider({
  hero,
  stories,
}: {
  hero: SiteContent["hero"];
  stories: SiteContent["stories"];
}) {
  const slides: HeroSlide[] = [
    {
      ...hero,
      image: "/upload/hero-community-01.jpg",
      secondaryLabel: "Discover our story",
      secondaryHref: "/about",
    },
    ...stories.slice(0, 3).map((story, index) => ({
      eyebrow: `Community story ${String(index + 1).padStart(2, "0")}`,
      title: story.title,
      description: excerpt(story.description),
      image: `/upload/hero-community-${String(index + 2).padStart(2, "0")}.jpg`,
      actionLabel: "Read community story",
      actionHref: `/stories/${storySlug(story.title)}`,
      secondaryLabel: "Explore our work",
      secondaryHref: "/programs",
    })),
  ];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const activeSlideIndex = activeIndex % slides.length;
  const activeSlide = slides[activeSlideIndex];

  useEffect(() => {
    if (isPaused || slides.length < 2) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [activeSlideIndex, isPaused, slides.length]);

  if (!activeSlide) {
    return null;
  }

  return (
    <section
      className="hero"
      role="region"
      aria-label="Featured J-RENO stories"
      aria-roledescription="carousel"
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsPaused(false);
        }
      }}
      onFocusCapture={() => setIsPaused(true)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="hero-image" aria-hidden="true">
        <img
          alt=""
          className={
            activeSlideIndex % 2 === 0
              ? "hero-photo-zoom-in"
              : "hero-photo-zoom-out"
          }
          key={activeSlideIndex}
          src={activeSlide.image}
        />
      </div>
      <div className="container hero-content">
        <p className="eyebrow hero-eyebrow">{activeSlide.eyebrow}</p>
        <h1>{activeSlide.title}</h1>
        <p className="hero-copy">{activeSlide.description}</p>
        <div className="hero-actions">
          <Link className="button button-light" href={activeSlide.actionHref}>
            {activeSlide.actionLabel} <span aria-hidden="true">→</span>
          </Link>
          <Link className="text-link text-link-light" href={activeSlide.secondaryHref}>
            {activeSlide.secondaryLabel}
          </Link>
        </div>
        <div className="hero-controls">
          <div className="hero-pagination" role="group" aria-label="Choose a feature">
            {slides.map((slide, index) => (
              <button
                aria-label={`Show feature ${index + 1}: ${slide.title}`}
                aria-pressed={index === activeSlideIndex}
                className="hero-pagination-button"
                key={`${index}-${slide.title}`}
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <span aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className="hero-slide-count" aria-live="polite" aria-atomic="true">
            {String(activeSlideIndex + 1).padStart(2, "0")} /{" "}
            {String(slides.length).padStart(2, "0")}
            <span className="visually-hidden">: {activeSlide.title}</span>
          </p>
          <div className="hero-slide-arrows" role="group" aria-label="Featured story navigation">
            <button
              aria-label="Previous featured story"
              className="hero-slide-arrow"
              disabled={slides.length < 2}
              onClick={() =>
                setActiveIndex((index) => (index - 1 + slides.length) % slides.length)
              }
              type="button"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              aria-label="Next featured story"
              className="hero-slide-arrow"
              disabled={slides.length < 2}
              onClick={() => setActiveIndex((index) => (index + 1) % slides.length)}
              type="button"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
