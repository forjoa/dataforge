'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  DatasetMeta,
  DatasetPayload,
  RunnableLanguage,
  RunnerEvent,
  RunnerRequest,
  RunState,
  TestCase,
} from '@/lib/types'
import { fetchDatasetForRun } from '@/lib/datasets'
import { MAX_OUTPUT_CHARS, PYTHON_WORKER_URL } from '@/lib/constants'

const IDLE: RunState = { status: 'idle', stage: null, stdout: '', error: null, durationMs: null, checks: null }

/** Downloads are shared by every playground on the page, and survive a worker restart */
const downloads = new Map<string, Promise<DatasetPayload>>()

function download(dataset: DatasetMeta): Promise<DatasetPayload> {
  let pending = downloads.get(dataset.sourceId)
  if (!pending) {
    pending = fetchDatasetForRun(dataset)
    downloads.set(dataset.sourceId, pending)
    // Do not cache failures: the next run retries
    pending.catch(() => downloads.delete(dataset.sourceId))
  }
  return pending
}

/** Append printed text, cutting it off once it grows past MAX_OUTPUT_CHARS */
function appendOutput(current: string, text: string): string {
  if (current.length >= MAX_OUTPUT_CHARS) return current
  const next = current + text
  return next.length > MAX_OUTPUT_CHARS
    ? `${next.slice(0, MAX_OUTPUT_CHARS)}\n… output truncated at ${MAX_OUTPUT_CHARS.toLocaleString('en')} characters`
    : next
}

interface UsePythonRunnerReturn {
  state: RunState
  /** Run code against a fresh copy of the dataset: `df` in Python, table `df` in SQL */
  run: (code: string, language?: RunnableLanguage) => void
  /** Kill the running code; Python restarts on the next run */
  stop: () => void
  /** Clear the output panel */
  clear: () => void
}

/**
 * Runs exercise code in the browser: Python (Pyodide + pandas) in a Web Worker, with the
 * exercise dataset pre-loaded as `df`. The first run downloads Python and the dataset; later
 * runs reuse both.
 * After a successful run, each test case's `check` is evaluated against the learner's variables.
 * @param dataset - The exercise dataset to expose as `df`
 * @param tests - The exercise's test cases; those with a `check` are graded after each run
 * @returns The run state and the run/stop/clear actions
 */
export function usePythonRunner(dataset: DatasetMeta, tests: TestCase[] = []): UsePythonRunnerReturn {
  const [state, setState] = useState<RunState>(IDLE)
  const workerRef = useRef<Worker | null>(null)
  const loadedRef = useRef<Set<string>>(new Set())
  const runIdRef = useRef(0)

  const handleEvent = useCallback((event: MessageEvent<RunnerEvent>) => {
    const message = event.data
    switch (message.type) {
      case 'stage':
        setState((s) => (s.status === 'loading' || s.status === 'running' ? { ...s, stage: message.stage } : s))
        break
      case 'ready':
        break
      case 'stdout':
        if (message.id === runIdRef.current) {
          setState((s) => ({ ...s, stdout: appendOutput(s.stdout, message.text) }))
        }
        break
      case 'done':
        if (message.id !== runIdRef.current) return
        setState((s) => ({
          ...s,
          status: message.error ? 'error' : 'success',
          stage: null,
          error: message.error,
          durationMs: message.durationMs,
          checks: message.checks,
        }))
        break
    }
  }, [])

  const getWorker = useCallback((): Worker => {
    if (!workerRef.current) {
      const worker = new Worker(PYTHON_WORKER_URL, { type: 'module' })
      worker.onmessage = (event: MessageEvent<RunnerEvent>) => {
        if (event.data.type === 'done' && event.data.datasetLoaded) {
          loadedRef.current.add(dataset.sourceId)
        }
        handleEvent(event)
      }
      worker.onerror = (event) => {
        event.preventDefault()
        setState((s) => ({ ...s, status: 'error', stage: null, error: `Python worker crashed: ${event.message}` }))
        worker.terminate()
        workerRef.current = null
      }
      workerRef.current = worker
      loadedRef.current = new Set()
    }
    return workerRef.current
  }, [dataset.sourceId, handleEvent])

  const run = useCallback(
    (code: string, language: RunnableLanguage = 'python') => {
      const id = ++runIdRef.current
      const worker = getWorker()
      const needsDataset = !loadedRef.current.has(dataset.sourceId)
      setState({
        status: needsDataset ? 'loading' : 'running',
        stage: needsDataset ? 'Downloading dataset' : 'Running',
        stdout: '',
        error: null,
        durationMs: null,
        checks: null,
      })
      // Start Python while the dataset downloads
      worker.postMessage({ type: 'boot' } satisfies RunnerRequest)

      const send = (payload?: DatasetPayload) => {
        if (id !== runIdRef.current) return // a newer run or a stop superseded this one
        // Checks read Python variables, so they only apply to Python runs
        const checks =
          language === 'python' ? tests.flatMap((t) => (t.check ? [{ id: t.id, code: t.check }] : [])) : []
        const request: RunnerRequest = {
          type: 'run',
          id,
          code,
          language,
          datasetKey: dataset.sourceId,
          dataset: payload,
          checks,
        }
        worker.postMessage(request)
      }

      if (!needsDataset) {
        send()
        return
      }
      const started = performance.now()
      download(dataset).then(send, (err: unknown) => {
        if (id !== runIdRef.current) return
        setState({
          status: 'error',
          stage: null,
          stdout: '',
          error: `Could not load the dataset: ${err instanceof Error ? err.message : String(err)}`,
          durationMs: performance.now() - started,
          checks: null,
        })
      })
    },
    [dataset, tests, getWorker],
  )

  const stop = useCallback(() => {
    runIdRef.current++
    workerRef.current?.terminate()
    workerRef.current = null
    setState((s) => ({
      ...s,
      status: 'error',
      stage: null,
      error: 'Stopped. Python will restart on the next run.',
      durationMs: null,
    }))
  }, [])

  const clear = useCallback(() => setState(IDLE), [])

  // Shut the worker down with the page
  useEffect(
    () => () => {
      workerRef.current?.terminate()
      workerRef.current = null
    },
    [],
  )

  return { state, run, stop, clear }
}
