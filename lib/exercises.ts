import { z } from 'zod'
import type { Exercise, ExerciseSummary, ExerciseFilters } from './types'
import exerciseIndex from '../data/exercises/index.json'
import titanic from '../data/exercises/titanic-survival-analysis.json'
import iris from '../data/exercises/iris-species-classification.json'
import sentiment from '../data/exercises/sentiment-distribution.json'
import housePrices from '../data/exercises/house-price-outliers.json'
import energyTs from '../data/exercises/energy-time-series-resampling.json'
import wineQuality from '../data/exercises/wine-quality-groupby.json'
import penguins from '../data/exercises/penguins-missing-data.json'
import tips from '../data/exercises/restaurant-tips-pivot.json'
import cars from '../data/exercises/cars-cleaning-mpg.json'
import telcoChurn from '../data/exercises/telco-churn-segments.json'

// Zod schema for runtime validation of exercise JSON
const DatasetMetaSchema = z.object({
  id: z.string(),
  name: z.string(),
  source: z.enum(['huggingface', 'kaggle', 'uci', 'local', 'url']),
  sourceId: z.string(),
  description: z.string(),
  rows: z.number(),
  columns: z.number(),
  size: z.string(),
  tags: z.array(z.string()),
  license: z.string(),
  url: z.string(),
  sampleRows: z.number().int().positive().optional(),
})

const TestCaseSchema = z.object({
  id: z.string(),
  task: z.string(),
  description: z.string(),
  expectedOutput: z.string(),
  check: z.string().optional(),
})

const ExerciseSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  tags: z.array(z.string()),
  languages: z.array(z.enum(['python', 'sql', 'r', 'javascript'])),
  dataset: DatasetMetaSchema,
  statement: z.string(),
  starterCode: z.object({
    python: z.string().optional(),
    sql: z.string().optional(),
    r: z.string().optional(),
    javascript: z.string().optional(),
  }),
  hints: z.array(z.string()).optional(),
  tests: z.array(TestCaseSchema).optional(),
  solution: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

const ExerciseSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  tags: z.array(z.string()),
  languages: z.array(z.enum(['python', 'sql', 'r', 'javascript'])),
  datasetId: z.string(),
  datasetName: z.string(),
  datasetSource: z.enum(['huggingface', 'kaggle', 'uci', 'local', 'url']),
  createdAt: z.string(),
  updatedAt: z.string(),
})

/**
 * Load the exercise index (all summaries). Used for the exercise list page.
 */
export function getExerciseSummaries(): ExerciseSummary[] {
  // Static import — safe to call from both server and client contexts
  return z.array(ExerciseSummarySchema).parse(exerciseIndex)
}

// Static map of all exercises — avoids dynamic imports that break in client contexts
const EXERCISE_MAP: Record<string, unknown> = {
  'titanic-survival-analysis': titanic,
  'iris-species-classification': iris,
  'sentiment-distribution': sentiment,
  'house-price-outliers': housePrices,
  'energy-time-series-resampling': energyTs,
  'wine-quality-groupby': wineQuality,
  'penguins-missing-data': penguins,
  'restaurant-tips-pivot': tips,
  'cars-cleaning-mpg': cars,
  'telco-churn-segments': telcoChurn,
}

/**
 * Load a single exercise by ID. Used for the playground page.
 */
export function getExerciseById(id: string): Exercise | null {
  const raw = EXERCISE_MAP[id]
  if (!raw) return null
  try {
    return ExerciseSchema.parse(raw)
  } catch {
    return null
  }
}

/**
 * Filter exercise summaries by the given filters.
 * Pure function — no side effects.
 */
export function filterExercises(
  exercises: ExerciseSummary[],
  filters: ExerciseFilters,
): ExerciseSummary[] {
  return exercises.filter((ex) => {
    if (filters.difficulty && filters.difficulty.length > 0) {
      if (!filters.difficulty.includes(ex.difficulty)) return false
    }

    if (filters.language) {
      if (!ex.languages.includes(filters.language)) return false
    }

    if (filters.datasetSource) {
      if (ex.datasetSource !== filters.datasetSource) return false
    }

    if (filters.tags && filters.tags.length > 0) {
      const hasTag = filters.tags.some((tag) => ex.tags.includes(tag))
      if (!hasTag) return false
    }

    if (filters.search) {
      const query = filters.search.toLowerCase()
      const searchable = `${ex.title} ${ex.description} ${ex.tags.join(' ')}`.toLowerCase()
      if (!searchable.includes(query)) return false
    }

    return true
  })
}
