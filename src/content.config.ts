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
    }),
});

export const collections = { work };
