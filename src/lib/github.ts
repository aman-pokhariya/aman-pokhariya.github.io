// What the home page shows in "Lately on GitHub": the calendar of green squares and
// the list of repositories.
//
// GitHub has a public API: an address that answers with data instead of a web
// page. It's asked once, while the site is being built, and the answer is written
// into the HTML. So visitors never wait for GitHub, and nothing about them is
// sent there. The site is rebuilt every night (see .github/workflows/deploy.yml),
// which keeps everything fresh.
import { z } from 'astro/zod';
import { profile } from '../data/profile';

const account = profile.socials.find((social) => social.label === 'GitHub');
const username = account ? new URL(account.href).pathname.slice(1) : '';

// On GitHub Actions the workflow passes its own key, which raises the limit on
// requests. On your computer everything here works without one.
const key = process.env.GITHUB_TOKEN;

const TRIES = 3;

/** Asks GitHub up to three times. If it never gives a usable answer, the result is undefined. */
async function ask<Answer>(what: string, url: string, options: RequestInit, read: (response: Response) => Promise<Answer>) {
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10_000) });
      if (!response.ok) throw new Error(`GitHub answered with status ${response.status}`);
      return await read(response);
    } catch (error) {
      console.warn(`GitHub ${what}, try ${attempt} of ${TRIES} failed:`, error instanceof Error ? error.message : error);
      if (attempt < TRIES) await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}

/* The list of repositories ------------------------------------------------- */

// The parts of GitHub's answer that are used here. Anything unexpected counts as
// a failed try instead of ending up on the page.
const repoList = z.array(
  z.object({
    name: z.string(),
    html_url: z.url(),
    description: z.string().nullable(),
    language: z.string().nullable(),
    fork: z.boolean(),
    archived: z.boolean(),
    pushed_at: z.coerce.date(),
  }),
);

export type Repo = z.infer<typeof repoList>[number];

async function loadRepos(): Promise<Repo[]> {
  if (!username) return [];
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  if (key) headers.Authorization = `Bearer ${key}`;

  const url = `https://api.github.com/users/${username}/repos?sort=pushed&per_page=100`;
  const repos = await ask('list', url, { headers }, async (response) => repoList.parse(await response.json()));
  // Without an answer the section hides itself, and the rest of the site builds as usual.
  return repos?.filter((repo) => !repo.fork && !repo.archived) ?? [];
}

let repos: Promise<Repo[]> | undefined;

/** Public repositories, the most recently updated first. GitHub is only asked once. */
export const getRepos = () => (repos ??= loadRepos());

/* The calendar ------------------------------------------------------------- */

// One square per day for the last year. A "contribution" is a commit, a pull
// request, an issue or a new repository. `level` is how green GitHub paints the
// day: 0 for nothing, up to 4 for the busiest days.
const calendar = z.array(z.object({ date: z.iso.date(), count: z.number().int(), level: z.number().int().min(0).max(4) })).min(300);

export type Day = z.infer<typeof calendar>[number];

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

const apiAnswer = z.object({
  data: z.object({
    user: z.object({
      contributionsCollection: z.object({
        contributionCalendar: z.object({
          weeks: z.array(
            z.object({
              contributionDays: z.array(
                z.object({ date: z.string(), contributionCount: z.number(), contributionLevel: z.enum(LEVELS) }),
              ),
            }),
          ),
        }),
      }),
    }),
  }),
});

/** Reads the calendar from the API's answer. */
export function readApiAnswer(answer: unknown): Day[] {
  const { weeks } = apiAnswer.parse(answer).data.user.contributionsCollection.contributionCalendar;
  const days = weeks.flatMap((week) => week.contributionDays);
  return calendar.parse(
    days.map((day) => ({ date: day.date, count: day.contributionCount, level: LEVELS.indexOf(day.contributionLevel) })),
  );
}

/** Reads the calendar from the HTML of the public profile page. */
export function readProfilePage(html: string): Day[] {
  // The number of contributions is in a tooltip: "3 contributions on December 19th."
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(/<tool-tip\b[^>]*\sfor="([^"]+)"[^>]*>([^<]*)</g)) {
    counts.set(id, Number.parseInt(text, 10) || 0); // "No contributions" has no number
  }

  const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  const days = [...html.matchAll(/<td\b[^>]*\sdata-date="[^>]*>/g)].map(([tag]) => ({
    date: attribute(tag, 'data-date'),
    count: counts.get(attribute(tag, 'id') ?? ''),
    level: Number(attribute(tag, 'data-level')),
  }));
  // The table lists all Sundays first, then all Mondays; put the days in order.
  return calendar.parse(days).sort((a, b) => a.date.localeCompare(b.date));
}

async function loadCalendar(): Promise<Day[] | undefined> {
  if (!username) return undefined;

  // The official way. It only works with a key, so it's used on GitHub Actions.
  if (key) {
    const query = `query ($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
      weeks { contributionDays { date contributionCount contributionLevel } } } } } }`;
    const days = await ask(
      'calendar',
      'https://api.github.com/graphql',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}` },
        body: JSON.stringify({ query, variables: { login: username } }),
      },
      async (response) => readApiAnswer(await response.json()),
    );
    if (days) return days;
  }

  // On your own computer there's no key, so the same calendar is read from your
  // public profile. It's also the backup when the API doesn't answer.
  return ask('calendar on the profile page', `https://github.com/users/${username}/contributions`, {}, async (response) =>
    readProfilePage(await response.text()),
  );
}

let days: Promise<Day[] | undefined> | undefined;

/** Every day of the last year, oldest first. Undefined when GitHub couldn't be reached. */
export const getCalendar = () => (days ??= loadCalendar());
