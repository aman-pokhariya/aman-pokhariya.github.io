# aman-pokhariya.github.io

The personal site of Aman Pokhariya: selected projects, a short background and contact details.

It's a static site built with [Astro](https://astro.build) and TypeScript and styled with hand-written CSS. Every page
is plain HTML made ahead of time, so it loads fast, works without JavaScript and costs nothing to host. A few small
scripts add the extras: the command menu, the theme switch, the copy buttons and the video player.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.23.4 or newer. The `.nvmrc` file asks for 24.

```sh
npm install       # once, to download the tools
npm run dev       # opens the site at http://localhost:4321 and reloads as you edit
```

| Command           | What it does                                                         |
| :---------------- | :------------------------------------------------------------------- |
| `npm run dev`     | Runs the site locally while you work on it                           |
| `npm run check`   | Checks the TypeScript and every project file for mistakes           |
| `npm run build`   | Builds the finished site into `dist/`                                |
| `npm run preview` | Serves `dist/` locally, to see exactly what will be published        |
| `npm test`        | Builds the site and runs the automatic tests (see [Tests](#tests))   |

## Changing the content

Most changes are text, not code.

| To change…                                                      | Edit                             |
| :-------------------------------------------------------------- | :------------------------------- |
| Name, headline, intro, About text, status line, email, links    | `src/data/profile.ts`            |
| The résumé (see the steps at the top of the file)               | `resume/resume.html`, then print it over `public/Aman-Pokhariya-Resume.pdf` |
| The Toolkit list                                                | `src/data/toolkit.ts`            |
| Education (the section stays hidden while the list is empty)    | `src/data/education.ts`          |
| Projects                                                        | `src/content/work/*.md`          |
| The portrait                                                    | `src/assets/aman.webp`           |
| Project screenshots                                             | `src/assets/work/`               |
| Project videos                                                  | `public/videos/`                 |
| Visitor counting (off while the code is empty)                  | `analytics` in `src/data/profile.ts` |
| Favicon and the home page's link-preview image                  | `public/`                        |

Typewriter quotes in the data files are turned into real ones (`I'm` becomes `I’m`) when the site is built, so type them
normally.

### Adding a project

Create a Markdown file in `src/content/work/`. Its name becomes the address: `weather-app.md` is published at
`/work/weather-app`.

```md
---
title: Weather App
summary: One sentence about what it does, at most 170 characters.
category: Frontend # Full-stack, Systems, Simulation, Frontend or Early work
stack: [React, TypeScript, OpenWeather API]
order: 14 # its place in every list; lower numbers come first
featured: false # true also puts it on the home page
year: 2026 # optional
role: Solo project # optional
live: https://weather.example.com # optional
liveLabel: Try it # optional; without it the link says "Live site"
code: https://github.com/aman-pokhariya/weather-app # optional
figure: code # the line drawing on its cover
---

## Overview

Write the project page here in Markdown.
```

The page shows an "On this page" list once it has three or more `##` headings. If a field is missing or misspelled,
`npm run check` and `npm run build` stop with a message that names the file and the field.

**Cover drawings.** `figure` picks one of the line drawings in `src/components/Figure.astro`: `layers`, `court`,
`terminal`, `loop`, `code`, `kanban`, `list`, `notes`, `orbit`, `notification` or `markup`. The `layers` drawing takes
its box labels from `layers` (top to bottom, up to four), plus an optional `service` drawn beside the middle box:

```yaml
figure: layers
layers: [React storefront, Express API · Node.js, MongoDB]
service: Razorpay
```

**Real screenshots.** To show a screenshot instead of a drawing, put the image in `src/assets/work/` and add two lines.
Astro resizes it and converts it to WebP when the site is built.

```yaml
cover: ../../assets/work/weather-app.png
coverAlt: The forecast screen, showing a week of weather for Delhi
```

Screenshots can go into the text as well. Put the caption in `*italics*` on the next line; two pictures on one line sit
side by side:

```md
![The search box with three matching cities](../../assets/work/weather-search.png)
*Results appear while you type.*
```

**A video.** Put a short MP4 in `public/videos/` and add it below the cover. The big picture on the project page gets a
play button, and nothing is downloaded until someone presses it. Keep clips to a few megabytes, because every version of
the file stays in the repository's history.

```yaml
video:
  src: /videos/weather-app.mp4
  seconds: 20
  caption: Searching for a city and opening its forecast.
```

**A demo login.** If the live site has an account made for visitors, this shows a "Try it yourself" box with copy
buttons. Anyone can read it, so never put a real account here.

```yaml
demo:
  accounts:
    - { role: Visitor, email: demo@example.com }
  password: the-demo-password
  note: Anything else worth knowing. # optional
```

## How it's put together

```text
src/
  content/work/       one Markdown file per project
  content.config.ts   the rules every project file has to follow
  data/               profile, toolkit and education
  assets/             the portrait, project screenshots, and the fonts used in link previews
  components/         header, footer, command menu, cover plates and drawings
  components/home/    the sections of the home page
  layouts/            the HTML shell every page shares (meta tags, fonts, theme)
  lib/                helpers used during the build: project list, GitHub list, quotes
  pages/              one file per address: home, /work, /work/<project>, 404, robots.txt
  pages/og/           makes the link-preview image of each project
  scripts/            small browser scripts: theme, command menu, copy buttons, video, clock
  styles/global.css   colours, type, spacing and shared styles
public/               files published as they are: favicons, preview image, videos, demos, résumé PDF
resume/               the résumé as an HTML page, which prints to the PDF
tests/                the automatic tests, and the small server they use
```

Some details worth knowing:

- **Fonts.** Newsreader for headings, IBM Plex Sans for text and IBM Plex Mono for labels. Astro downloads them during
  the build and serves them from the site itself, with metric-matched fallbacks so text doesn't jump while they load.
- **Themes.** Light and dark follow the device setting until a visitor picks one, and the choice is remembered. All
  text meets the WCAG AA contrast ratio in both.
- **Command menu.** Press <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac) or <kbd>/</kbd>. It's a
  native `<dialog>` built on the ARIA combobox pattern, so it works from the keyboard and with screen readers.
- **No-JavaScript features.** The project filter on `/work` is radio buttons and CSS `:has()`. The header line, the
  reading bar on project pages and the way blocks fade in as you scroll are CSS scroll-driven animations. Page changes
  cross-fade with the browser's View Transitions.
- **Hero drawing.** On wide screens, a drawing beside the introduction (`src/components/home/HeroFigure.astro`) draws
  itself once, then shows one request going from the browser to the API and MongoDB and back, with a caption for each
  step. It's an inline SVG moved by CSS only, and a few lines of JavaScript pause it while it's scrolled out of sight.
  Phones and narrow windows don't show it.
- **Motion.** Drawings move when you hover over a project, and the big one on each project page moves on its own. Add the
  class `appear` to anything that should fade in on scroll. Visitors who turn on reduced motion in their system settings
  get a still site: nothing slides, turns, fades in or moves, and pages switch without the cross-fade.
- **Link previews.** The picture shown when a project is shared on WhatsApp or LinkedIn is made during the build from the
  project's title and its cover. Try one at `/og/campusswap.jpg`. To restyle them all, edit
  `src/components/PreviewImage.astro`.
- **Links in a new tab.** Links to other websites (GitHub, LinkedIn, live sites), to the demos and to the résumé open in
  a new tab, so the portfolio stays open behind them. They use `src/components/NewTabLink.astro`, which also tells
  screen readers "opens in a new tab"; links in the Markdown files get the same from a small plugin in
  `astro.config.mjs`. The pages of this site, project pages included, open in the same tab, so the Back button and the
  cross-fade between pages work.
- **Lately on GitHub.** The calendar of green squares and the list of repositories are read from GitHub while the site
  is built, so visitors never contact GitHub themselves. If GitHub can't be reached, the section is left out and
  everything else is built as usual. GitHub only counts a commit in the calendar when its email address belongs to your
  GitHub account (Settings → Emails); private repositories count once "Private contributions" is switched on in your
  profile.
- **Visitor counting.** Off by default. With a [GoatCounter](https://www.goatcounter.com) code in `profile.ts`, page
  views and clicks on the live, source, video and résumé links are counted, without cookies. The footer's wording changes
  with it.
- **Printing.** Pages print cleanly, without the header, menu or footer navigation.

## Publishing

### GitHub Pages (set up already)

`.github/workflows/deploy.yml` checks, builds, tests and publishes the site every time you push to `main`, and once
every night to refresh the GitHub section. If a test fails, nothing is published and the live site stays as it was. If
nothing happens in the repository for 60 days, GitHub pauses the nightly run; you can turn it on again in the
**Actions** tab.

1. Name the repository `aman-pokhariya.github.io`, so the site lives at https://aman-pokhariya.github.io. (With any
   other name it's served from a sub-folder, and `astro.config.mjs` would need a `base` setting.)
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push. The **Actions** tab shows the progress, and the site updates a minute or two later.

### Vercel (alternative)

Import the repository on vercel.com; the settings are detected automatically. `vercel.json` makes addresses like
`/work/campusswap` work without `.html`. Change `site` in `astro.config.mjs` to the new address, so links in the
sitemap and in link previews point to the right place.

## Tests

`npm test` builds the site, then a robot ([Playwright](https://playwright.dev)) opens it in Microsoft Edge and goes
through three checklists in `tests/`. Every test runs twice, on a laptop-sized and a phone-sized screen, and the whole
run takes about a minute.

| File                | What it checks                                                                                  |
| :------------------ | :---------------------------------------------------------------------------------------------- |
| `pages.spec.ts`     | Every page opens with one heading, all its pictures, no errors and nothing wider than the screen; every link inside the site leads somewhere; new-tab links follow the rule above; link previews, the 404 page and the résumé PDF exist |
| `features.spec.ts`  | Projects open in the same tab; the hero drawing (moving, resting out of sight, still for reduced motion); the theme switch (and that it's remembered), the command menu, the work filter, every video and every copy button |
| `calendar.spec.ts`  | Reading GitHub's two kinds of answer, with made-up samples, and that the calendar adds up        |

New projects and pages are tested automatically, because the list of pages is read from `dist/`. The tests never visit
other websites: links to them get an empty page instead, so the result doesn't depend on GitHub or LinkedIn being up.

```sh
npm test                        # build, then run everything
npx playwright test             # run again without building
npx playwright test --ui        # a window where you can watch each step
npx playwright test -g "menu"   # only the tests with "menu" in their name
```

When a test fails, the message names the page and what was expected, and `test-results/` has a picture of the screen
at that moment. On GitHub, the failed run has a **test-report** download at the bottom of its page.

Edge comes with Windows and is installed on GitHub's computers too, so there's nothing extra to download. With only
Chrome, change `channel` in `playwright.config.ts` to `'chrome'`.

## A note on `npm audit`

`npm audit` reports a moderate issue in `css-what`, a CSS parser used by `svgo`, the SVG optimiser Astro runs during
the build. It only parses this project's own files and never runs in a visitor's browser. The fix will arrive with a
future `svgo` and Astro update. Don't run `npm audit fix --force`: it "fixes" it by downgrading Astro to version 5.
