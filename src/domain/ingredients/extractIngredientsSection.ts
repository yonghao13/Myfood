const LABEL_PATTERN = /ingredients\s*:/i;
const STOP_PATTERN = /(may\s+contain|contains)\s*:|nutrition(al)?\s+(facts|information)/i;

/** Isolates the ingredient list from a full label/product text, per the v1 English parsing rules. */
export function extractIngredientsSection(rawText: string): string {
  const labelMatch = LABEL_PATTERN.exec(rawText);
  const afterLabel = labelMatch ? rawText.slice(labelMatch.index + labelMatch[0].length) : rawText;

  const stopMatch = STOP_PATTERN.exec(afterLabel);
  const section = stopMatch ? afterLabel.slice(0, stopMatch.index) : afterLabel;

  return section.trim();
}
