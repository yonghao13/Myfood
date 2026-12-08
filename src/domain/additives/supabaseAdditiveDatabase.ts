import { supabase } from '../../services/supabaseClient';
import type { AdditiveDatabase, AdditiveEntry, Severity } from './types';

type CachedAdditive = AdditiveEntry & { aliases: string[] };

// The verified additive list is small (tens of rows) and changes rarely, so it's fetched once
// per app session and matched against in memory — far cheaper than a network round trip per
// parsed ingredient token.
let cache: Promise<CachedAdditive[]> | null = null;

type AdditiveRow = {
  id: string;
  canonical_name: string;
  e_number: string | null;
  severity: Severity;
  summary: string;
  additive_aliases: { alias: string }[];
  additive_sources: { source_name: string; source_url: string; classification_text: string }[];
};

async function fetchVerifiedAdditives(): Promise<CachedAdditive[]> {
  const { data, error } = await supabase
    .from('additives')
    .select(
      'id, canonical_name, e_number, severity, summary, additive_aliases(alias), ' +
        'additive_sources(source_name, source_url, classification_text)'
    )
    .eq('review_status', 'verified')
    .returns<AdditiveRow[]>();

  if (error) {
    throw new Error(`Failed to load additives from Supabase: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    canonicalName: row.canonical_name,
    eNumber: row.e_number,
    severity: row.severity,
    summary: row.summary,
    sources: row.additive_sources.map((source) => ({
      sourceName: source.source_name,
      sourceUrl: source.source_url,
      classificationText: source.classification_text,
    })),
    aliases: row.additive_aliases.map((a) => a.alias.toLowerCase()),
  }));
}

function loadAdditives(): Promise<CachedAdditive[]> {
  cache ??= fetchVerifiedAdditives();
  return cache;
}

function findByENumber(additives: CachedAdditive[], eNumber: string): CachedAdditive | undefined {
  return additives.find((entry) => entry.eNumber === eNumber);
}

function findByName(additives: CachedAdditive[], normalizedName: string): CachedAdditive | undefined {
  return additives.find((entry) =>
    entry.aliases.some((alias) => normalizedName === alias || normalizedName.includes(alias))
  );
}

function toAdditiveEntry({ aliases: _aliases, ...entry }: CachedAdditive): AdditiveEntry {
  return entry;
}

export const supabaseAdditiveDatabase: AdditiveDatabase = {
  async lookup({ normalizedName, eNumber }) {
    const additives = await loadAdditives();
    const match = (eNumber && findByENumber(additives, eNumber)) || findByName(additives, normalizedName);
    return match ? toAdditiveEntry(match) : undefined;
  },
};
