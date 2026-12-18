// Small helpers for the "work" collection, shared by every page that lists projects.
import { getCollection, type CollectionEntry } from 'astro:content';
import { typeset } from './typography';

export type Work = CollectionEntry<'work'>;

/** Every project, in the order set by each file's `order` field. */
export async function getWork(): Promise<Work[]> {
  const entries = await getCollection('work');
  return entries
    .map((entry) => ({
      ...entry,
      data: { ...entry.data, title: typeset(entry.data.title), summary: typeset(entry.data.summary) },
    }))
    .sort((a, b) => a.data.order - b.data.order);
}

/** The URL of a project's page. */
export const workUrl = (entry: Work) => `/work/${entry.id}`;

/** 1 -> "01", so numbers line up in lists. */
export const pad = (value: number) => String(value).padStart(2, '0');

/** "Full-stack" -> "full-stack", for ids and data attributes. */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/** Is a link on another site? Those get an arrow pointing out of the page. */
export const isExternal = (href: string) => /^https?:\/\//.test(href);
