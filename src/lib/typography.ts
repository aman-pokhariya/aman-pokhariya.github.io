// Turns typewriter quotes into typographic ones, so text typed into the data
// files reads as if it were typeset: I'm → I’m, "word" → “word”.
// (Markdown pages already get this from Astro's smart punctuation.)
export function typeset(text: string): string {
  return text
    .replace(/(\w)'(\w)/g, '$1’$2') // apostrophes inside words: don't, I'm
    .replace(/(^|[\s([{])'/g, '$1‘') // an opening single quote
    .replace(/'/g, '’') // closing single quotes and trailing apostrophes
    .replace(/(^|[\s([{])"/g, '$1“') // an opening double quote
    .replace(/"/g, '”'); // a closing double quote
}
