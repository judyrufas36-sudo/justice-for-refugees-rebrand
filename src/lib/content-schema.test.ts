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
});
