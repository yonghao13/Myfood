// Collapses a hyphen surrounded by spaces on both sides (e.g. "glu - tamate"), a common
// line-wrap artifact in label text, without touching real hyphenated words like "sugar-free".
const WRAPPED_HYPHEN_PATTERN = /([a-z])\s+-\s+([a-z])/gi;

export function collapseLineWrapHyphens(text: string): string {
  return text.replace(WRAPPED_HYPHEN_PATTERN, '$1$2');
}
