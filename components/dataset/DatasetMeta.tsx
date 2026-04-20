import type { DatasetMeta } from '@/lib/types'
import { DATASET_SOURCE_LABELS } from '@/lib/constants'

interface DatasetMetaDisplayProps {
  dataset: DatasetMeta
}

/**
 * Displays dataset metadata: name, source, row count, column count, size, license.
 */
export function DatasetMetaDisplay({ dataset }: DatasetMetaDisplayProps) {
  const stats = [
    { label: 'Source', value: DATASET_SOURCE_LABELS[dataset.source] },
    { label: 'Rows', value: dataset.rows.toLocaleString() },
    { label: 'Columns', value: dataset.columns.toString() },
    { label: 'Size', value: dataset.size },
    { label: 'License', value: dataset.license },
  ]

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold tracking-ui uppercase">{dataset.name}</h4>
        <a
          href={dataset.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs tracking-ui uppercase opacity-40 hover:opacity-100 underline transition-opacity"
        >
          Source ↗
        </a>
      </div>
      <p className="text-xs opacity-60 leading-relaxed">{dataset.description}</p>
      <div className="flex flex-wrap gap-4 mt-1">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex flex-col">
            <span className="text-xs tracking-ui uppercase opacity-40">{label}</span>
            <span className="text-xs font-bold">{value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
