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
    }),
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
