// The "Lately on GitHub" list on the home page.
//
// GitHub has a public API: an address that answers with data instead of a web
// page. It's asked once, while the site is being built, and the answer is written
// into the HTML. So visitors never wait for GitHub, and nothing about them is
// sent there. The site is rebuilt every night (see .github/workflows/deploy.yml),
// which keeps the list fresh.
import { z } from 'astro/zod';
import { profile } from '../data/profile';

// The parts of GitHub's answer that are used here. Anything unexpected counts as
// a failed try instead of ending up on the page.
const answer = z.array(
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

export type Repo = z.infer<typeof answer>[number];

const TRIES = 3;

async function load(): Promise<Repo[]> {
  const account = profile.socials.find((social) => social.label === 'GitHub');
  if (!account) return [];
  const username = new URL(account.href).pathname.slice(1);

  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  // On GitHub Actions the workflow passes its own key, which raises the limit on
  // requests. On your computer it works without one.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  for (let attempt = 1; attempt <= TRIES; attempt++) {
    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=100`, {
        headers,
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw new Error(`GitHub answered with status ${response.status}`);
      const repos = answer.parse(await response.json());
      return repos.filter((repo) => !repo.fork && !repo.archived);
    } catch (error) {
      console.warn(`GitHub list, try ${attempt} of ${TRIES} failed:`, error instanceof Error ? error.message : error);
      if (attempt < TRIES) await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
  return []; // the section hides itself, and the rest of the site builds as usual
}

let repos: Promise<Repo[]> | undefined;

/** Public repositories, the most recently updated first. GitHub is only asked once. */
export const getRepos = () => (repos ??= load());
