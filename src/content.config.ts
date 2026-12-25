// Describes the content of the site. Each project is one Markdown file in
// src/content/work/, and the schema below checks its frontmatter at build time,
// so a typo (a missing title, a misspelled category) fails the build with a
// clear message instead of quietly breaking a page.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, FIGURES } from './lib/taxonomy';

// A link must be a full https:// address or a path on this site, like /demos/moon.html.
const link = z.string().regex(/^(https:\/\/|\/)/, 'Use a full https:// link or a path that starts with /');

const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // One sentence, shown in lists and link previews.
      summary: z.string().max(170),
      category: z.enum(CATEGORIES),
      stack: z.array(z.string()).min(1),
      // Lower numbers come first everywhere on the site.
      order: z.number().int(),
      // Featured projects appear on the home page.
      featured: z.boolean().default(false),
      year: z.number().int().optional(),
      role: z.string().optional(),
      live: link.optional(),
      // What that link is called. Leave it out for "Live site"; a game says "Play".
      liveLabel: z.string().max(12).optional(),
      code: link.optional(),
      // The drawing on the project's cover plate (see src/components/Figure.astro).
      // The "layers" drawing also takes its box labels, top to bottom, and an
      // optional outside service drawn beside the second box (like Razorpay).
      figure: z.enum(FIGURES),
      layers: z.array(z.string()).max(4).optional(),
      service: z.string().max(12).optional(),
      // A real screenshot replaces the drawing. Put the image in src/assets/work/
      // and write `cover: ../../assets/work/name.png` plus a `coverAlt` description.
      cover: image().optional(),
      coverAlt: z.string().optional(),
      // A short clip that plays inside the big plate on the project's page. Put the
      // file in public/videos/. The caption says what it shows, for everyone who
      // can't or doesn't want to watch it.
      video: z
        .object({
          src: z.string().regex(/^\/videos\/.+\.mp4$/, 'Use a path like /videos/name.mp4'),
          seconds: z.number().int().positive(),
          caption: z.string(),
        })
        .optional(),
      // Logins for a public demo, shown in a "Try it yourself" box with copy buttons.
      // Only for accounts made to be shared: everything here is readable by anyone.
      demo: z
        .object({
          accounts: z.array(z.object({ role: z.string(), email: z.email() })).min(1),
          password: z.string(),
          note: z.string().optional(),
        })
        .optional(),
    }),
});

export const collections = { work };
