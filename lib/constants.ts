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
