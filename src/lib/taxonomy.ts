// The fixed lists that project files choose from. This file must not import
// anything from 'astro:content', because the content config reads it.

/** The categories on the Work page, in the order their filters appear. */
export const CATEGORIES = ['Full-stack', 'Systems', 'Simulation', 'Frontend', 'Early work'] as const;

/** The drawings available for project cover plates (see src/components/Figure.astro). */
export const FIGURES = [
  'layers',
  'court',
  'terminal',
  'loop',
  'code',
  'kanban',
  'list',
  'notes',
  'orbit',
  'notification',
  'markup',
] as const;

export type Category = (typeof CATEGORIES)[number];
export type FigureName = (typeof FIGURES)[number];
