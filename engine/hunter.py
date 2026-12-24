"""Job Hunter: pull jobs from public career-board APIs of known visa-sponsoring companies."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import status as ST

import json, re, sys, html, concurrent.futures as cf, urllib.request

GH = ["datadog","mongodb","databricks","stripe","cloudflare","elastic","gitlab","twilio","okta",
      "airtable","figma","asana","braze","amplitude","mixpanel","fivetran","dbtlabsinc","hex",
      "sigmacomputing","thoughtspot","dataiku","collibra","alation","starburst","clickhouse",
      "pinecone","scaleai","anthropic","glean","harvey","plaid","squarespace","etsy","betterment",
      "oscar","flatironhealth","yext","justworks","celonis","uipath","newrelic","pagerduty",
      "samsara","confluent","redis","cockroachlabs","grafanalabs","dynatrace","sprinklr","attentive",
      "monday","doubleverify","integralads","taboola","algolia","contentsquare","mparticle","lattice"]
ASHBY = ["openai","cohere","ramp","notion","linear","vercel","supabase","writer","runwayml",
         "snowflake","perplexity","replit","elevenlabs","clay","hightouch","census","modal","sierra",
         "mistral","together-ai","llamaindex","weaviate","baseten","decagon","harvey","abridge"]
LEVER = ["palantir","spotify","plaid","nielseniq","mistral","dnb"]

ROLE = re.compile(r"solutions? (engineer|architect|consultant)|sales engineer|pre-?sales|presales|"
                  r"customer engineer|field engineer|value engineer|data analyst|analytics engineer|"
                  r"data scientist|ai engineer|machine learning engineer|ml engineer|"
                  r"forward deployed|deployed engineer|technical account|solutions? specialist", re.I)
EXCL = re.compile(r"\b(principal|director|vp|vice president|head of|staff|intern|chief)\b", re.I)
LOC = re.compile(r"new york|nyc|brooklyn|remote|united states|\bus\b|usa|americas|north america", re.I)
NONUS = re.compile(r"london|emea|apac|india|canada|toronto|singapore|sydney|tokyo|paris|berlin|"
                   r"dublin|amsterdam|brazil|mexico|latam|germany|uk\b|japan|korea|israel|poland", re.I)

def get(url):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "job-hunter-test/1.0"})
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.loads(r.read())
    except Exception:
        return None

def clean(s):
    s = html.unescape(s or "")
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def gh(tok):
    d = get(f"https://boards-api.greenhouse.io/v1/boards/{tok}/jobs?content=true")
    out = []
    for j in (d or {}).get("jobs", []):
        out.append(dict(company=tok, src="Greenhouse", title=j["title"], loc=(j.get("location") or {}).get("name",""),
                        url=j.get("absolute_url"), text=clean(j.get("content")), updated=j.get("updated_at","")[:10]))
    return tok, d is not None, out

def ashby(tok):
    d = get(f"https://api.ashbyhq.com/posting-api/job-board/{tok}?includeCompensation=true")
    out = []
    for j in (d or {}).get("jobs", []):
        comp = (j.get("compensation") or {}).get("compensationTierSummary") or ""
        loc = j.get("location","") + (" Remote" if j.get("isRemote") else "")
        out.append(dict(company=tok, src="Ashby", title=j["title"], loc=loc, url=j.get("jobUrl"),
                        text=comp + " " + clean(j.get("descriptionHtml") or j.get("descriptionPlain")),
                        updated=(j.get("publishedAt") or "")[:10]))
    return tok, d is not None, out

def lever(tok):
    d = get(f"https://api.lever.co/v0/postings/{tok}?mode=json")
    out = []
    for j in (d or []) if isinstance(d, list) else []:
        sr = j.get("salaryRange") or {}
        comp = f"${sr.get('min')}-${sr.get('max')}" if sr.get("min") else ""
        out.append(dict(company=tok, src="Lever", title=j["text"], loc=(j.get("categories") or {}).get("location",""),
                        url=j.get("hostedUrl"), text=comp + " " + clean(j.get("descriptionPlain","") + " " +
                        " ".join(clean(l.get("content","")) for l in j.get("lists",[])) + " " + j.get("additionalPlain","")),
                        updated=""))
    return tok, isinstance(d, list), out

ST.safe(ST.work_, 'scout', 'Loading sponsor company list')
ST.safe(ST.count_, 'scout', len(set(GH + ASHBY + LEVER)), 'sponsor companies')
ST.safe(ST.done, 'scout', f'{len(set(GH + ASHBY + LEVER))} known H-1B sponsor companies on the list today.')
ST.safe(ST.work_, 'hunter', f'Scanning {len(GH)+len(ASHBY)+len(LEVER)} career boards')
tasks = [(gh,t) for t in GH] + [(ashby,t) for t in ASHBY] + [(lever,t) for t in LEVER]
alljobs, okboards = [], []
with cf.ThreadPoolExecutor(16) as ex:
    for tok, ok, jobs in ex.map(lambda a: a[0](a[1]), tasks):
        if ok and jobs: okboards.append(tok)
        alljobs += jobs

SAL = re.compile(r"\$\s?(\d{2,3})(?:,(\d{3})|\s?[kK])")
NOSPON = re.compile(r"(not|unable to|cannot|can't|won't|will not|does not|do not)\s+(\w+\s+){0,4}(sponsor|sponsorship)|"
                    r"without (the need for )?(current or future )?(visa )?sponsorship|no (visa )?sponsorship", re.I)
YESSPON = re.compile(r"(will|can|able to|may|do|does)\s+(\w+\s+){0,3}sponsor|visa sponsorship (is )?available|sponsorship available", re.I)

hits, seen = [], set()
for j in alljobs:
    if not ROLE.search(j["title"]) or EXCL.search(j["title"]): continue
    if not LOC.search(j["loc"]) or (NONUS.search(j["loc"]) and not re.search(r"new york|nyc", j["loc"], re.I)): continue
    key = (j["company"], j["title"].lower(), j["loc"].lower())
    if key in seen: continue
    seen.add(key)
    sal = []
    for m in SAL.finditer(j["text"]):
        v = int(m.group(1)) * 1000 if (m.group(2) is None) else int(m.group(1) + m.group(2))
        if 40000 <= v <= 900000: sal.append(v)
    j["sal_min"], j["sal_max"] = (min(sal), max(sal)) if sal else (None, None)
    j["spon"] = "NO" if NOSPON.search(j["text"]) else ("YES" if YESSPON.search(j["text"]) else "silent")
    j["nyc"] = bool(re.search(r"new york|nyc|brooklyn", j["loc"], re.I))
    hits.append(j)

json.dump(hits, open(sys.argv[1], "w"), indent=1)
ST.safe(ST.count_, 'hunter', len(hits), 'matching jobs')
ST.safe(ST.done, 'hunter', f'Scanned {len(alljobs):,} jobs on {len(okboards)} boards. {len(hits)} match your roles in the US. Over to you, Judge.')
print("boards with jobs:", len(okboards), "of", len(tasks))
print("total jobs scanned:", len(alljobs), "| role+US matches:", len(hits))
for j in hits:
    print(f"{j['company']:16} | {j['title'][:60]:60} | {j['loc'][:28]:28} | {j['sal_min']}-{j['sal_max']} | {j['spon']}")
