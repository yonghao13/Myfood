-- MyFood Phase 8 additive expansion (project brief sections 8 and 10.8).
-- Run once in the Supabase SQL editor, AFTER schema.sql and seed.sql.
--
-- 23 additives, taking the list from 8 to 31. Same rules as seed.sql:
--
--   * Every row is inserted with review_status = 'pending_review'. The app only reads
--     'verified' rows (schema.sql RLS), so running this file changes nothing users see.
--   * Every entry carries at least one source_url. Each URL below was fetched and read while
--     drafting this file, and each classification_text repeats only what that page actually
--     says -- but the brief requires a HUMAN to open each link and confirm it before flipping
--     review_status to 'verified'. Do not skip that step.
--   * Severity follows the brief's section 6 rule, not opinion:
--       high     = IARC Group 1/2A, or banned/withdrawn in a major jurisdiction
--       moderate = IARC Group 2B, or a regulator has flagged a safety concern
--       low      = limited or contested evidence
--
-- Deliberately NOT included, after checking the source: sodium aluminium phosphate (E541).
-- EFSA's 2018 re-evaluation concluded it is "of no safety concern in the current authorised
-- uses and use levels", so flagging it would be unsupported.
--
-- Note on aliases: supabaseAdditiveDatabase.ts matches an alias if the parsed ingredient
-- CONTAINS it, so aliases must be long enough to be unambiguous. Short forms like "ADA" or
-- "BVO" are intentionally omitted -- they would produce false matches.

