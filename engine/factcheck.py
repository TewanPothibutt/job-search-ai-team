"""Fact Checker: every resume bullet must be verbatim from bullets.json; numbers and risky phrases in summary/letter/why are checked against master.txt.
Usage: python3 -I factcheck.py runs/2026-11-09   -> exit code 1 if any problem."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import status as ST

import os, sys, json, re
HERE = os.path.dirname(os.path.abspath(__file__))
JOBS = json.load(open(os.path.join(sys.argv[1], "content.json")))
B = json.load(open(os.path.join(HERE, "bullets.json")))
M = re.sub(r"\s+", " ", open(os.path.join(HERE, "master.txt")).read()).lower().replace(",", "")
OK_PROJ = {tuple(p) for p in B["projects"]}
RISK = {"every week": "master only says 'practical SQL, Python'", "led the business value": "master says 'Contributed'",
        "global top": "master only says 'Oracle Club recognition in FY23'", "top 10": "not in master", "top-10": "not in master",
        "snowflake experience": "no Snowflake in master", "dbt experience": "no dbt in master", "mongodb experience": "no MongoDB in master",
        "years of pre-sales": "check against master", "phd": "not in master", "kubernetes": "not in master", "spark": "not in master"}
problems = 0
def bad(j, msg):
    global problems; problems += 1; print(f"[{j['id']}] {msg}")
ST.safe(ST.work_, 'checker', f'Checking {len(JOBS)} resumes + letters against master resume')
for j in JOBS:
    for b in j["oracle"]:
        if b not in B["oracle"]: bad(j, f"Oracle bullet not from master: {b[:70]}")
    for b in j["mits"]:
        if b not in B["mits"]: bad(j, f"MITS bullet not from master: {b[:70]}")
    for p in j["projects"]:
        if tuple(p) not in OK_PROJ: bad(j, f"Project not from master: {p[0]}")
    for k in j["skills"]:
        if k not in B["skills"]: bad(j, f"Unknown skills group: {k}")
    txt = " ".join([j["summary"], j["why"], j["headline"]] + j["letter"])
    for n in set(re.findall(r"\$?\d[\d,\.]*[kKM%]?", txt)):
        k = n.lower().replace(",", "").rstrip(".")
        if k.strip("$") and k not in M and k.strip("$k") not in M and k not in ("fy23", "fy24", "fy25"):
            bad(j, f"Number not in master: {n}")
    for p, why in RISK.items():
        if p in txt.lower(): bad(j, f"Phrase '{p}': {why}")
if problems:
    ST.safe(ST.setag, 'checker', status='waiting', waiting_on=['writer', 'tailor'], task=f'Sent back {problems} problem(s), waiting for fixes')
    ST.safe(ST.chat, 'checker', 'writer,tailor', f'Found {problems} claim(s) not backed by the master resume. Please fix and resubmit.')
    ST.safe(ST.count_, 'checker', problems, 'problems found')
else:
    ST.safe(ST.count_, 'checker', len(JOBS), 'docs passed')
    ST.safe(ST.done, 'checker', f'PASS: all {len(JOBS)} resumes and letters match the master resume. Keeper, they are yours.')
print("FACT CHECK:", "PASS" if not problems else f"{problems} problem(s)")
sys.exit(1 if problems else 0)
