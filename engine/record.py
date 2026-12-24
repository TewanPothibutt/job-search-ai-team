"""Tracker Keeper: append today's shortlist to the Google Sheet (via the Apps Script web app) and update seen.json.
Usage: python3 -I record.py runs/2026-11-09        (reads runs/<date>/shortlist.json)
       python3 -I record.py --read                 (prints the Sheet as JSON, for the Friday tuning run)
shortlist.json = {"summary": "...", "rows": [{date, rank, company, role, score, verdict, location, salary, sponsorship,
                  why, gap, url, folder_url, doc_url, source}, ...]}"""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import status as ST

import os, sys, json, urllib.request, urllib.parse
HERE = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(os.path.join(HERE, "config.json")))
COLS = ["date", "rank", "company", "role", "score", "verdict", "location", "salary", "sponsorship", "why", "gap",
        "url", "folder_url", "doc_url", "status", "date_applied", "follow_up", "skip_reason", "source"]

if "PASTE" in CFG["webhook_url"]:
    sys.exit("config.json webhook_url is not set yet - Apps Script hook not deployed")

if sys.argv[1] == "--read":
    q = urllib.parse.urlencode({"token": CFG["token"]})
    print(urllib.request.urlopen(CFG["webhook_url"] + "?" + q, timeout=60).read().decode())
    sys.exit()

run = sys.argv[1]
ST.safe(ST.work_, 'keeper', 'Adding today\'s shortlist to the Google Sheet')
s = json.load(open(os.path.join(run, "shortlist.json")))
rows = []
for r in s["rows"]:
    r.setdefault("status", "New")
    rows.append([str(r.get(c, "")) for c in COLS])
req = urllib.request.Request(CFG["webhook_url"], data=json.dumps({"token": CFG["token"], "summary": s["summary"], "rows": rows}).encode(),
                             headers={"Content-Type": "application/json"})
resp = json.loads(urllib.request.urlopen(req, timeout=60).read().decode())
print("Sheet:", resp)
if not resp.get("ok"):
    sys.exit(1)

seen_p = os.path.join(HERE, "seen.json")
seen = json.load(open(seen_p))
for r in s["rows"]:
    if r["url"] not in seen["urls"]:
        seen["urls"].append(r["url"])
    seen["company_week"].setdefault(r["company"], []).append(r["date"])
json.dump(seen, open(seen_p, "w"), indent=1)
ST.safe(ST.count_, 'keeper', len(rows), 'rows added')
ST.safe(ST.report, run)
ST.safe(ST.done, 'keeper', f'Tracker updated: {len(rows)} rows added to the Sheet. Drive folders and Docs are ready.')
print("seen.json updated:", len(seen["urls"]), "jobs")
