import { describe, expect, it } from 'vitest'
import { pickParquetFiles, sampleOffsets, type ParquetFile } from './datasets'

const file = (config: string, split: string, n = 0): ParquetFile => ({
  config,
  split,
  url: `https://hf.example/${config}/${split}/${n}.parquet`,
  size: 1,
})

describe('pickParquetFiles', () => {
  it('prefers every shard of default/train, in order', () => {
    const picked = pickParquetFiles([file('default', 'test'), file('default', 'train', 0), file('default', 'train', 1)])
    expect(picked.map((f) => f.url)).toEqual([
      'https://hf.example/default/train/0.parquet',
      'https://hf.example/default/train/1.parquet',
    ])
  })

  it('falls back to the first config/split listed', () => {
    expect(pickParquetFiles([file('red', 'full'), file('white', 'full')]).map((f) => f.config)).toEqual(['red'])
  })

  it('handles datasets without a Parquet export', () => {
    expect(pickParquetFiles([])).toEqual([])
  })
})

describe('sampleOffsets', () => {
  it('returns distinct, sorted, page-aligned offsets inside the dataset', () => {
    const offsets = sampleOffsets(1_600_000, 5000, 100)
    expect(offsets).toHaveLength(50)
    expect(new Set(offsets).size).toBe(50)
    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets)
    expect(offsets.every((o) => o % 100 === 0 && o >= 0 && o < 1_600_000)).toBe(true)
  })

  it('never asks for more pages than exist', () => {
    expect(sampleOffsets(250, 5000, 100)).toEqual([0, 100, 200])
  })

  it('takes one page from each equal stratum, so sorted datasets stay balanced', () => {
    // 10 pages, 2 wanted → strata [0,5) and [5,10)
    expect(sampleOffsets(1000, 200, 100, () => 0)).toEqual([0, 500])
    expect(sampleOffsets(1000, 200, 100, () => 0.99)).toEqual([400, 900])
    // A dataset sorted into two halves gets exactly half its pages from each
    const offsets = sampleOffsets(1_600_000, 5000, 100)
    expect(offsets.filter((o) => o < 800_000)).toHaveLength(25)
  })
})
