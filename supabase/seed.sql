-- MyFood starter additive data (project brief section 8).
--
-- These 8 rows have been through a source-verification pass (see
-- additive_verification_final.md): every source_url below was opened and read, and each
-- summary / classification_text repeats only what that page actually says. That is why
-- these rows are inserted with review_status = 'verified' -- unlike seed-phase8.sql, whose
-- rows are still 'pending_review'.
--
-- Two rules the verification pass applied, worth keeping in mind before editing anything here:
--   * Keep hazard classifications (IARC) separate from exposure/risk findings (JECFA, EFSA,
--     FDA). "Group 2B" is not "unsafe at food-use levels".
--   * Never state a jurisdiction ban without a primary regulatory citation attached as a
--     source. Secondary/trade-press reporting is not enough.
--
-- Run this once in the Supabase SQL editor, after schema.sql.

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Aspartame', 'E951', 'sweetener', 'moderate',
    'IARC classified aspartame as Group 2B (possibly carcinogenic to humans) in 2023, based on limited evidence; JECFA reaffirmed an acceptable daily intake (ADI) of 40 mg/kg body weight per day.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['aspartame']) from new_additive
  returning 1
)
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, 'IARC', 'https://www.iarc.who.int/news-events/aspartame-hazard-and-risk-assessment-results-released/',
  'IARC Group 2B (2023)', date '2026-09-22'
from new_additive;

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Titanium dioxide', 'E171', 'colour', 'high',
    'EFSA''s 2021 safety opinion found a genotoxicity concern could not be ruled out. Commission Regulation (EU) 2022/63 withdrew authorisation of titanium dioxide (E171) as a food additive in the EU, effective 7 August 2022. It remains an authorised food colour in Great Britain, the US, Canada, Australia and Japan.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['titanium dioxide']) from new_additive
  returning 1
)
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, s.source_name, s.source_url, s.classification_text, date '2026-09-22'
from new_additive, (values
  ('EFSA', 'https://www.efsa.europa.eu/en/news/titanium-dioxide-e171-no-longer-considered-safe-when-used-food-additive',
   'EFSA (2021): genotoxicity concern could not be ruled out; E171 can no longer be considered safe as a food additive'),
  ('European Commission / EUR-Lex', 'https://eur-lex.europa.eu/eli/reg/2022/63/oj/eng',
   'Regulation (EU) 2022/63: withdraws E171 authorisation from Annexes II & III of Reg. (EC) No 1333/2008, effective 7 Aug 2022')
) as s(source_name, source_url, classification_text);

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Monosodium glutamate', 'E621', 'flavour enhancer', 'low',
    'EFSA (2017) found no evidence of genotoxicity, carcinogenicity, or adverse reproductive/developmental effects at tested doses for glutamic acid and glutamates (E620–E625), and set a group ADI of 30 mg/kg body weight per day. However, estimated dietary exposure was found to exceed not only the ADI but, for some population groups, doses associated with adverse effects in humans. MSG (E621) remains an authorised food additive in the EU and US.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['monosodium glutamate', 'msg']) from new_additive
  returning 1
)
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, s.source_name, s.source_url, s.classification_text, date '2026-09-22'
from new_additive, (values
  ('EFSA', 'https://www.efsa.europa.eu/en/efsajournal/pub/4910',
   'Group ADI 30 mg/kg bw/day; exposure exceeds ADI and, in some groups, adverse-effect doses (EFSA''s own site may block automated fetches)'),
  ('EFSA (Wiley mirror, use if the EFSA link above is blocked)', 'https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2017.4910',
   'Same 2017 opinion, full text — confirmed identical conclusion')
) as s(source_name, source_url, classification_text);

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Sodium benzoate', 'E211', 'preservative', 'moderate',
    'Benzoate salts can contribute to low-level benzene formation in some beverages containing ascorbic acid (vitamin C) or its isomer erythorbic acid; heat and light can promote formation. FDA reported that most tested beverages had either no detectable benzene or levels below 5 ppb.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['sodium benzoate']) from new_additive
  returning 1
)
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, 'FDA', 'https://www.fda.gov/food/environmental-contaminants-food/questions-and-answers-occurrence-benzene-soft-drinks-and-other-beverages',
  'FDA: benzoate salts + ascorbic/erythorbic acid can form benzene under heat/light; most samples <5 ppb', date '2026-09-22'
