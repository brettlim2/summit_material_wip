#!/usr/bin/env python3
"""Capture raw analysis JSON for the roster brands, decoupling the build from the
flaky/CORS-blocked analytics API. Saves to scratchpad/raw/<key>.json so we can
transform offline even if the API goes down."""
import json, os, sys, time, urllib.request, urllib.parse, urllib.error

API = "http://localhost:8790"
LIMIT = int(os.environ.get("LIMIT", "500"))
OUTSUB = os.environ.get("OUTSUB", "raw")
FORCE = os.environ.get("FORCE", "") == "1"   # force re-analyze even if cached
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), OUTSUB)
os.makedirs(OUT, exist_ok=True)

TARGETS = {           # display-key -> requester
    "biore":    "Biore",
    "manulife": "manulife",
    "reliance": "26080401_reliance",
    "gcash":    "26062401_gcash",
}

def get(path):
    with urllib.request.urlopen(API + path, timeout=20) as r:
        return json.load(r), r.status

def post(path, body):
    data = json.dumps(body).encode()
    req = urllib.request.Request(API + path, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r), r.status

def brands(req):
    return get("/brands/" + urllib.parse.quote(req, safe=""))

for key, req in TARGETS.items():
    try:
        # 1) already cached? (skip when FORCE, so a higher limit re-analyses)
        if not FORCE:
            try:
                d, st = brands(req)
                json.dump(d, open(os.path.join(OUT, key + ".json"), "w"))
                print(f"{key:9s} CACHED   points={len(d.get('scatter3d',{}).get('points',[]))} bytes={len(json.dumps(d))}", flush=True)
                continue
            except urllib.error.HTTPError as e:
                if e.code != 404:
                    raise
        # 2) analyze -> poll -> fetch
        job, _ = post("/analyze", {"requester": req, "days": 90, "fast": True, "limit": LIMIT})
        jid = job.get("job_id") or job.get("id")
        if not jid:
            print(f"{key:9s} FAIL     no job_id in {job}", flush=True); continue
        status = None
        for _ in range(50):
            time.sleep(3)
            st, _ = get("/jobs/" + urllib.parse.quote(jid, safe=""))
            status = st.get("status")
            if status == "done":
                break
            if status in ("error", "failed"):
                print(f"{key:9s} FAIL     job {status}: {st.get('error')}", flush=True); break
        if status != "done":
            print(f"{key:9s} FAIL     job never finished (last={status})", flush=True); continue
        d, _ = brands(req)
        json.dump(d, open(os.path.join(OUT, key + ".json"), "w"))
        pm = list((d.get("platform_mix") or {}).keys())
        print(f"{key:9s} BAKED    points={len(d.get('scatter3d',{}).get('points',[]))} platforms={pm} bytes={len(json.dumps(d))}", flush=True)
    except Exception as e:
        print(f"{key:9s} ERROR    {type(e).__name__}: {e}", flush=True)

print("done", flush=True)
