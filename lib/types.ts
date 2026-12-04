export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export type DatasetSource = 'huggingface' | 'kaggle' | 'uci' | 'local' | 'url'

export type Language = 'python' | 'sql' | 'r' | 'javascript'

export interface DatasetMeta {
  id: string
  name: string
  source: DatasetSource
  /** e.g. "scikit-learn/iris" on HuggingFace */
  sourceId: string
  description: string
  rows: number
  columns: number
  /** Human-readable size e.g. "2.3 MB" */
  size: string
  tags: string[]
  license: string
  /** Canonical URL for the dataset */
  url: string
  /**
   * When set, the playground runs code on a random sample of this many rows instead of
   * downloading the whole dataset (for datasets too large to load in a browser tab).
   */
  sampleRows?: number
}

export interface TestCase {
  /** e.g. "task-1" */
  id: string
  /** e.g. "Task 1" */
  task: string
  /** Short description of what to verify */
  description: string
  /** Expected output as a formatted string the user can compare against */
  expectedOutput: string
  /**
   * Python run after the learner's code, in the same namespace; raises AssertionError with a
   * learner-facing message when the answer is wrong. Helpers: public/workers/check_helpers.py
   */
  check?: string
}

/** Outcome of one task's check after a run */
export interface CheckResult {
  id: string
  /** todo: a variable the check needs is not defined yet */
  status: 'pass' | 'fail' | 'todo'
  message: string | null
}

export interface Exercise {
  id: string
  title: string
  slug: string
  /** Short description — one sentence */
  description: string
  difficulty: Difficulty
  tags: string[]
  /** Supported languages for this exercise */
  languages: Language[]
  dataset: DatasetMeta
  /** Full exercise statement in Markdown */
  statement: string
  /** Starter code keyed by language */
  starterCode: Partial<Record<Language, string>>
  /** Progressive hints — reveal one at a time */
  hints?: string[]
  /** Test cases with expected outputs for verification */
  tests?: TestCase[]
  /** Optional — may not be present in public JSON */
  solution?: string
  createdAt: string
  updatedAt: string
}

/** Summary type used in the exercise index — lighter than full Exercise */
export interface ExerciseSummary {
  id: string
  title: string
  slug: string
  description: string
  difficulty: Difficulty
  tags: string[]
  languages: Language[]
  datasetId: string
  datasetName: string
  datasetSource: DatasetSource
  createdAt: string
  updatedAt: string
}

export interface ExerciseFilters {
  difficulty?: Difficulty[]
  tags?: string[]
  language?: Language
  datasetSource?: DatasetSource
  search?: string
}

/** A single row in a dataset preview — column name → value */
export type DatasetRow = Record<string, string | number | boolean | null>

export interface DatasetPreviewState {
  rows: DatasetRow[]
  columns: string[]
  totalRows: number
}

/** Languages the in-browser runner executes */
export type RunnableLanguage = Extract<Language, 'python' | 'sql'>

/** Lifecycle of one in-browser code run */
export type RunStatus = 'idle' | 'loading' | 'running' | 'success' | 'error'

export interface RunState {
  status: RunStatus
  /** Human-readable progress while loading, e.g. "Loading pandas" */
  stage: string | null
  /** Everything the code printed, plus the value of a trailing expression */
  stdout: string
  /** Python traceback (user frames only) or a loading error */
  error: string | null
  durationMs: number | null
  /** Task checks from the last successful run; null when the code failed or has no checks */
  checks: CheckResult[] | null
}

/** Dataset bytes handed to the Python worker: whole Parquet files, or sampled rows */
export type DatasetPayload =
  | { format: 'parquet'; files: ArrayBuffer[] }
  | { format: 'records'; records: DatasetRow[] }

/** Messages from the page to public/workers/python-runner.js */
export type RunnerRequest =
  | { type: 'boot' }
  | {
      type: 'run'
      id: number
      code: string
      /** SQL runs against the dataset as table `df` (SQLite) */
      language: RunnableLanguage
      datasetKey: string
      dataset?: DatasetPayload
      checks?: { id: string; code: string }[]
    }

/** Messages from the worker back to the page */
export type RunnerEvent =
  | { type: 'stage'; stage: string }
  | { type: 'ready' }
  | { type: 'stdout'; id: number; text: string }
  | {
      type: 'done'
      id: number
      error: string | null
      durationMs: number
      datasetLoaded: boolean
      checks: CheckResult[] | null
    }
