#!/usr/bin/env python3
"""Step 1 of founder-email finding. Free, standard library only.
For each startup domain: does it accept mail (MX record)? Which candidate address patterns would we try?
It does not guess-send, scrape, or contact anyone. Usage: python3 mx_check.py [out.csv]"""
import json, re, sys, urllib.request, urllib.parse, csv
import os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "data.js")).read()
# data.js is JS, not JSON: pull (id, domain, founder names) with regexes
cos = re.findall(r'id:"([^"]+)",name:"([^"]+)".*?domain:"([^"]+)"', src)
founders = {}
for blk in re.split(r'\n \{id:', src)[1:]:
    cid = re.match(r'"([^"]+)"', blk).group(1)
    founders[cid] = re.findall(r'\{n:"([^"]+)"', blk)
def mx(domain):
    u = "https://dns.google/resolve?" + urllib.parse.urlencode({"name": domain, "type": "MX"})
    try:
        r = json.load(urllib.request.urlopen(u, timeout=10))
        return [a["data"].split()[-1].rstrip(".") for a in r.get("Answer", []) if a.get("type") == 15]
    except Exception as e:
        return ["error:" + str(e)[:40]]
def patterns(name, domain):
    p = name.lower().split(); f, l = p[0], p[-1]
    return [f"{f}@{domain}", f"{f}.{l}@{domain}", f"{f[0]}{l}@{domain}", f"{f}{l}@{domain}"]
rows = []
for cid, name, domain in cos:
    m = mx(domain)
    host = " ".join(m).lower()
    provider = ("Google Workspace" if "google" in host.lower() else "Microsoft 365" if "outlook" in host.lower() else "other" if host else "none")
    for fn in founders.get(cid, []):
        rows.append([name, domain, "yes" if m and not m[0].startswith("error") else "no", provider, fn, " | ".join(patterns(fn, domain))])
w = csv.writer(open(sys.argv[1], "w", newline="") if len(sys.argv) > 1 else sys.stdout)
w.writerow(["company", "domain", "accepts_mail", "mail_provider", "founder", "candidate_patterns_UNVERIFIED"])
w.writerows(rows)
