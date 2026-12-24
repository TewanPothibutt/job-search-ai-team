"""Office status board: every AI reports what it is doing here. The office page (../office/index.html) reads ../office/status.json.

CLI (run with python3 -I):
  status.py start                      new daily run: Lead working, everyone else waiting on their predecessor
  status.py work  <agent> "<task>"     agent starts working
  status.py done  <agent> "<result>"   agent finished; result is posted to chat for the next agents, who become Ready
  status.py wait  <agent> <on-agent> "<why>"   agent is blocked waiting for another agent
  status.py error <agent> "<message>"
  status.py chat  <from> <to|all> "<text>"
  status.py count <agent> <n> "<label>"        set a headline number on the agent's room (e.g. 481 "matches")
  status.py report <run_dir>                   load runs/<date>/shortlist.json into the office report
  status.py finish                             close the run and snapshot status into runs/<date>/status.json
Agents: lead scout hunter judge tailor writer checker keeper coach
"""
import os, sys, json, datetime, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
OFFICE = os.path.join(os.path.dirname(HERE), "office")
PATH = os.path.join(OFFICE, "status.json")

AGENTS = [  # id, name, job title, predecessors
    ("lead", "Team Lead", "Runs the 7 AM shift, hands work between rooms, sends the morning summary", []),
    ("scout", "Sponsor Scout", "Keeps the list of companies that sponsor H-1B visas", ["lead"]),
    ("hunter", "Job Hunter", "Pulls fresh jobs from sponsor companies' career boards", ["scout"]),
    ("judge", "Job Judge", "Applies your rules, scores out of 100, picks the shortlist", ["hunter"]),
    ("tailor", "Resume Tailor", "Builds a 1-page resume per top job from your master resume", ["judge"]),
    ("writer", "Cover Letter Writer", "Writes the cover letter and why-me blurb in your voice", ["judge"]),
    ("checker", "Fact Checker", "Blocks anything not backed by your master resume", ["tailor", "writer"]),
    ("keeper", "Tracker Keeper", "Drive folders, Google Docs, Sheet rows, seen-jobs list", ["checker"]),
    ("coach", "Coach", "Fridays: learns from your Applied/Skip choices, proposes rule changes", []),
]
NAME = {a[0]: a[1] for a in AGENTS}

def now():
    return datetime.datetime.now().astimezone().isoformat(timespec="seconds")

def load():
    if os.path.exists(PATH):
        return json.load(open(PATH))
    return fresh()

def save(s):
    os.makedirs(OFFICE, exist_ok=True)
    s["updated"] = now()
    tmp = PATH + ".tmp"
    json.dump(s, open(tmp, "w"), indent=1, ensure_ascii=False)
    os.replace(tmp, PATH)

def fresh():
    return {"date": datetime.date.today().isoformat(), "run_state": "idle", "updated": now(),
            "agents": {a[0]: {"name": a[1], "job": a[2], "after": a[3], "status": "ready", "task": "", "result": "",
                              "waiting_on": [], "count": None, "count_label": "", "since": now()} for a in AGENTS},
            "chat": [], "report": None,
            "sheet_url": "",
            "drive_url": ""}

def setag(s, ag, **kw):
    if ag not in s["agents"]:
        sys.exit(f"unknown agent {ag}; use one of {', '.join(NAME)}")
    s["agents"][ag].update(kw, since=now())

def chat(s, frm, to, text):
    s["chat"].append({"t": now(), "from": frm, "to": to, "text": text})
    s["chat"] = s["chat"][-200:]

def start(s=None):
    s = fresh()
    s["run_state"] = "running"
    for a, _, _, after in AGENTS:
        if a == "lead":
            setag(s, a, status="working", task="Starting today's shift")
        elif a == "coach":
            setag(s, a, status="off", task="Off duty until Friday 5 PM")
        else:
            setag(s, a, status="waiting", waiting_on=after, task="Waiting for " + " + ".join(NAME[p] for p in after))
    chat(s, "lead", "all", f"Good morning team. Starting the {s['date']} run.")
    return s

def done(s, ag, result):
    setag(s, ag, status="done", result=result, task="Finished", waiting_on=[])
    nxt = [a for a, _, _, after in AGENTS if ag in after]
    if result:
        chat(s, ag, ",".join(nxt) if nxt else "all", result)
    for a in nxt:
        st = s["agents"][a]
        if st["status"] == "waiting" and all(s["agents"][p]["status"] == "done" for p in st["after"]):
            setag(s, a, status="ready", waiting_on=[], task="Inputs ready, starting soon")

def report(s, run):
    p = os.path.join(run, "shortlist.json")
    sl = json.load(open(p))
    s["report"] = {"summary": sl.get("summary", ""), "rows": sl.get("rows", []), "run": os.path.basename(os.path.abspath(run))}

def finish(s):
    s["run_state"] = "finished"
    setag(s, "lead", status="done", task="Shift complete")
    run = os.path.join(HERE, "runs", s["date"])
    if os.path.isdir(run):
        shutil.copy(PATH, os.path.join(run, "status.json"))

# helpers other scripts import (never let a status problem break the pipeline)
def safe(fn, *a, **kw):
    try:
        s = load(); fn(s, *a, **kw); save(s)
    except Exception as e:
        print("status update skipped:", e, file=sys.stderr)

def work_(s, ag, task): setag(s, ag, status="working", task=task, waiting_on=[])
def count_(s, ag, n, label): setag(s, ag, count=n, count_label=label, **{k: s["agents"][ag][k] for k in ("status", "task")})

if __name__ == "__main__":
    a = sys.argv[1:]
    if not a: sys.exit(__doc__)
    cmd = a[0]
    if cmd == "start":
        s = start(); save(s); print("run started"); sys.exit()
    s = load()
    if cmd == "work": work_(s, a[1], a[2])
    elif cmd == "done": done(s, a[1], a[2] if len(a) > 2 else "")
    elif cmd == "wait":
        setag(s, a[1], status="waiting", waiting_on=[a[2]], task=a[3] if len(a) > 3 else "Waiting for " + NAME.get(a[2], a[2]))
        chat(s, a[1], a[2], a[3] if len(a) > 3 else "I'm waiting on you.")
    elif cmd == "error":
        setag(s, a[1], status="error", task=a[2]); chat(s, a[1], "lead", "Problem: " + a[2])
    elif cmd == "chat": chat(s, a[1], a[2], a[3])
    elif cmd == "count": count_(s, a[1], int(a[2]), a[3] if len(a) > 3 else "")
    elif cmd == "report": report(s, a[1])
    elif cmd == "finish": finish(s)
    else: sys.exit(__doc__)
    save(s)
    print("ok")