from new_additive;

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Potassium bromate', 'E924', 'flour treatment agent', 'high',
    'IARC classified potassium bromate as Group 2B (possibly carcinogenic to humans). It is prohibited in Brazil (Lei nº 10.273/2001) and is absent from Canada''s official list of permitted flour treatment agents (i.e. not a permitted food additive there). It remains permitted in the US: bromated flour is an optional ingredient in the FDA standard of identity for bread (21 CFR 136.110), and a 1999 citizen petition asking FDA to ban it has never received a formal response; California''s ban (AB 418) takes effect in 2027.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['potassium bromate']) from new_additive
  returning 1
)
-- Deliberately NOT claimed here: an EU / UK / China ban. Those are widely reported in trade
-- press but no EUR-Lex regulation, UK statutory instrument or GB 2760 citation was found, so
-- the clause was dropped rather than shipped uncited. Add it back only with a primary source.
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, s.source_name, s.source_url, s.classification_text, date '2026-09-22'
from new_additive, (values
  ('IARC', 'https://www.inchem.org/documents/iarc/vol73/73-17.html',
   'IARC Vol. 73: "possibly carcinogenic to humans (Group 2B)" — printed on the page itself'),
  ('ANVISA (Brazil)', 'https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2024/anvisa-publica-resultados-do-monitoramento-de-aditivos-e-contaminantes-em-alimentos',
   'States potassium bromate ("bromato de potássio") is a prohibited additive in Brazil'),
  ('Health Canada', 'https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/food-additives/lists-permitted/2-bleaching-maturing-dough-conditioning-agents.html',
   'Official List of Permitted Flour Treatment Agents (updated 2024-12-18) — potassium bromate does not appear on it'),
  ('FDA / Cornell LII (US eCFR)', 'https://www.law.cornell.edu/cfr/text/21/136.110',
   '21 CFR 136.110(c)(1): bromated flour is an optional ingredient in the standard of identity for bread, rolls and buns')
) as s(source_name, source_url, classification_text);

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Sodium nitrite', 'E250', 'preservative', 'high',
    'IARC classified ingested nitrate or nitrite, under conditions that result in endogenous nitrosation, as Group 2A (probably carcinogenic to humans). This applies to that specific exposure pathway, not to sodium nitrite (E250) itself in isolation; nitrite in food has only "limited evidence" in humans per the same monograph.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['sodium nitrite']) from new_additive
  returning 1
)
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, 'IARC (NCBI Bookshelf hosting)', 'https://www.ncbi.nlm.nih.gov/books/NBK326535/',
  'IARC Monograph Vol. 94, Ch. 6: "Ingested nitrate or nitrite under conditions that result in endogenous nitrosation is probably carcinogenic to humans (Group 2A)" — verbatim on this page', date '2026-09-22'
from new_additive;

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Butylated hydroxyanisole (BHA)', 'E320', 'preservative', 'moderate',
    'IARC Group 2B — possibly carcinogenic to humans, based on sufficient evidence in experimental animals and no available human carcinogenicity data. The Group 2B designation was formally assigned in IARC Supplement 7 (1987), building on the 1986 Volume 40 evaluation.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['bha', 'butylated hydroxyanisole']) from new_additive
  returning 1
)
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, 'IARC / Inchem', 'https://www.inchem.org/documents/iarc/vol40/butylatedhydroxyanisole.html',
  'IARC Vol. 40 (1986) body text + Group 2B footnote referencing Supplement 7 (1987)', date '2026-09-22'
from new_additive;

with new_additive as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values (
    'Erythrosine (Red 3)', 'E127', 'colour', 'high',
    'FDA revoked authorisation for FD&C Red No. 3 in food and ingested drugs in January 2025 under the Delaney Clause, based on cancer findings in male rats exposed to high levels via a rat-specific hormonal mechanism that FDA states does not occur in humans. FDA states current scientific information does not support claims that Red 3 use puts people at risk. Phase-out deadlines: food by 15 Jan 2027; ingested drugs by 18 Jan 2028. Erythrosine remains an authorised colour (E127, with limits) in other jurisdictions including the EU.',
    'verified'
  )
  returning id
),
ins_alias as (
  insert into additive_aliases (additive_id, alias)
  select id, unnest(array['erythrosine', 'red 3']) from new_additive
  returning 1
)
insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select id, 'FDA', 'https://www.fda.gov/food/hfp-constituent-updates/fda-revoke-authorization-use-red-no-3-food-and-ingested-drugs',
  'FDA: Delaney Clause revocation (Jan 2025); rat-specific mechanism; "not supported by available scientific information"; phase-out dates', date '2026-09-22'
from new_additive;