with new_additives as (
  insert into additives (canonical_name, e_number, category, severity, summary, review_status)
  values
    -- The six "Southampton colours": EU law requires a specific warning on foods containing them.
    ('Tartrazine', 'E102', 'colour', 'moderate',
     'EU law requires foods containing this colour to be labelled "may have an adverse effect on activity and attention in children".', 'pending_review'),
    ('Quinoline yellow', 'E104', 'colour', 'moderate',
     'EU law requires foods containing this colour to be labelled "may have an adverse effect on activity and attention in children".', 'pending_review'),
    ('Sunset yellow FCF', 'E110', 'colour', 'moderate',
     'EU law requires foods containing this colour to be labelled "may have an adverse effect on activity and attention in children".', 'pending_review'),
    ('Carmoisine', 'E122', 'colour', 'moderate',
     'EU law requires foods containing this colour to be labelled "may have an adverse effect on activity and attention in children".', 'pending_review'),
    ('Ponceau 4R', 'E124', 'colour', 'moderate',
     'EU law requires foods containing this colour to be labelled "may have an adverse effect on activity and attention in children".', 'pending_review'),
    ('Allura red AC', 'E129', 'colour', 'moderate',
     'EU law requires foods containing this colour to be labelled "may have an adverse effect on activity and attention in children".', 'pending_review'),

    -- Nitrites and nitrates. E250 is already in seed.sql; these are the other three.
    ('Potassium nitrite', 'E249', 'preservative', 'high',
     'IARC Group 2A — ingested nitrite under conditions that result in endogenous nitrosation is probably carcinogenic to humans. EFSA concluded in 2017 that approved use levels are protective for consumers.', 'pending_review'),
    ('Sodium nitrate', 'E251', 'preservative', 'high',
     'IARC Group 2A — ingested nitrate under conditions that result in endogenous nitrosation is probably carcinogenic to humans. EFSA concluded in 2017 that approved use levels are protective for consumers.', 'pending_review'),
    ('Potassium nitrate', 'E252', 'preservative', 'high',
     'IARC Group 2A — ingested nitrate under conditions that result in endogenous nitrosation is probably carcinogenic to humans. EFSA concluded in 2017 that approved use levels are protective for consumers.', 'pending_review'),

    -- Withdrawn or prohibited in a major jurisdiction.
    ('Cyclamate', 'E952', 'sweetener', 'high',
     'Prohibited as a food substance in the United States (21 CFR 189.135). Still permitted in the EU.', 'pending_review'),
    ('Brominated vegetable oil', null, 'stabiliser', 'high',
     'The FDA revoked the regulation allowing its use in food in July 2024, concluding it is no longer considered safe after NIH studies found the potential for adverse health effects in humans.', 'pending_review'),
    ('Partially hydrogenated oil', null, 'fat', 'high',
     'The FDA determined in 2015 that partially hydrogenated oils — the primary dietary source of artificial trans fat — are not Generally Recognised as Safe (GRAS).', 'pending_review'),

    -- Regulator-flagged concerns.
    ('Sulphur dioxide', 'E220', 'preservative', 'moderate',
     'Treated as an allergen under EU food information rules and must be declared above 10 mg/kg. Can cause reactions in people with asthma.', 'pending_review'),
    ('Sodium metabisulphite', 'E223', 'preservative', 'moderate',
     'Treated as an allergen under EU food information rules and must be declared above 10 mg/kg (as SO2). Can cause reactions in people with asthma.', 'pending_review'),
    ('Sodium aluminium silicate', 'E554', 'anti-caking agent', 'moderate',
     'EFSA calculated in 2020 that aluminium exposure from this additive alone can exceed the tolerable weekly intake of 1 mg/kg body weight for children.', 'pending_review'),

    -- Limited or contested evidence.
    ('Butylated hydroxytoluene (BHT)', 'E321', 'antioxidant', 'low',
     'IARC Group 3 — not classifiable as to its carcinogenicity to humans; limited evidence of carcinogenicity in experimental animals.', 'pending_review'),
    ('Saccharin', 'E954', 'sweetener', 'low',
     'IARC Group 3 — not classifiable as to its carcinogenicity to humans (downgraded in 1999). WHO advises against using non-sugar sweeteners for weight control.', 'pending_review'),
    ('Acesulfame K', 'E950', 'sweetener', 'low',
     'WHO advises against using non-sugar sweeteners for weight control or to reduce the risk of noncommunicable diseases (2023 guideline).', 'pending_review'),
    ('Sucralose', 'E955', 'sweetener', 'low',
     'WHO advises against using non-sugar sweeteners for weight control or to reduce the risk of noncommunicable diseases (2023 guideline).', 'pending_review'),
    ('Carrageenan', 'E407', 'thickener', 'low',
     'EFSA made the group ADI temporary in 2018 pending a better safety database, and advises against use in infant formula fed from birth.', 'pending_review'),
    ('Phosphoric acid', 'E338', 'acidity regulator', 'low',
     'EFSA set a group ADI for phosphates of 40 mg/kg body weight per day in 2019 and noted that dietary exposure may exceed it for infants, toddlers and children.', 'pending_review'),
    ('Azodicarbonamide', 'E927a', 'flour treatment agent', 'low',
     'WHO/IPCS concluded it can induce asthma in a significant proportion of exposed workers. Exposure of the general public could not be evaluated for lack of data.', 'pending_review'),
    ('Cochineal extract / carmine', 'E120', 'colour', 'low',
     'The FDA requires cochineal extract and carmine to be declared by name on food labels (final rule, January 2009).', 'pending_review')
  returning id, canonical_name
),

