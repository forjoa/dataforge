/** Number of dataset preview rows to fetch and display */
export const DATASET_PREVIEW_ROWS = 20

/** Maximum number of exercises to display without virtualization */
export const EXERCISE_LIST_VIRTUALIZE_THRESHOLD = 50

export const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'BEGINNER',
  intermediate: 'INTERMEDIATE',
  advanced: 'ADVANCED',
  expert: 'EXPERT',
}

export const LANGUAGE_LABELS: Record<string, string> = {
  python: 'Python',
  sql: 'SQL',
  r: 'R',
  javascript: 'JavaScript',
}

export const DATASET_SOURCE_LABELS: Record<string, string> = {
  huggingface: 'HuggingFace',
  kaggle: 'Kaggle',
  uci: 'UCI',
  local: 'Local',
  url: 'URL',
}

/** HuggingFace Datasets API base URL */
export const HUGGINGFACE_DATASETS_API = 'https://datasets-server.huggingface.co'

/** Largest Parquet download the code runner accepts; bigger datasets must set `sampleRows` */
export const MAX_RUN_DATASET_BYTES = 40_000_000

/** Rows per Datasets Server /rows request when sampling (the API maximum) */
export const SAMPLE_PAGE_SIZE = 100

/** Parallel /rows requests while sampling */
export const SAMPLE_CONCURRENCY = 5

/** Output beyond this many characters is cut off so a runaway print cannot freeze the page */
export const MAX_OUTPUT_CHARS = 100_000

/** Same-origin worker that runs Python via Pyodide */
export const PYTHON_WORKER_URL = '/workers/python-runner.js'
