"""Verify the exercise checks against the real datasets.

For every exercise: the reference solution in scripts/solutions/ must pass every check, the
starter code must pass none. Needs pandas and pyarrow, plus the
datasets as Parquet (downloaded from the Hugging Face Parquet export on first use):

    python scripts/verify-checks.py [cache-dir]
"""
import json
import sys
import urllib.request
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "public" / "workers"))
from check_helpers import run_checks  # noqa: E402

CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / ".cache" / "datasets")


def load(dataset):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / (dataset["sourceId"].replace("/", "_") + ".parquet")
    if not path.exists():
        api = f"https://datasets-server.huggingface.co/parquet?dataset={dataset['sourceId']}"
        files = json.load(urllib.request.urlopen(api))["parquet_files"]
        url = next(f["url"] for f in files if f["split"] == "train")
        urllib.request.urlretrieve(url, path)
    frame = pd.read_parquet(path)
    if dataset.get("sampleRows"):
        frame = frame.sample(n=dataset["sampleRows"], random_state=0)
    return frame


def evaluate(code, frame, checks):
    scope = {"pd": pd, "df": frame.copy()}
    exec(compile(code, "<code>", "exec"), scope)
    return run_checks(checks, scope)


failures = 0
for path in sorted((ROOT / "data" / "exercises").glob("*-*.json")):
    exercise = json.loads(path.read_text())
    checks = [{"id": t["id"], "code": t["check"]} for t in exercise.get("tests", []) if t.get("check")]
    if not checks:
        continue
    frame = load(exercise["dataset"])
    solution = (ROOT / "scripts" / "solutions" / f"{exercise['slug']}.py").read_text()

    for result in evaluate(solution, frame, checks):
        if result["status"] != "pass":
            failures += 1
            print(f"FAIL {exercise['slug']} {result['id']}: solution → {result['status']}: {result['message']}")
    for result in evaluate(exercise["starterCode"]["python"], frame, checks):
        if result["status"] == "pass":
            failures += 1
            print(f"FAIL {exercise['slug']} {result['id']}: starter code passes")
    print(f"ok   {exercise['slug']}: {len(checks)} checks")


sys.exit(1 if failures else 0)