alias_data (canonical_name, alias) as (
  values
    ('Tartrazine', 'tartrazine'),
    ('Tartrazine', 'fd&c yellow no. 5'),
    ('Tartrazine', 'yellow 5'),
    ('Quinoline yellow', 'quinoline yellow'),
    ('Sunset yellow FCF', 'sunset yellow'),
    ('Sunset yellow FCF', 'fd&c yellow no. 6'),
    ('Sunset yellow FCF', 'yellow 6'),
    ('Carmoisine', 'carmoisine'),
    ('Carmoisine', 'azorubine'),
    ('Ponceau 4R', 'ponceau 4r'),
    ('Allura red AC', 'allura red'),
    ('Allura red AC', 'fd&c red no. 40'),
    ('Allura red AC', 'red 40'),
    ('Potassium nitrite', 'potassium nitrite'),
    ('Sodium nitrate', 'sodium nitrate'),
    ('Potassium nitrate', 'potassium nitrate'),
    ('Cyclamate', 'cyclamate'),
    ('Cyclamate', 'cyclamic acid'),
    ('Brominated vegetable oil', 'brominated vegetable oil'),
    ('Partially hydrogenated oil', 'partially hydrogenated'),
    ('Sulphur dioxide', 'sulphur dioxide'),
    ('Sulphur dioxide', 'sulfur dioxide'),
    ('Sodium metabisulphite', 'sodium metabisulphite'),
    ('Sodium metabisulphite', 'sodium metabisulfite'),
    ('Sodium aluminium silicate', 'sodium aluminium silicate'),
    ('Sodium aluminium silicate', 'sodium aluminosilicate'),
    ('Butylated hydroxytoluene (BHT)', 'butylated hydroxytoluene'),
    ('Butylated hydroxytoluene (BHT)', 'bht'),
    ('Saccharin', 'saccharin'),
    ('Acesulfame K', 'acesulfame'),
    ('Sucralose', 'sucralose'),
    ('Carrageenan', 'carrageenan'),
    ('Phosphoric acid', 'phosphoric acid'),
    ('Azodicarbonamide', 'azodicarbonamide'),
    ('Cochineal extract / carmine', 'cochineal'),
    ('Cochineal extract / carmine', 'carmine'),
    ('Cochineal extract / carmine', 'carminic acid')
),

