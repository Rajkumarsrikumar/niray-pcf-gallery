"""Bring new components from the Niray PCF Library into the gallery.

The library's scheduled builder publishes catalog.json (mirror artifact) and keeps each new component as a
base64 .tgz split into parts in an archive-store artifact (catalog entry: archiveStore + archiveFiles, or
archiveParts / pendingStore / a free-text "archive" or notes line naming the store or "Archive N"). Fetching those files
needs the Artifact tool, so this script works in two steps:

  1. plan:   python3 -I scripts/sync-library.py plan <catalog.json> [<dl_dir>]
             Prints JSON {store_url: [archive file paths]} for components not yet in the gallery: the first
             part of each package (the website/ listing is near the start). Re-run with <dl_dir> after
             downloading to list the next part for any package whose listing or screenshots weren't in the
             parts so far (up to MAX_PARTS).
             Download each file into <dl_dir>, keeping its path (e.g. <dl_dir>/pending/X.tgz.b64.txt).

  2. apply:  python3 -I scripts/sync-library.py apply <catalog.json> <dl_dir> <tgz_dir>
             Decodes the packages into <tgz_dir>, writes data/source/extra-<slug>.json from each package's
             website/<Name>.json, refreshes pack data in data/source/packs.json, then runs prepare-data.py
             and watermark-screens.py. Run make-thumbs.py afterwards.
"""
import base64, glob, io, json, os, re, subprocess, sys, tarfile, zlib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "data", "source")
HOST = {"Canvas": "Canvas apps", "Model-driven": "Model-driven apps", "Power Pages": "Power Pages"}
HOST_ORDER = ["Canvas apps", "Model-driven apps", "Power Pages"]


def gallery_components():
    return {c["component"] for c in json.load(open(os.path.join(ROOT, "data", "components.json")))}


ART = r"https://claude\.ai/artifact/\w+"
MAX_PARTS = 3  # parts to fetch per package while looking for its listing and screenshots


def archive_index(cat):
    """'Niray PCF Archive N' -> store URL, from catalog.archiveStores and from notes that name both."""
    idx = {}
    for a in cat.get("archiveStores", []):
        if isinstance(a, dict) and a.get("url"):
            m = re.search(r"Archive (\d+)", a.get("name", ""))
            if m:
                idx[m.group(1)] = a["url"]
    for n, u in re.findall(r"Archive (\d+)[^h]{0,40}?\(?(" + ART + ")", json.dumps(cat)):
        idx.setdefault(n, u)
    return idx


def locate(c, idx):
    """(store URL, [package part paths]) for a catalogue entry, whichever field style the builder used.
    Newer entries name only the first part (or a 'part0-N' range in free text), so the list may hold part0 alone."""
    store = c.get("archiveStore") or c.get("pendingStore")
    files = c.get("archiveFiles") or (c["archiveParts"] if isinstance(c.get("archiveParts"), list) else None)
    text = json.dumps(c)
    if not store:
        urls = re.findall(ART, str(c.get("archive", ""))) or re.findall(ART, text)
        if urls:
            store = urls[0]
        else:
            m = re.search(r"Archive (\d+)", text)
            store = m and idx.get(m.group(1))
    if not files:
        files = [f"pending/{c['folder']}.tgz.b64.part0.txt"]
    return store, files


def new_entries(cat):
    have = gallery_components()
    return [c for c in cat["components"] if c["component"] not in have and c.get("folder")]


def plan(cat, dl_dir=None):
    """Lists the first package part of each new component; with dl_dir, the next part of those whose
    downloaded parts don't yet hold their website/ listing (it usually sits in part 0)."""
    idx, out = archive_index(cat), {}
    for c in new_entries(cat):
        store, files = locate(c, idx)
        if not store:
            print("no store for", c["component"], file=sys.stderr); continue
        if dl_dir:
            have = parts_present(dl_dir, files)
            if have:
                m = website_members(read_parts(dl_dir, have))
                if (m and any(x.name.endswith(".png") for x, _ in m)) or len(have) >= MAX_PARTS:
                    continue  # listing (and a screenshot) found, or enough parts tried
                out.setdefault(store, []).append(re.sub(r"part\d+", f"part{len(have)}", have[-1]))
                continue
        out.setdefault(store, []).append(files[0])
    print(json.dumps(out, indent=1))


def parts_present(dl_dir, files):
    """Consecutive parts of one package found in dl_dir, starting at the first listed file."""
    got, f = [], files[0]
    while os.path.exists(os.path.join(dl_dir, f)):
        got.append(f)
        f = re.sub(r"part(\d+)", lambda m: f"part{int(m.group(1)) + 1}", f)
    return got


