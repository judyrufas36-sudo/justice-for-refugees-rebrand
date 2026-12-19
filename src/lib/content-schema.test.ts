import { describe, expect, it } from "vitest";
import { siteContentSchema } from "./content-schema";
import { seedContent } from "./seed-content";

describe("siteContentSchema", () => {
  it("accepts the bundled J-RENO content", () => {
    expect(siteContentSchema.safeParse(seedContent).success).toBe(true);
  });

  it("rejects unsafe resource and image URLs", () => {
    const unsafeContent = {
      ...seedContent,
      hero: { ...seedContent.hero, image: "javascript:alert(1)" },
    };

    expect(siteContentSchema.safeParse(unsafeContent).success).toBe(false);
  });

  it("adds defaults for admin controls when reading existing saved content", () => {
    const savedBeforeTheRedesign = {
      ...seedContent,
      homepage: undefined,
      hero: { ...seedContent.hero, actionHref: undefined },
    };

    const parsed = siteContentSchema.parse(savedBeforeTheRedesign);

    expect(parsed.homepage.showPrograms).toBe(true);
    expect(parsed.homepage.programsTitle).toBe("Justice in action, shaped by community.");
    expect(parsed.hero.actionHref).toBe("/programs");

    const partiallyUpdated = siteContentSchema.parse({
      ...seedContent,
      homepage: { showAbout: false },
    });

    expect(partiallyUpdated.homepage.showAbout).toBe(false);
    expect(partiallyUpdated.homepage.showPrograms).toBe(true);
    expect(partiallyUpdated.homepage.programsTitle).toBe(
      "Justice in action, shaped by community.",
    );
  });
});
