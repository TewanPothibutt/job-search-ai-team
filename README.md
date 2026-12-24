# Job Search AI Team

An 8-agent AI team that runs my job search every weekday morning: it finds jobs, scores them, writes tailored 1-page resumes and cover letters, fact-checks every claim against my master resume, and tracks everything in a sheet — with a live "village office" web page showing who is working.

Built November 2026, in New York. The agents were originally run as scheduled Claude sessions; the Python tools in `engine/` are the part that does the real work, and they run standalone.

## The team

| Agent | Job |
|---|---|
| **Team Lead** | Runs the 7am shift, hands work between rooms, sends the morning summary |
| **Sponsor Scout** | Keeps the list of companies that sponsor visas |
| **Job Hunter** | Pulls fresh jobs from sponsor companies' career boards (Greenhouse, Ashby, Lever) |
| **Job Judge** | Applies the rules in `engine/rules.md`, scores each job out of 100, picks the shortlist |
| **Resume Tailor** | Builds a 1-page resume per top job, using only verbatim bullets from your master resume |
| **Cover Letter Writer** | Writes the cover letter and why-me blurb in your voice |
| **Fact Checker** | Blocks anything not backed by your master resume — bullets must be verbatim, numbers must appear in `master.txt` |
| **Tracker Keeper** | Saves the shortlist to Google Sheets / Drive and updates the seen-jobs list |
| **Coach** | Fridays: reads your Applied / Skip choices and proposes rule changes (you approve them) |

## How it works

```
Hunter (scan ~100 career boards)
  -> Judge (hard filters + 0-100 score: role 40, location 15, salary 15, skills 20, seniority 10)
  -> Tailor + Writer (top 6 Apply jobs a day get resume + cover letter)
  -> Fact Checker (verbatim bullets, numbers checked against master.txt)
  -> Tracker Keeper (Sheet rows, Drive folders, seen.json)
```

Verdicts: **70+ = Apply**, 60–69 = Maybe (no docs), under 60 = not shortlisted. Shortlist up to 20 a day, never padded.

## The village office

`office/` is a small web page that shows the team at work — click a house to see an agent, click a character to say hi, Replay re-plays the last run.

Double-click `Open Office.command` (macOS) to serve it at http://127.0.0.1:8765, `Stop Office.command` to close it.

## Set it up for yourself

This repo is the system, not my data. Your resume, applications, and secrets are **not** included — you fill them in:

1. `engine/rules.md` — fill in who you are, your target roles, locations, and salary floor.
2. Copy `engine/config.json.example` to `engine/config.json` and fill in your Apps Script webhook URL and token.
3. Copy `engine/bullets.json.example` to `engine/bullets.json` — verbatim resume bullets, grouped by skill / job.
4. Copy `engine/master.txt.example` to `engine/master.txt` — plain text of your master resume. Fact Checker uses this as the source of truth.
5. Paste `engine/apps_script.gs` into your tracker Sheet (Extensions → Apps Script → Deploy → Web app, Execute as Me, access Anyone), pick a long random token, and use the same token in `config.json` and in the script.
6. Run it:
   ```
   python3 engine/hunter.py runs/today/hits.json
   python3 engine/judge.py runs/today/hits.json runs/today/scored.json
   # then tailor / write (Claude sessions in the original setup),
   # then:
   python3 engine/factcheck.py runs/today
   python3 engine/build.py runs/today
   python3 engine/record.py runs/today
   ```

`config.json`, `master.txt`, `bullets.json`, `seen.json`, `runs/`, and `Applications/` are all in `.gitignore` — they stay on your machine.

## What is not in this repo, on purpose

- `Applications/` — my tailored resumes and cover letters for real jobs
- `master.txt` / `bullets.json` — my resume text
- `config.json` — my Sheet webhook token and IDs
- `seen.json`, `runs/`, `office/status.json` — my job-search history

## Stack

Python (stdlib + `pypdf`), Google Apps Script, plain HTML/JS for the office. No framework, no database — the Sheet is the tracker.