source_data (canonical_name, source_name, source_url, classification_text) as (
  values
    ('Tartrazine', 'FSAI (EU Regulation 1333/2008)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements',
     'Article 24 warning required since 20 July 2010: "may have an adverse effect on activity and attention in children"'),
    ('Quinoline yellow', 'FSAI (EU Regulation 1333/2008)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements',
     'Article 24 warning required since 20 July 2010: "may have an adverse effect on activity and attention in children"'),
    ('Sunset yellow FCF', 'FSAI (EU Regulation 1333/2008)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements',
     'Article 24 warning required since 20 July 2010: "may have an adverse effect on activity and attention in children"'),
    ('Carmoisine', 'FSAI (EU Regulation 1333/2008)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements',
     'Article 24 warning required since 20 July 2010: "may have an adverse effect on activity and attention in children"'),
    ('Ponceau 4R', 'FSAI (EU Regulation 1333/2008)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements',
     'Article 24 warning required since 20 July 2010: "may have an adverse effect on activity and attention in children"'),
    ('Allura red AC', 'FSAI (EU Regulation 1333/2008)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/labelling-requirements',
     'Article 24 warning required since 20 July 2010: "may have an adverse effect on activity and attention in children"'),

    ('Potassium nitrite', 'IARC (Monographs Volume 94)', 'https://www.ncbi.nlm.nih.gov/books/NBK326535/',
     'IARC Group 2A — ingested nitrate or nitrite under conditions that result in endogenous nitrosation'),
    ('Potassium nitrite', 'EFSA', 'https://www.efsa.europa.eu/en/press/news/170615',
     'EFSA 2017: existing safe levels for nitrites added to food are sufficiently protective for consumers'),
    ('Sodium nitrate', 'IARC (Monographs Volume 94)', 'https://www.ncbi.nlm.nih.gov/books/NBK326535/',
     'IARC Group 2A — ingested nitrate or nitrite under conditions that result in endogenous nitrosation'),
    ('Sodium nitrate', 'EFSA', 'https://www.efsa.europa.eu/en/press/news/170615',
     'EFSA 2017: existing safe levels for nitrates added to food are sufficiently protective for consumers'),
    ('Potassium nitrate', 'IARC (Monographs Volume 94)', 'https://www.ncbi.nlm.nih.gov/books/NBK326535/',
     'IARC Group 2A — ingested nitrate or nitrite under conditions that result in endogenous nitrosation'),
    ('Potassium nitrate', 'EFSA', 'https://www.efsa.europa.eu/en/press/news/170615',
     'EFSA 2017: existing safe levels for nitrates added to food are sufficiently protective for consumers'),

    ('Cyclamate', 'FDA', 'https://www.hfpappexternal.fda.gov/scripts/fdcc/index.cfm?set=FoodSubstances&id=CALCIUMCYCLAMATEPROHIBITED',
     'Listed as a prohibited food substance, 21 CFR 189.135'),
    ('Brominated vegetable oil', 'FDA', 'https://www.fda.gov/food/hfp-constituent-updates/fda-revokes-regulation-allowing-use-brominated-vegetable-oil-bvo-food',
     'Final rule 2 July 2024 revoking the food additive regulation; no longer considered safe'),
    ('Partially hydrogenated oil', 'FDA', 'https://www.fda.gov/food/food-additives-petitions/final-determination-regarding-partially-hydrogenated-oils-removing-trans-fat',
     'FDA final determination (2015): PHOs are not Generally Recognised as Safe'),

    ('Sulphur dioxide', 'FSAI (EU Regulation 1169/2011)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/sulphur-dioxide-and-sulphites',
     'Allergen declaration required above 10 mg/kg or 10 mg/L as SO2; can cause reactions in people sensitive to asthma'),
    ('Sodium metabisulphite', 'FSAI (EU Regulation 1169/2011)', 'https://www.fsai.ie/business-advice/running-a-food-business/food-safety-and-hygiene/additives/sulphur-dioxide-and-sulphites',
     'Allergen declaration required above 10 mg/kg or 10 mg/L as SO2; can cause reactions in people sensitive to asthma'),
    ('Sodium aluminium silicate', 'EFSA', 'https://www.efsa.europa.eu/en/efsajournal/pub/6152',
     'EFSA 2020: exposure up to 2.13 mg/kg bw per week at P95 for children, exceeding the aluminium TWI of 1 mg/kg bw per week'),

    ('Butylated hydroxytoluene (BHT)', 'IARC (Monographs Volume 40)', 'https://www.inchem.org/documents/iarc/vol40/butylatedhydroxytoluene.html',
     'IARC Group 3; limited evidence for carcinogenicity in experimental animals'),
    ('Saccharin', 'IARC (Monographs Volume 73)', 'https://www.inchem.org/documents/iarc/vol73/73-19.html',
     'Saccharin and its salts are not classifiable as to their carcinogenicity to humans (Group 3)'),
    ('Saccharin', 'WHO', 'https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline',
     'WHO 2023 guideline: non-sugar sweeteners not recommended for weight control'),
    ('Acesulfame K', 'WHO', 'https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline',
     'WHO 2023 guideline: non-sugar sweeteners not recommended for weight control'),
    ('Sucralose', 'WHO', 'https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline',
     'WHO 2023 guideline: non-sugar sweeteners not recommended for weight control'),
    ('Carrageenan', 'EFSA', 'https://www.efsa.europa.eu/en/efsajournal/pub/5238',
     'EFSA 2018: group ADI of 75 mg/kg bw per day made temporary; inadvisable in infant formulae fed from birth'),
    ('Phosphoric acid', 'EFSA', 'https://www.efsa.europa.eu/en/press/news/190612',
     'EFSA 2019: group ADI 40 mg/kg bw per day as phosphorus; dietary exposure may exceed it for infants, toddlers and children'),
    ('Azodicarbonamide', 'WHO/IPCS (CICAD 16)', 'https://www.inchem.org/documents/cicads/cicads/cicad16.htm',
     'Can induce asthma in a significant proportion of exposed people (occupational); general-public exposure could not be evaluated'),
    ('Cochineal extract / carmine', 'FDA', 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/small-entity-compliance-guide-declaration-name-label-all-foods-and-cosmetic-products-contain',
     'FDA final rule (5 January 2009): cochineal extract and carmine must be declared by name on food labels')
),

ins_aliases as (
  insert into additive_aliases (additive_id, alias)
  select n.id, a.alias
  from new_additives n
  join alias_data a using (canonical_name)
  returning 1
)

insert into additive_sources (additive_id, source_name, source_url, classification_text, date_checked)
select n.id, s.source_name, s.source_url, s.classification_text, date '2026-09-21'
from new_additives n
join source_data s using (canonical_name);
