# Job Judge rules

The Friday tuning run may PROPOSE changes to this file in `tuning_proposals/`. Only you approve edits.

## Who you are (fill in from your master resume)
- [Years] customer-facing tech: [roles, products, quota/results]
- Hands-on: [practical skills]. No [skills you do not have - be honest here, the Judge lowers scores for them].
- [Degree, university, graduation date]. Available [date].

## Hard filters (drop)
- Not [your target locations, e.g. NYC on-site/hybrid] and not US-remote.
- [Seniority / role types to drop, e.g. Manager / Director / VP / Head / Staff / Principal / Lead / new-grad / intern].
- Security clearance or US-citizen-only, public sector / federal / government roles.
- Says it will not sponsor visas.
- Salary: drop if the top of the posted range is under $[your floor]. If no salary is posted, estimate from role/level/company and keep only if the estimate is >= $[your floor]; mark "est.".
- Already shown before (seen.json) - judge.py does this.
- More than 2 roles from the same company in the last 7 days (judge.py prints `wkN` = how many already shown this week).

## Target roles (best first)
[Your target roles, best first, e.g. Pre-Sales / Sales Engineer / Solutions Engineer / Solutions Consultant / Value Engineer > Solutions Architect (pre-sales) / Field Engineer > Data Analyst > Technical Account Manager > Forward Deployed (non-software) > Analytics Engineer > Data Scientist / ML Engineer.]

## Score out of 100 (judge.py gives a heuristic; then READ the top ~25 posts and adjust by hand)
- Role fit 40, Location 15 ([top location] 15, US remote 11), Salary 15, Skills/domain match 20, Seniority 10.
- Lower the score when the post demands: live coding / distributed systems depth, a specific vertical you lack, much more titled pre-sales experience than you have, or a core product skill you lack.
- Raise it for [products / work you are strong in, e.g. BI/analytics/database/data-platform products, posts that value business-value/ROI, discovery, demos, POCs, AI-assisted prototyping].

## Verdicts
- 70+ = Apply. Top 6 Apply jobs per weekday get resume + cover letter + why-me. 60-69 = Maybe (no docs). Under 60 = not shortlisted.
- Shortlist up to 20 per day. If fewer than 20 pass, shortlist fewer - never pad.

## Sponsorship column
- "Says it sponsors" -> "Sponsors (posted)" and +3 points.
- Silent + large company known to file H-1Bs -> "Known H-1B filer - confirm". Silent startup -> "Startup - confirm early".

## Writing rules
- Resume bullets/projects: ONLY verbatim entries from bullets.json. Reorder and choose; never invent. 1 page.
- Summary/headline/letter/why-me: rewrite freely, but every fact and number must appear in master.txt. Say "contributed" where the master says contributed. Do not claim weekly coding.
- Cover letter voice: open with a short personal hook or insight (never "I am writing to apply"), warm/confident/direct, 3-4 short paragraphs of 3-4 sentences, ~220-250 words, every claim backed by a resume number, name 1-2 specific things about the company from the post, close with availability.
- Why-me: 3 sentences.
