import { z } from 'zod'
import type { DatasetMeta, DatasetPreviewState } from './types'
import { HUGGINGFACE_DATASETS_API, DATASET_PREVIEW_ROWS } from './constants'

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
      Object.entries(r.row).map(([k, v]) => [
        k,
        v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
          ? v
          : String(v),
      ]),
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
