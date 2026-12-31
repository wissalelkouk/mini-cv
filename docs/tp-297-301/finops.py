import json, subprocess, urllib.parse, urllib.request

def q(expr):
    url = "http://localhost:9090/api/v1/query?" + urllib.parse.urlencode({"query": expr})
    res = json.load(urllib.request.urlopen(url, timeout=120))["data"]["result"]
    return {(r["metric"].get("namespace"), r["metric"].get("pod"), r["metric"].get("container")): float(r["value"][1]) for r in res}

def cpu_m(v):
    return float(v[:-1]) if v.endswith("m") else float(v) * 1000

def mem_mi(v):
    for s, f in (("Ki", 1/1024), ("Mi", 1), ("Gi", 1024), ("M", 0.954), ("G", 953.7)):
        if v.endswith(s):
            return float(v[:-len(s)]) * f
    return float(v) / 1048576

def verdict(req, used):
    if not req: return "sans request"
    if used > req: return "sous-dimensionné"
    return "surdimensionné" if used < req / 2 else "correct"

sel = '{container!="",container!="POD"}'
cpu = q(f"quantile_over_time(0.95, sum by (namespace,pod,container) (rate(container_cpu_usage_seconds_total{sel}[5m]))[24h:5m])")
ram = q(f"max by (namespace,pod,container) (max_over_time(container_memory_working_set_bytes{sel}[24h]))")
if not cpu or not ram:
    raise SystemExit("Prometheus ne renvoie pas de métriques de conteneurs.")

print("| Workload | CPU demandé (m) | CPU p95 (m) | RAM demandée (Mi) | RAM max (Mi) | CPU | RAM |")
print("|---|---|---|---|---|---|---|")
pods = json.loads(subprocess.check_output(["kubectl", "get", "pods", "-A", "-o", "json"]))["items"]
for p in pods:
    if p["status"]["phase"] != "Running": continue
    ns, pod = p["metadata"]["namespace"], p["metadata"]["name"]
    for c in p["spec"]["containers"]:
        key = (ns, pod, c["name"])
        if key not in cpu or key not in ram: continue
        r = c.get("resources", {}).get("requests", {})
        rc, rm = cpu_m(r.get("cpu", "0")), mem_mi(r.get("memory", "0"))
        uc, um = cpu[key] * 1000, ram[key] / 1048576
        print(f"| {ns}/{pod} ({c['name']}) | {rc:.0f} | {uc:.0f} | {rm:.0f} | {um:.0f} | {verdict(rc, uc)} | {verdict(rm, um)} |")
