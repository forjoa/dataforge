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
