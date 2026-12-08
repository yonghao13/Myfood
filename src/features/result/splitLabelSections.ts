// Purely a display concern: breaks the raw label text into readable paragraphs at recognized
// section markers (English and French), so a dense scanned label doesn't render as one blob.
// This is separate from `domain/ingredients` (which extracts/tokenizes text for scoring) — this
// only reformats the same raw string for display.
const MARKER_KEYWORDS =
  'ingredients\\s*:|ingr[ée]dients\\s*:|may\\s+contain\\s*:|contains\\s*:|contient\\s*:|peut\\s+contenir\\s*:';
const SECTION_MARKERS = new RegExp(`(${MARKER_KEYWORDS})`, 'i');
const LEADING_MARKER = new RegExp(`^(${MARKER_KEYWORDS})`, 'i');

/** True for a section (as returned by splitLabelSections) that starts with a marker like "Contains:". */
export function isLabeledSection(section: string): boolean {
  return LEADING_MARKER.test(section);
}

export function splitLabelSections(rawText: string): string[] {
  const parts = rawText.split(SECTION_MARKERS);

  const sections: string[] = [];

  const lead = parts[0]?.trim();
  if (lead) sections.push(lead);

  for (let i = 1; i < parts.length; i += 2) {
    const marker = parts[i]?.trim() ?? '';
    const body = parts[i + 1]?.trim() ?? '';
    const section = `${marker} ${body}`.trim();
    if (section) sections.push(section);
  }

  return sections;
}
