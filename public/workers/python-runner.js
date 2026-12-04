/**
 * DataForge Python runner — Pyodide + pandas inside a Web Worker, so a long computation never
 * freezes the page and "Stop" can simply terminate the worker.
 *
 * Loaded as a module worker (`type: 'module'`) so it can import Pyodide's ES module build.
 *
 * Protocol (typed in lib/types.ts as RunnerRequest / RunnerEvent):
 *   in:  { type: 'boot' } | { type: 'run', id, code, datasetKey, dataset? }
 *   out: { type: 'stage', stage } | { type: 'ready' } | { type: 'stdout', id, text }
 *        | { type: 'done', id, error, durationMs, datasetLoaded, checks }
 *
 * `dataset` is only sent the first time a dataset is used; the worker keeps the loaded
 * DataFrame and gives every run a fresh copy as `df`, so runs never leak state into each other.
 */
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'

const HARNESS = `
import ast, json, linecache, sys, traceback
from check_helpers import run_checks
import numpy as np
import pandas as pd

pd.set_option("display.width", 120)
pd.set_option("display.max_columns", 30)
pd.set_option("display.max_rows", 60)

_datasets = {}
_FILENAME = "<your code>"

def _load_dataset(key, paths, records_json):
    if paths:
        frames = [pd.read_parquet(p) for p in paths]
        _datasets[key] = frames[0] if len(frames) == 1 else pd.concat(frames, ignore_index=True)
    else:
        _datasets[key] = pd.DataFrame(json.loads(records_json))
    shape = _datasets[key].shape
    return f"{shape[0]:,} rows x {shape[1]} columns"

def _run(code, key, checks_json):
    linecache.cache[_FILENAME] = (len(code), None, code.splitlines(True), _FILENAME)
    scope = {"__name__": "__main__", "pd": pd, "np": np, "df": _datasets[key].copy()}
    try:
        tree = ast.parse(code, _FILENAME, "exec")
        last = None
        # Like a notebook cell: show the value of a trailing expression
        if tree.body and isinstance(tree.body[-1], ast.Expr):
            last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, _FILENAME, "exec"), scope)
        if last is not None:
            value = eval(compile(last, _FILENAME, "eval"), scope)
            if value is not None:
                print(repr(value))
        sys.stdout.flush()
        checks = json.loads(checks_json)
        results = run_checks(checks, scope) if checks else None
        return json.dumps({"error": None, "checks": results})
    except BaseException as exc:
        # Library internals are noise for learners: drop chained exceptions and non-user frames
        report = traceback.TracebackException.from_exception(exc)
        report.stack = traceback.StackSummary.from_list(
            [frame for frame in report.stack if frame.filename == _FILENAME]
        )
        return json.dumps({"error": "".join(report.format(chain=False)), "checks": None})
    finally:
        sys.stdout.flush()
`

let pyodidePromise = null
let currentRunId = 0

function post(message) {
  self.postMessage(message)
}

function boot() {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      post({ type: 'stage', stage: 'Starting Python' })
      const { loadPyodide } = await import(PYODIDE_URL + 'pyodide.mjs')
      const pyodide = await loadPyodide({ indexURL: PYODIDE_URL })
      post({ type: 'stage', stage: 'Loading pandas' })
      await pyodide.loadPackage(['pandas', 'pyarrow'])
      pyodide.setStdout({ batched: (text) => post({ type: 'stdout', id: currentRunId, text: text + '\n' }) })
      pyodide.setStderr({ batched: (text) => post({ type: 'stdout', id: currentRunId, text: text + '\n' }) })
      // Check helpers are shared with scripts/verify-checks.py
      const helpers = await fetch(new URL('check_helpers.py', self.location.href)).then((r) => {
        if (!r.ok) throw new Error(`check helpers: HTTP ${r.status}`)
        return r.text()
      })
      pyodide.FS.writeFile('/home/pyodide/check_helpers.py', helpers)
      pyodide.runPython(HARNESS)
      post({ type: 'ready' })
      return pyodide
    })()
    // Let a failed boot be retried on the next run
    pyodidePromise.catch(() => {
      pyodidePromise = null
    })
  }
  return pyodidePromise
}

function loadDataset(pyodide, key, dataset) {
  const paths = []
  let recordsJson = ''
  if (dataset.format === 'parquet') {
    pyodide.FS.mkdirTree('/data')
    dataset.files.forEach((buffer, index) => {
      const path = `/data/${key.replace(/[^a-zA-Z0-9_-]/g, '_')}-${index}.parquet`
      pyodide.FS.writeFile(path, new Uint8Array(buffer))
      paths.push(path)
    })
  } else {
    recordsJson = JSON.stringify(dataset.records)
  }
  const load = pyodide.globals.get('_load_dataset')
  try {
    return load(key, pyodide.toPy(paths), recordsJson)
  } finally {
    load.destroy()
  }
}

const loadedDatasets = new Set()

async function run({ id, code, datasetKey, dataset, checks }) {
  const started = performance.now()
  currentRunId = id
  const done = (error, checkResults = null) =>
    post({
      type: 'done',
      id,
      error,
      checks: checkResults,
      durationMs: performance.now() - started,
      datasetLoaded: loadedDatasets.has(datasetKey),
    })
  try {
    const pyodide = await boot()
    if (dataset) {
      post({ type: 'stage', stage: 'Loading dataset into pandas' })
      const shape = loadDataset(pyodide, datasetKey, dataset)
      loadedDatasets.add(datasetKey)
      post({ type: 'stdout', id, text: `# df: ${shape}\n` })
    } else if (!loadedDatasets.has(datasetKey)) {
      throw new Error('the dataset was not sent to Python')
    }
    post({ type: 'stage', stage: 'Running' })
    const runPython = pyodide.globals.get('_run')
    let outcome
    try {
      outcome = JSON.parse(runPython(code, datasetKey, JSON.stringify(checks ?? [])))
    } finally {
      runPython.destroy()
    }
    done(outcome.error, outcome.checks)
  } catch (err) {
    done(`Could not run your code: ${err instanceof Error ? err.message : String(err)}`)
  }
}

self.onmessage = (event) => {
  const message = event.data
  if (message.type === 'boot') {
    boot().catch(() => {})
  } else if (message.type === 'run') {
    run(message)
  }
}