def read_parts(dl_dir, files):
    data = b"".join(open(os.path.join(dl_dir, f)).read().strip().encode() for f in files)
    return base64.b64decode(data[: len(data) // 4 * 4])


def website_members(raw):
    """Complete website/ and docs/screenshots/ files from a (possibly truncated) .tgz: [(TarInfo, bytes)]."""
    out = []
    try:
        with tarfile.open(fileobj=io.BytesIO(raw), mode="r|gz") as tf:
            for m in tf:
                if m.isfile() and re.search(r"(^|/)(website|docs/screenshots)/[^/]+$", m.name):
                    out.append((m, tf.extractfile(m).read()))
    except (tarfile.TarError, EOFError, OSError, zlib.error):
        pass  # truncated archive: keep what was complete
    return out if any("/website/" in m.name and m.name.endswith(".json") for m, _ in out) else []


def slugify(name):
    return re.sub(r"(?<=[a-z0-9])(?=[A-Z])", "-", name).lower()


def to_extra(c, w):
    name = w.get("title") or w.get("displayName") or w.get("name") or c["component"]
    if " " not in name:  # newer listings keep the code name in "name" and the display name in "title"
        name = re.sub(r"(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])", " ", name)
    if name.startswith("Niray "):
        name = name[6:]
    hosts = sorted({HOST.get(h, h) for h in (w.get("hosts") or c.get("supportedHosts") or [])},
                   key=lambda h: HOST_ORDER.index(h) if h in HOST_ORDER else 9)
    return {
        "name": c["component"], "displayName": name, "slug": w.get("slug") or slugify(c["component"]),
        "tagline": w.get("tagline") or c.get("primaryUseCase", "")[:120], "description": w.get("description", ""),
        "features": w.get("features", []), "industry": c.get("industry") or w.get("industry") or "Cross-industry",
        "pack": w.get("pack"), "category": c.get("category"), "hosts": hosts, "tags": c.get("featureTags", []),
        "mobileResponsive": c.get("mobileResponsive", True), "complexity": c.get("complexity", "Advanced"),
        "status": c["status"], "availability": "Available" if c["status"] == "built" else "Coming soon",
        "componentVersion": w.get("version") or c.get("version"), "solutionVersion": c.get("solutionVersion"),
        "releaseDate": c.get("date"), "schemaName": w.get("schemaName") or "niray_Niray." + c["component"],
        "react": c.get("react"), "controlType": c.get("controlType"),
        "userManual": os.path.basename(w.get("manual") or c.get("manual") or ""),
        "screenshotCount": len(w.get("screenshots") or []) or c.get("screenshots", 0), "price": None,
    }


def refresh_packs(cat, slugs):
    """Adds packs the gallery doesn't have yet and updates status/order from the library's industry plans."""
    path = os.path.join(SRC, "packs.json")
    packs = json.load(open(path))
    plans = [(p, "complete") for p in cat.get("completedIndustryPacks", [])]
    if cat.get("industryPlan"):
        plans.append((cat["industryPlan"], "in progress"))
    status_of = {c["component"]: c["status"] for c in cat["components"]}
    for plan_, status in plans:
        if not isinstance(plan_.get("components"), list):
            continue  # some library plans store only a count here; nothing to merge
        slug =re.sub(r"[^a-z0-9]+", "-", plan_["packName"].lower().replace("niray ", "").replace("&", "and")).strip("-")
        existing = next((p for p in packs if p["packName"] == plan_["packName"] or p["slug"] == slug), None)
        items = [{"order": i["order"], "component": i["component"],
                  "slug": slugs.get(i["component"]) or (existing and next((x.get("slug") for x in existing["components"] if x["component"] == i["component"]), None)),
                  "subCategory": i.get("subCategory"), "status": status_of.get(i["component"], i.get("status"))}
                 for i in plan_.get("components", [])]
        built = sum(1 for i in plan_.get("components", []) if i["component"] in status_of)
        if existing:
            existing["status"] = status if built >= plan_.get("target", 30) or status == "in progress" else existing["status"]
            existing["componentsBuilt"] = built
            known = {x["component"] for x in existing["components"]}
            existing["components"] += [i for i in items if i["component"] not in known]
            for x in existing["components"]:
                x["slug"] = x.get("slug") or slugs.get(x["component"])
        else:
            packs.append({"packName": plan_["packName"], "slug": slug, "industry": plan_["industry"], "status": status,
                          "componentsPlanned": plan_.get("target", 30), "componentsBuilt": built, "price": None,
                          "components": items})
            print("new pack:", plan_["packName"])
    json.dump(packs, open(path, "w"), indent=1, ensure_ascii=False)


def apply(cat, dl_dir, tgz_dir):
    os.makedirs(tgz_dir, exist_ok=True)
    slugs, tgzs = {}, []
    idx = archive_index(cat)
    for c in new_entries(cat):
        _, files = locate(c, idx)
        have = parts_present(dl_dir, files)
        if not have:
            print("SKIP", c["component"], "not downloaded"); continue
        members = website_members(read_parts(dl_dir, have))
        if not members:
            print("SKIP", c["component"], "website/ listing not in the downloaded parts"); continue
        # keep only the listing files: they are all the gallery needs, and later parts may not be downloaded
        tgz = os.path.join(tgz_dir, c["folder"] + ".tgz")
        with tarfile.open(tgz, "w:gz") as out:
            for m, b in members:
                out.addfile(m, io.BytesIO(b))
        try:
            w = json.loads(next(b for m, b in members if "/website/" in m.name and m.name.endswith(".json")))
        except ValueError as e:
            print("SKIP", c["component"], "bad listing", e); continue
        e = to_extra(c, w)
        json.dump(e, open(os.path.join(SRC, f"extra-{e['slug']}.json"), "w"), indent=1, ensure_ascii=False)
        slugs[c["component"]] = e["slug"]
        tgzs.append(tgz)
        print("added", e["slug"], e["industry"], e["availability"])
    refresh_packs(cat, slugs)
    subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts", "prepare-data.py")], check=True)
    if tgzs:
        subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts", "watermark-screens.py"), *tgzs], check=True)
    print(len(slugs), "new components")


if __name__ == "__main__":
    cmd, cat = sys.argv[1], json.load(open(sys.argv[2]))
    if cmd == "plan":
        plan(cat, sys.argv[3] if len(sys.argv) > 3 else None)
    elif cmd == "apply":
        apply(cat, sys.argv[3], sys.argv[4])
    else:
        sys.exit(__doc__)
