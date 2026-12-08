import type { AdditiveDatabase, AdditiveEntry } from './types';

/**
 * Test fixture data ONLY — for exercising the parser/scoring engine before Phase 4 builds the
 * real, human-verified Supabase-backed additive list (see project brief section 8). Do not treat
 * these entries as a trustworthy source of health claims.
 */
type MockAdditiveEntry = AdditiveEntry & { aliases: string[] };

const MOCK_ADDITIVES: MockAdditiveEntry[] = [
  {
    id: 'aspartame',
    canonicalName: 'Aspartame',
    eNumber: 'E951',
    severity: 'moderate',
    summary: 'IARC Group 2B — possibly carcinogenic to humans (classified 2023).',
    sources: [
      {
        sourceName: 'IARC',
        sourceUrl: 'https://www.iarc.who.int/news-events/aspartame-hazard-and-risk-assessment-results-released/',
        classificationText: 'IARC Group 2B',
      },
    ],
    aliases: ['aspartame'],
  },
  {
    id: 'titanium-dioxide',
    canonicalName: 'Titanium dioxide',
    eNumber: 'E171',
    severity: 'high',
    summary: 'No longer authorised as a food additive in the EU.',
    sources: [
      {
        sourceName: 'EFSA',
        sourceUrl:
          'https://www.efsa.europa.eu/en/news/titanium-dioxide-e171-no-longer-considered-safe-when-used-food-additive',
        classificationText: 'No longer authorised in the EU (Regulation (EU) 2022/63)',
      },
    ],
    aliases: ['titanium dioxide'],
  },
  {
    id: 'msg',
    canonicalName: 'Monosodium glutamate',
    eNumber: 'E621',
    severity: 'low',
    summary: 'Limited or contested evidence of harm at typical food-use levels.',
    sources: [
      {
        sourceName: 'EFSA',
        sourceUrl: 'https://www.efsa.europa.eu/en/efsajournal/pub/4910',
        classificationText: 'ADI established; estimated exposure may exceed safe levels for some groups',
      },
    ],
    aliases: ['monosodium glutamate', 'msg'],
  },
  {
    id: 'sodium-benzoate',
    canonicalName: 'Sodium benzoate',
    eNumber: 'E211',
    severity: 'moderate',
    summary: 'Regulators have flagged safety concerns in combination with vitamin C (benzene formation).',
    sources: [
      {
        sourceName: 'FDA',
        sourceUrl:
          'https://www.fda.gov/food/environmental-contaminants-food/questions-and-answers-occurrence-benzene-soft-drinks-and-other-beverages',
        classificationText: 'Benzoate salts + ascorbic acid can form benzene under certain conditions',
      },
    ],
    aliases: ['sodium benzoate'],
  },
];

function findByENumber(eNumber: string): MockAdditiveEntry | undefined {
  return MOCK_ADDITIVES.find((entry) => entry.eNumber === eNumber);
}

function findByName(normalizedName: string): MockAdditiveEntry | undefined {
  return MOCK_ADDITIVES.find((entry) =>
    entry.aliases.some((alias) => normalizedName === alias || normalizedName.includes(alias))
  );
}

function toAdditiveEntry({ aliases: _aliases, ...entry }: MockAdditiveEntry): AdditiveEntry {
  return entry;
}

export const mockAdditiveDatabase: AdditiveDatabase = {
  async lookup({ normalizedName, eNumber }) {
    const match = (eNumber && findByENumber(eNumber)) || findByName(normalizedName);
    return match ? toAdditiveEntry(match) : undefined;
  },
};
