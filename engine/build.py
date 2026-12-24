'''
Build 1-page resume PDF + cover letter PDF. Fill in CONTACT / EDU / CERT /
EARLIER and the job-history lines below with your own details first.
Your master resume text lives in master.txt (not included in this repo) and
the verbatim bullets in bullets.json (not included) - see the .example files.
'''
"""Build 1-page resume PDF + cover letter PDF + Google-Doc HTML for each job in runs/<date>/content.json.
Usage: python3 -I build.py runs/2026-11-09
content.json = list of jobs: {id, company, role, folder, headline, summary, skills[], oracle[], mits[], ck(bool), projects[[title,desc]], letter[], why}
Bullets in oracle/mits/projects must come from bullets.json (copied verbatim from the master resume)."""
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__))); import status as ST

import os, sys, json, subprocess, html
import pypdf

HERE = os.path.dirname(os.path.abspath(__file__))
RUN = os.path.abspath(sys.argv[1])
JOBS = json.load(open(os.path.join(RUN, "content.json")))
B = json.load(open(os.path.join(HERE, "bullets.json")))
APPS = os.path.join(os.path.dirname(HERE), "Applications")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
E = html.escape
CONTACT = "New York, NY | you@example.com | yoursite.com | Available [date]"  # <-- fill in your own contact line
LABEL = {"presales": "Presales & Delivery", "commercial": "Customer & Commercial", "technical": "Technical", "tech_exp": "Technology Experience"}
CSS = """@page{size:Letter;margin:0.45in 0.55in}body{font-family:Calibri,Arial,sans-serif;font-size:%spt;line-height:1.25;color:#111;margin:0}
h1{font-size:19pt;margin:0;letter-spacing:1px}.hl{font-size:10.5pt;font-weight:bold;color:#1f4e79;margin:1px 0}.ct{font-size:9pt;margin-bottom:4px}
h2{font-size:10pt;color:#1f4e79;border-bottom:1px solid #1f4e79;margin:7px 0 3px;text-transform:uppercase;letter-spacing:.5px}
ul{margin:1px 0 2px 16px;padding:0}li{margin:0 0 1px}.job{font-weight:bold;margin-top:3px}.job span{font-weight:normal;float:right}
p{margin:0 0 2px}.letter p{margin:0 0 10px}"""
EARLIER = ("[Earlier roles, one line, e.g. Role, Company (years) | Role, Company (years)]")
EDU = ("<b>[University]</b> — [Degree], [City] | [Year]<br>"
       "<b>[University]</b> — [Degree], [City] | [Year]")
CERT = ("[Certifications, e.g. Google AI Professional Certificate (Oct 2026)]")

def body(j, pdf_mode):
    job = (lambda t, s: f"<div class=job>{t}<span>{s}</span></div>") if pdf_mode else (lambda t, s: f"<p><b>{t} | {s}</b></p>")
    o = [f"<h1>[YOUR NAME]</h1><div class=hl><b>{E(j['headline'])}</b></div><div class=ct>{CONTACT}</div>",
         f"<h2>Professional Summary</h2><p>{E(j['summary'])}</p><h2>Core Skills</h2>"]
    o += [f"<p><b>{LABEL[k]}:</b> {E(B['skills'][k])}</p>" for k in j["skills"]]
    o.append("<h2>Professional Experience</h2>" + job("[Company] | [Role]", "[Location] | [Years]")
             + "<ul>" + "".join(f"<li>{E(b)}</li>" for b in j["oracle"]) + "</ul>")
    if j.get("ck"):
        o.append(job("[Company] | [Role]", "[Location] | [Years]") + f"<ul><li>{E(B['cloud_kinetics'][0])}</li></ul>")
    o.append(job("[Company] | [Role]", "[Location] | [Years]")
             + "<ul>" + "".join(f"<li>{E(b)}</li>" for b in j["mits"]) + "</ul>")
    o.append(f"<p><b>Earlier:</b> {EARLIER}</p><h2>Selected Projects</h2>" + "".join(f"<p><b>{E(t)}</b> — {E(d)}</p>" for t, d in j["projects"]))
    o.append(f"<h2>Education & Certifications</h2><p>{EDU}</p><p>{CERT}</p>")
    return "".join(o)

def letter(j):
    return (f"<p>{E(j.get('date',''))}</p><p><b>Re: {E(j['role'])}</b></p><p>Dear {E(j['company'])} Hiring Team,</p>"
            + "".join(f"<p>{E(p)}</p>" for p in j["letter"]) + "<p>Sincerely,<br>[Your Name]</p>")

def pdf(src, dst):
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--print-to-pdf={dst}", "file://" + src],
                   capture_output=True, timeout=90)
    return len(pypdf.PdfReader(dst).pages)

ST.safe(ST.work_, 'keeper', f'Making {len(JOBS)} resume + cover letter PDFs')
report = []
for j in JOBS:
    j.setdefault("date", os.path.basename(RUN))
    d = os.path.join(APPS, j["folder"]); os.makedirs(d, exist_ok=True)
    for fs in (10, 9.6, 9.3, 9):
        h = os.path.join(d, "resume.html")
        open(h, "w").write(f"<html><head><meta charset=utf-8><style>{CSS % fs}</style></head><body>{body(j, True)}</body></html>")
        pages = pdf(h, os.path.join(d, "Resume.pdf"))
        if pages == 1: break
    lh = os.path.join(d, "cover_letter.html")
    open(lh, "w").write(f"<html><head><meta charset=utf-8><style>{CSS % 11}</style></head><body class=letter>"
                        f"<h1>[YOUR NAME]</h1><div class=ct>{CONTACT}</div><br>{letter(j)}</body></html>")
    lp = pdf(lh, os.path.join(d, "Cover_Letter.pdf"))
    # single HTML for the Google Doc upload (resume + letter + why-me)
    open(os.path.join(d, "google_doc.html"), "w").write(
        body(j, False).replace("<h2>", "<h3>").replace("</h2>", "</h3>")
        + "<hr><h2>COVER LETTER</h2>" + letter(j) + f"<hr><h2>WHY ME (paste into application boxes)</h2><p>{E(j['why'])}</p>")
    report.append(f"{j['id']:12} resume_pages={pages} font={fs} letter_pages={lp} words={len(' '.join(j['letter']).split())} -> {d}")
print("\n".join(report))
bad = [r for r in report if "resume_pages=1 " not in r or "letter_pages=1 " not in r]
if bad: print("WARNING: not 1 page:", *bad, sep="\n")
