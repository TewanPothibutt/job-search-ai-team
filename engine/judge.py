"""Job Judge: apply the filter rules in rules.md + heuristic pre-score. Output candidates for human-style review."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import status as ST

import json, re, sys
jobs = json.load(open(sys.argv[1]))
import datetime, os
SEEN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "seen.json")))
TODAY = datetime.date.today()
def recent(company):
    n = 0
    for k, ds in SEEN["company_week"].items():
        if k.lower().replace(" ", "") .startswith(company.lower()[:5]):
            n += sum((TODAY - datetime.date.fromisoformat(d)).days < 7 for d in ds)
    return n

def has(p, s): return re.search(p, s or "", re.I) is not None

def where(j):
    l = j["loc"]
    if has(r"new york|nyc|brooklyn", l): return "NYC"
    generic = r"united states|^us\b|us remote|remote \(us\)|us, remote|north america|amer|northeast|^remote( remote)?$|east"
    if has(generic, l) and not has(r"emea|europe|uk|canada|latam|middle east|global", l): return "US-Remote"
    return None

ST.safe(ST.work_, 'judge', f'Applying your rules to {len(jobs)} jobs')
out, drop = [], {}
def d(reason):
    drop[reason] = drop.get(reason, 0) + 1

for j in jobs:
    t, x = j["title"], j["text"]
    if j["url"] in SEEN["urls"]: d("already shown before"); continue
    w = where(j)
    if not w: d("not NYC / US-remote"); continue
    if has(r"manager|lead\b|leader|enablement|program manager|accounting|new grad|intern|year at|engagement", t): d("manager/new-grad/non-IC"); continue
    if has(r"public sector|federal|government|national security|\bfed\b|defense|dhs|sled|dow\b", t) or \
       has(r"(active|current|ts/sci|secret) (security )?clearance|must be a u\.?s\.? citizen|us citizenship (is )?required", x):
        d("clearance / US-citizen only"); continue
    if j["spon"] == "NO": d("says no sponsorship"); continue
    smax = j["sal_max"]; est = False
    if smax is None:
        est = True; smax = None
    elif smax < 140000: d("salary under $140K"); continue
    # --- role fit (0-40)
    if has(r"pre-?sales|presales|sales engineer|solutions? engineer|solutions? consultant|value engineer|customer engineer", t): rf = 40
    elif has(r"solutions? architect|field engineer|solutions? specialist", t): rf = 35
    elif has(r"forward deployed (ai )?(architect|engineer)", t) and not has(r"software|infrastructure|reliability|systems|ml\b|finance", t): rf = 26
    elif has(r"data analyst", t): rf = 28
    elif has(r"technical account", t): rf = 25
    elif has(r"analytics engineer", t): rf = 18
    elif has(r"forward deployed|ai engineer|applied ai", t): rf = 16
    else: rf = 10   # data scientist / ML engineer: needs deep ML/stats
    # --- location (0-15)
    lf = 15 if w == "NYC" else 11
    # --- salary (0-15)
    sf = 8 if est else (15 if smax >= 200000 else 12 if smax >= 170000 else 9)
    # --- skills/domain match (0-20)
    kw = ["analytics","business intelligence","\\bbi\\b","database","\\bsql\\b","data platform","cloud","\\boci\\b|oracle",
          "demo","proof of concept|\\bpoc\\b","discovery","workshop","stakeholder","python","\\bai\\b|generative|llm","customer-facing"]
    km = sum(has(k, x) for k in kw)
    hard = sum(has(k, x) for k in ["phd","kubernetes","spark","scala","pytorch","tensorflow","distributed systems","production code","c\\+\\+","golang|\\bgo\\b"])
    kf = max(0, min(20, km * 1.6) - hard * 1.5)
    # --- seniority (0-10): 14 yrs customer-facing tech; light hands-on coding
    sen = 10 if has(r"senior|sr\.", t) and rf >= 35 else 8
    score = round(rf + lf + sf + kf + sen)
    out.append(dict(j, where=w, est=est, score=score, rf=rf, km=km, hard=hard, company_recent=recent(j["company"])))

out.sort(key=lambda r: -r["score"])
ST.safe(ST.count_, 'judge', len(out), 'passed rules')
ST.safe(ST.work_, 'judge', f'{len(out)} passed the rules. Reading the top posts by hand to pick the shortlist')
ST.safe(ST.chat, 'judge', 'lead', f'{len(out)} passed hard filters. Dropped: ' + ', '.join(f'{v} {k}' for k, v in drop.items()))
json.dump(out, open(sys.argv[2], "w"), indent=1)
print("kept", len(out), "| dropped:", drop)
for r in out[:70]:
    s = "est" if r["est"] else f"{r['sal_min']//1000}-{r['sal_max']//1000}K"
    print(f"{r['score']:3} wk{r['company_recent']} {r['company']:12} | {r['title'][:58]:58} | {r['where']:9} | {s:9} | km{r['km']} hard{r['hard']}")
