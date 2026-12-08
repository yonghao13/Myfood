-- Review helper for the additive list (project brief section 8: a human must check every
-- entry against its source before it counts as a fact). Nothing here runs automatically --
-- copy the query you need into the Supabase SQL editor.

-- 1. What still needs review, with the links to open. Work down this list.
select
  a.canonical_name,
  a.e_number,
  a.severity,
  a.summary,
  s.source_name,
  s.source_url,
  s.classification_text
from additives a
left join additive_sources s on s.additive_id = a.id
where a.review_status = 'pending_review'
order by a.canonical_name, s.source_name;

-- 2. Safety net: anything with no source at all must never be promoted.
--    The brief's rule is "no source means no entry" -- delete these rather than verify them.
select a.canonical_name, a.e_number
from additives a
where not exists (select 1 from additive_sources s where s.additive_id = a.id);

-- 3. Promote ONE additive after you have opened its source_url and confirmed the
--    classification_text and summary are accurate. Run it per additive, not in bulk --
--    bulk-promoting defeats the point of the review.
-- update additives set review_status = 'verified' where e_number = 'E102';

-- 4. For entries without an E number, promote by exact name:
-- update additives set review_status = 'verified' where canonical_name = 'Partially hydrogenated oil';

-- 5. Progress check: how much of the list the app can actually use.
select review_status, count(*) from additives group by review_status;

-- 6. Re-check dates. Sources change (E171 and Red 3 both changed status recently), so
--    revisit anything checked long ago before trusting it.
select a.canonical_name, a.review_status, max(s.date_checked) as last_checked
from additives a
join additive_sources s on s.additive_id = a.id
group by a.canonical_name, a.review_status
order by last_checked;
