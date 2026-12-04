import { z } from 'zod'
import type { DatasetMeta, DatasetPayload, DatasetPreviewState, DatasetRow } from './types'
import {
  HUGGINGFACE_DATASETS_API,
  DATASET_PREVIEW_ROWS,
  MAX_RUN_DATASET_BYTES,
  SAMPLE_PAGE_SIZE,
  SAMPLE_CONCURRENCY,
} from './constants'

// Zod schema for HuggingFace /rows API response
const HuggingFaceRowSchema = z.object({
  row_idx: z.number(),
  row: z.record(z.string(), z.unknown()),
  truncated_cells: z.array(z.string()),
})

const HuggingFaceRowsResponseSchema = z.object({
  rows: z.array(HuggingFaceRowSchema),
  num_rows_total: z.number(),
  num_rows_per_page: z.number(),
})

/** Normalise a HuggingFace cell to a value the preview and the Python worker both accept */
function toCell(value: unknown): DatasetRow[string] {
  return value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? value
    : String(value)
}

/**
 * Fetch preview rows from a HuggingFace dataset.
 * Uses the public Datasets Server API — no auth required for public datasets.
 */
async function fetchHuggingFaceRows(
  sourceId: string,
  length: number,
): Promise<DatasetPreviewState> {
  const url = new URL(`${HUGGINGFACE_DATASETS_API}/rows`)
  url.searchParams.set('dataset', sourceId)
  url.searchParams.set('config', 'default')
  url.searchParams.set('split', 'train')
  url.searchParams.set('offset', '0')
  url.searchParams.set('length', String(length))

  const response = await fetch(url.toString())

  if (!response.ok) {
    throw new Error(`HuggingFace API error: ${response.status} ${response.statusText}`)
  }

  const json: unknown = await response.json()
  const parsed = HuggingFaceRowsResponseSchema.parse(json)

  if (parsed.rows.length === 0) {
    return { rows: [], columns: [], totalRows: 0 }
  }

  // Extract column names from the first row
  const columns = Object.keys(parsed.rows[0].row)
  const rows = parsed.rows.map((r) =>
    Object.fromEntries(
      Object.entries(r.row).map(([k, v]) => [k, toCell(v)]),
    ),
  )

  return {
    rows,
    columns,
    totalRows: parsed.num_rows_total,
  }
}

/**
 * Fetch dataset preview rows from the appropriate source.
 * Returns the first N rows for display in the DatasetPreview component.
 */
export async function fetchDatasetRows(
  dataset: DatasetMeta,
  rowCount: number = DATASET_PREVIEW_ROWS,
): Promise<DatasetPreviewState> {
  switch (dataset.source) {
    case 'huggingface':
      return fetchHuggingFaceRows(dataset.sourceId, rowCount)

    case 'local':
    case 'url':
    case 'kaggle':
    case 'uci':
      // These sources will be implemented in future versions
      throw new Error(`Dataset source "${dataset.source}" is not yet supported`)

    default: {
      // TypeScript exhaustiveness check
      const _exhaustive: never = dataset.source
      throw new Error(`Unknown dataset source: ${String(_exhaustive)}`)
    }
  }
}

// ─── Full datasets for code execution ────────────────────────────────────────

const ParquetFileSchema = z.object({
  config: z.string(),
  split: z.string(),
  url: z.string(),
  size: z.number(),
})

const ParquetResponseSchema = z.object({ parquet_files: z.array(ParquetFileSchema) })

export type ParquetFile = z.infer<typeof ParquetFileSchema>

/**
 * Pick the Parquet shards of the split the exercises use: the default config's train split,
 * falling back to the first config/split listed.
 * @param files - Entries from the Datasets Server /parquet endpoint
 * @returns The shards of one split, in order
 */
export function pickParquetFiles(files: ParquetFile[]): ParquetFile[] {
  if (files.length === 0) return []
  const preferred = files.filter((f) => f.config === 'default' && f.split === 'train')
  if (preferred.length > 0) return preferred
  const first = files[0]
  return files.filter((f) => f.config === first.config && f.split === first.split)
}

