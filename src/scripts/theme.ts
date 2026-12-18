// Light and dark themes. The first choice is made by a tiny inline script in
// BaseLayout.astro, before anything is drawn, so the page never flashes the
// wrong colours. This file handles switching afterwards.

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const BACKGROUND: Record<Theme, string> = { light: '#f4f3ee', dark: '#121211' };
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export const getTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

function savedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null; // storage can be blocked, for example in some private windows
  }
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BACKGROUND[theme]);
  document.dispatchEvent(new CustomEvent<Theme>('themechange', { detail: theme }));
}

/** Switch theme and remember the choice. Cross-fades where the browser can. */
export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Not saved, but the switch still works for this visit.
  }
  if (!document.startViewTransition || reduceMotion.matches) {
    apply(theme);
    return;
  }
  document.startViewTransition(() => apply(theme));
}

export const toggleTheme = () => setTheme(getTheme() === 'dark' ? 'light' : 'dark');

// Until the visitor picks a theme, follow the device setting, even if it
// changes while the page is open (for example at sunset).
systemDark.addEventListener('change', (event) => {
  if (!savedTheme()) apply(event.matches ? 'dark' : 'light');
});
