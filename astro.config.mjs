// @ts-check
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// The address the finished site lives at. It's used for canonical links, the
// sitemap and link previews, so change it if you deploy somewhere else.
const SITE = 'https://aman-pokhariya.github.io';

// Markdown has no way to say "open this link in a new tab", so this small plugin
// does it for every link to another website (or to a demo) in a project's text.
// It writes the same HTML as src/components/NewTabLink.astro.
/** @type {import('satteri').HastPluginDefinition} */
const linksInNewTab = {
  name: 'links-in-new-tab',
  element: {
    filter: ['a'],
    visit(link, page) {
      if (!/^(https?:|\/demos\/)/.test(String(link.properties.href))) return;
      page.setProperty(link, 'target', '_blank');
      page.setProperty(link, 'rel', 'noopener');
      page.appendChild(link, {
        type: 'element',
        tagName: 'span',
        properties: { className: ['visually-hidden'] },
        children: [{ type: 'text', value: ' (opens in a new tab)' }],
      });
    },
  },
};

export default defineConfig({
  site: SITE,

  // Pages are built as files like /work/campusswap.html and linked without a
  // slash at the end (/work/campusswap). GitHub Pages, Netlify and Vercel (with
  // cleanUrls, see vercel.json) all serve that address.
  build: { format: 'file' },
  trailingSlash: 'never',

  // Astro 7 removes line breaks between tags the way React does, which glues a
  // link to the next word in a sentence. `true` keeps normal HTML spacing.
  compressHTML: true,

  // Start downloading a page as soon as someone hovers its link, so clicks feel instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },

  integrations: [sitemap()],

  // Fonts are downloaded once at build time and served from this site: no Google
  // Fonts request, no layout jump (Astro makes size-matched fallback fonts).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Newsreader',
      cssVariable: '--font-serif',
      weights: ['200 800'],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'IBM Plex Sans',
      cssVariable: '--font-sans',
      weights: ['100 700'],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'IBM Plex Mono',
      cssVariable: '--font-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],

  markdown: {
    processor: satteri({ hastPlugins: [linksInNewTab] }),
    // Code blocks get both a light and a dark colour set; global.css picks one.
    shikiConfig: {
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
      defaultColor: false,
    },
  },
});
