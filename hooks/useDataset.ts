'use client'

import { useState, useEffect } from 'react'
import type { DatasetMeta, DatasetPreviewState } from '@/lib/types'
import { fetchDatasetRows } from '@/lib/datasets'
import { DATASET_PREVIEW_ROWS } from '@/lib/constants'

interface UseDatasetReturn {
  data: DatasetPreviewState | null
  isLoading: boolean
  error: string | null
}

/**
 * Hook for fetching dataset preview rows.
 * Re-fetches whenever the dataset identity (sourceId) changes.
 */
export function useDataset(dataset: DatasetMeta | null): UseDatasetReturn {
  const [data, setData] = useState<DatasetPreviewState | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!dataset) return

    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)
      setData(null)

      try {
        // dataset is checked non-null above — safe to assert here
        const preview = await fetchDatasetRows(dataset!, DATASET_PREVIEW_ROWS)
        if (!cancelled) {
          setData(preview)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load dataset')
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  // Re-fetch only when the dataset source changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset?.sourceId])

  return { data, isLoading, error }
}
