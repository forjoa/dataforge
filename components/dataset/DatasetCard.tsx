'use client'

import { useState } from 'react'
import type { DatasetMeta, DatasetPreviewState } from '@/lib/types'
import { DatasetMetaDisplay } from './DatasetMeta'
import { useDataset } from '@/hooks/useDataset'

interface DatasetCardProps {
  dataset: DatasetMeta
}

/**
 * Collapsible card showing dataset metadata and a preview of the first rows.
 * Fetches rows on mount via useDataset hook.
 */
export function DatasetCard({ dataset }: DatasetCardProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const { data, isLoading, error } = useDataset(dataset)

  return (
    <div
      className="border"
      style={{ borderRadius: 'var(--radius-lg)', borderColor: 'var(--border)' }}
    >
      {/* Header — clickable to collapse/expand */}
      <button
        onClick={() => setIsExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left border-b transition-colors hover:bg-muted-bg"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--muted-bg)' }}
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} dataset preview`}
      >
        <span className="text-xs font-bold tracking-ui uppercase">Dataset Preview</span>
        <span className="text-xs opacity-40">{isExpanded ? '▲' : '▼'}</span>
      </button>

      {isExpanded && (
        <div className="p-4 flex flex-col gap-4">
          <DatasetMetaDisplay dataset={dataset} />
          <DatasetTable data={data} isLoading={isLoading} error={error} datasetUrl={dataset.url} />
        </div>
      )}
    </div>
  )
}

interface DatasetTableProps {
  data: DatasetPreviewState | null
  isLoading: boolean
  error: string | null
  datasetUrl: string
}

/**
 * Scrollable table of dataset rows.
 * Handles loading skeleton, error state, and empty state.
 */
function DatasetTable({ data, isLoading, error, datasetUrl }: DatasetTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-2" aria-label="Loading dataset...">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-6 animate-pulse"
            style={{ backgroundColor: 'var(--muted-bg)', borderRadius: 'var(--radius)' }}
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div
        className="p-4 border text-xs"
        style={{ borderRadius: 'var(--radius)', borderColor: 'var(--border)' }}
      >
        <p className="font-bold tracking-ui uppercase mb-1">Failed to load dataset</p>
        <p className="opacity-60 mb-2">{error}</p>
        <a
          href={datasetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline opacity-60 hover:opacity-100 transition-opacity"
        >
          View dataset source ↗
        </a>
      </div>
    )
  }

  if (!data || data.rows.length === 0) {
    return (
      <p className="text-xs opacity-40 tracking-ui uppercase">No preview available</p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="text-xs w-full border-collapse">
        <thead>
          <tr style={{ borderBottom: `1px solid var(--border)` }}>
            {data.columns.map((col) => (
              <th
                key={col}
                className="text-left px-3 py-2 tracking-ui uppercase opacity-60 font-bold whitespace-nowrap"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row, i) => (
            <tr
              key={i}
              style={{
                borderBottom: '1px solid var(--border)',
                backgroundColor: i % 2 === 0 ? 'transparent' : 'var(--muted-bg)',
              }}
            >
              {data.columns.map((col) => (
                <td key={col} className="px-3 py-1.5 whitespace-nowrap opacity-80">
                  {row[col] === null ? (
                    <span className="opacity-30">null</span>
                  ) : (
                    String(row[col])
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs opacity-40 mt-2 tracking-ui">
        Showing {data.rows.length} of {data.totalRows.toLocaleString()} rows
      </p>
    </div>
  )
}