/**
 * Page-aligned row offsets for a stratified random sample: the dataset is split into equal
 * strata and one random page is taken from each. Many datasets are sorted (Sentiment140 lists
 * every negative tweet first), so purely random pages would skew the sample.
 * @param totalRows - Rows in the dataset
 * @param count - Rows wanted in the sample
 * @param pageSize - Rows per /rows request (the API allows up to 100)
 * @param random - Source of randomness in [0, 1), injectable for tests
 * @returns Distinct offsets in ascending order
 */
export function sampleOffsets(
  totalRows: number,
  count: number,
  pageSize: number = SAMPLE_PAGE_SIZE,
  random: () => number = Math.random,
): number[] {
  const pages = Math.ceil(totalRows / pageSize)
  const wanted = Math.min(pages, Math.ceil(count / pageSize))
  const offsets: number[] = []
  for (let stratum = 0; stratum < wanted; stratum++) {
    const first = Math.floor((stratum * pages) / wanted)
    const end = Math.floor(((stratum + 1) * pages) / wanted)
    offsets.push((first + Math.floor(random() * (end - first))) * pageSize)
  }
  return offsets
}

async function fetchRowsPage(sourceId: string, offset: number, length: number): Promise<DatasetRow[]> {
  const url = new URL(`${HUGGINGFACE_DATASETS_API}/rows`)
  url.searchParams.set('dataset', sourceId)
  url.searchParams.set('config', 'default')
  url.searchParams.set('split', 'train')
  url.searchParams.set('offset', String(offset))
  url.searchParams.set('length', String(length))
  const response = await fetch(url.toString())
  if (!response.ok) throw new Error(`HuggingFace API error: ${response.status} ${response.statusText}`)
  const parsed = HuggingFaceRowsResponseSchema.parse(await response.json())
  return parsed.rows.map((r) =>
    Object.fromEntries(Object.entries(r.row).map(([k, v]) => [k, toCell(v)])),
  )
}

async function fetchSample(dataset: DatasetMeta, count: number): Promise<DatasetPayload> {
  const offsets = sampleOffsets(dataset.rows, count)
  const pages: DatasetRow[][] = []
  // A few requests at a time keeps us well inside the Datasets Server rate limits
  for (let i = 0; i < offsets.length; i += SAMPLE_CONCURRENCY) {
    const batch = offsets.slice(i, i + SAMPLE_CONCURRENCY)
    pages.push(...(await Promise.all(batch.map((o) => fetchRowsPage(dataset.sourceId, o, SAMPLE_PAGE_SIZE)))))
  }
  return { format: 'records', records: pages.flat().slice(0, count) }
}

async function fetchParquet(dataset: DatasetMeta): Promise<DatasetPayload> {
  const url = new URL(`${HUGGINGFACE_DATASETS_API}/parquet`)
  url.searchParams.set('dataset', dataset.sourceId)
  const response = await fetch(url.toString())
  if (!response.ok) throw new Error(`HuggingFace API error: ${response.status} ${response.statusText}`)
  const files = pickParquetFiles(ParquetResponseSchema.parse(await response.json()).parquet_files)
  if (files.length === 0) throw new Error(`No Parquet export is available for "${dataset.sourceId}"`)
  const total = files.reduce((sum, f) => sum + f.size, 0)
  if (total > MAX_RUN_DATASET_BYTES) {
    throw new Error(
      `"${dataset.name}" is ${(total / 1e6).toFixed(0)} MB — too large to load in the browser`,
    )
  }
  const buffers = await Promise.all(
    files.map(async (f) => {
      const res = await fetch(f.url)
      if (!res.ok) throw new Error(`Dataset download failed: ${res.status} ${res.statusText}`)
      return res.arrayBuffer()
    }),
  )
  return { format: 'parquet', files: buffers }
}

/**
 * Download what the Python runner needs to build `df`: every row as Parquet, or a random
 * sample of rows for datasets that set `sampleRows`.
 * @param dataset - The exercise dataset
 * @returns A payload for the worker
 */
export async function fetchDatasetForRun(dataset: DatasetMeta): Promise<DatasetPayload> {
  if (dataset.source !== 'huggingface') {
    throw new Error(`Dataset source "${dataset.source}" is not yet supported`)
  }
  return dataset.sampleRows ? fetchSample(dataset, dataset.sampleRows) : fetchParquet(dataset)
}
