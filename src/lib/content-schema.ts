import { z } from "zod";

const text = (maxLength: number) => z.string().trim().min(1).max(maxLength);
const url = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(
    (value) =>
      (value.startsWith("/") && !value.startsWith("//")) ||
      value.startsWith("https://"),
    {
      message: "Use a local path or an HTTPS URL.",
    },
  );
const optionalUrl = z.union([z.literal(""), url]).default("");

const homepageDefaults = {
  showStats: true,
  showAbout: true,
  showPrograms: true,
  showStories: true,
  showResources: true,
  showContact: true,
  programsEyebrow: "What we do",
  programsTitle: "Justice in action, shaped by community.",
  storiesEyebrow: "Community voices",
  storiesTitle: "Change begins when people come together.",
  resourcesEyebrow: "Knowledge & support",
  resourcesTitle: "Useful information, made easier to find.",
  resourcesDescription:
    "Browse practical resources on rights, protection, wellbeing, and community support.",
  contactEyebrow: "Stand with communities",
  contactTitle: "There is a place for you in this work.",
  contactActionLabel: "Start a conversation",
  customSections: [],
};

const customHomepageSectionSchema = z
  .object({
    id: text(80),
    eyebrow: z.string().trim().max(80).default(""),
    title: text(180),
    description: text(1600),
    layout: z.enum(["editorial", "feature", "spotlight"]).default("editorial"),
    image: optionalUrl,
    actionLabel: z.string().trim().max(50).default(""),
    actionHref: optionalUrl,
    enabled: z.boolean().default(true),
  })
  .strict()
  .refine(
    (section) =>
      Boolean(section.actionLabel) === Boolean(section.actionHref),
    {
      message: "Add both a call-to-action label and destination, or neither.",
      path: ["actionHref"],
    },
  );

export const siteContentSchema = z
  .object({
    brand: z.object({
      name: text(120),
      acronym: text(24),
      tagline: text(180),
    }),
    hero: z.object({
      eyebrow: text(80),
      title: text(180),
      description: text(700),
      image: url,
      actionLabel: text(50),
      actionHref: url.default("/programs"),
    }),
    homepage: z
      .object({
        showStats: z.boolean().default(homepageDefaults.showStats),
        showAbout: z.boolean().default(homepageDefaults.showAbout),
        showPrograms: z.boolean().default(homepageDefaults.showPrograms),
        showStories: z.boolean().default(homepageDefaults.showStories),
        showResources: z.boolean().default(homepageDefaults.showResources),
        showContact: z.boolean().default(homepageDefaults.showContact),
        programsEyebrow: text(80).default(homepageDefaults.programsEyebrow),
        programsTitle: text(180).default(homepageDefaults.programsTitle),
        storiesEyebrow: text(80).default(homepageDefaults.storiesEyebrow),
        storiesTitle: text(180).default(homepageDefaults.storiesTitle),
        resourcesEyebrow: text(80).default(homepageDefaults.resourcesEyebrow),
        resourcesTitle: text(180).default(homepageDefaults.resourcesTitle),
        resourcesDescription: text(700).default(
          homepageDefaults.resourcesDescription,
        ),
        contactEyebrow: text(80).default(homepageDefaults.contactEyebrow),
        contactTitle: text(180).default(homepageDefaults.contactTitle),
        contactActionLabel: text(50).default(homepageDefaults.contactActionLabel),
        customSections: z
          .array(customHomepageSectionSchema)
          .max(12)
          .default(homepageDefaults.customSections),
      })
      .default(homepageDefaults),
    about: z.object({
      title: text(140),
      body: text(1600),
      vision: text(700),
      image: url,
    }),
    objectives: z
      .array(
        z.object({
          title: text(140),
          description: text(700),
        }),
      )
      .min(1)
      .max(12),
    achievements: z
      .array(
        z.object({
          description: text(700),
        }),
      )
      .min(1)
      .max(12),
    stats: z
      .array(
        z.object({
          value: text(20),
          label: text(80),
        }),
      )
      .min(1)
      .max(8),
    programs: z
      .array(
        z.object({
          title: text(100),
          description: text(600),
          image: url,
        }),
      )
      .min(1)
      .max(12),
    stories: z
      .array(
        z.object({
          title: text(140),
          description: text(700),
          image: url,
        }),
      )
      .min(1)
      .max(12),
    article: z.object({
      title: text(160),
      category: text(80),
      excerpt: text(700),
      body: text(20000),
      author: text(100),
    }),
    gallery: z
      .array(
        z.object({
          image: url,
          caption: text(120),
        }),
      )
      .min(1)
      .max(40),
    resources: z
      .array(
        z.object({
          title: text(120),
          description: text(400),
          url,
        }),
      )
      .min(1)
      .max(30),
    contact: z.object({
      address: text(240),
      phone: text(80),
      email: z.string().trim().email().max(254),
      website: text(120),
    }),
  })
  .strict();

export type SiteContent = z.infer<typeof siteContentSchema>;
