// The link-preview image of every project, at /og/<project>.jpg. They're made
// during the build, so a new project gets its own without any extra work:
//
//   1. PreviewImage.astro draws the picture as an SVG
//   2. resvg turns the SVG into pixels, using the two fonts in src/assets/fonts
//   3. sharp saves the pixels as a small JPEG
import { join } from 'node:path';
import { Resvg, type ResvgRenderOptions } from '@resvg/resvg-js';
import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import sharp from 'sharp';
import PreviewImage from '../../components/PreviewImage.astro';
import { profile } from '../../data/profile';
import { getWork, type Work } from '../../lib/work';

export async function getStaticPaths() {
  return (await getWork()).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const fonts = join(process.cwd(), 'src/assets/fonts');
const options: ResvgRenderOptions = {
  font: {
    fontFiles: [join(fonts, 'Newsreader72pt-Regular.ttf'), join(fonts, 'IBMPlexMono-Regular.ttf')],
    loadSystemFonts: false,
  },
};

/** How wide a text is in the title font, as a multiple of the font size. */
function widthOf(text: string): number {
  const safe = text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><text font-family="Newsreader 72pt" font-size="100" letter-spacing="-2.5">${safe}</text></svg>`;
  return (new Resvg(svg, options).getBBox()?.width ?? 0) / 100;
}

/** Breaks a title into lines of at most `room` pixels. */
function wrap(title: string, size: number, room: number): string[] {
  const lines: string[] = [];
  for (const word of title.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`;
    if (lines.length > 0 && widthOf(longer) * size <= room) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Finds the largest size at which the title fits beside the picture, in 3 lines or fewer. */
function fit(title: string) {
  const room = 436;
  let size = 88;
  let lines = wrap(title, size, room);
  while (size > 40 && (lines.length > 3 || lines.some((line) => widthOf(line) * size > room))) {
    size -= 2;
    lines = wrap(title, size, room);
  }
  return { size, lines };
}

/** The first few tools, as many as fit next to the site's address. */
function shorten(stack: readonly string[]): string {
  let text = stack[0];
  for (const tool of stack.slice(1)) {
    if (`${text} · ${tool}`.length > 46) break;
    text += ` · ${tool}`;
  }
  return text;
}

/** The project's screenshot, cropped to the frame and written into a data: address. */
async function picture(cover: Work['data']['cover']): Promise<string | undefined> {
  // Astro keeps the path of the original file on every imported image.
  const file = (cover as { fsPath?: string } | undefined)?.fsPath;
  if (!file) return undefined;
  const png = await sharp(file).resize(1120, 700, { fit: 'cover', position: 'top' }).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

export const GET: APIRoute<{ entry: Work }> = async ({ props, site }) => {
  const { title, category, stack, cover, figure, layers, service } = props.entry.data;

  const container = await AstroContainer.create();
  const html = await container.renderToString(PreviewImage, {
    props: {
      ...fit(title),
      label: `${profile.name} — ${category}`.toUpperCase(),
      footer: [site?.host ?? '', shorten(stack)].map((text) => text.toUpperCase()),
      picture: await picture(cover),
      figure,
      layers,
      service,
    },
  });
  // Astro marks elements with attributes that have no value, which HTML allows and SVG files don't.
  const svg = html.slice(html.indexOf('<svg')).replace(/ data-astro-[\w-]+(?=[\s>/])/g, '');

  const pixels = new Resvg(svg, options).render().asPng();
  const jpeg = await sharp(pixels).jpeg({ quality: 88, chromaSubsampling: '4:4:4', mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': 'image/jpeg' } });
};
