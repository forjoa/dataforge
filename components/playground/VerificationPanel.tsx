'use client'

import { useState } from 'react'
import type { TestCase } from '@/lib/types'

interface VerificationPanelProps {
  tests: TestCase[]
  isOpen: boolean
  onToggle: () => void
}

export function VerificationPanel({ tests, isOpen, onToggle }: VerificationPanelProps) {
  // each test case has its own reveal state
  const [revealed, setRevealed] = useState<Set<string>>(new Set())

  function toggleReveal(id: string): void {
    setRevealed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="shrink-0 border-t" style={{ borderColor: 'var(--border)' }}>
      {/* Header / toggle */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2 text-xs tracking-widest uppercase transition-colors hover:bg-zinc-50"
        style={{ fontFamily: 'var(--font-mono)', borderBottom: isOpen ? '1px solid var(--border)' : 'none' }}
        aria-expanded={isOpen}
      >
        <span>Verify — {tests.length} {tests.length === 1 ? 'test' : 'tests'}</span>
        <span style={{ opacity: 0.5 }}>{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="overflow-y-auto" style={{ maxHeight: '280px' }}>
          {tests.map((test) => (
            <div
              key={test.id}
              className="px-4 py-3 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-start justify-between gap-3 mb-1">
                <div>
                  <span
                    className="text-xs tracking-widest uppercase"
                    style={{ fontFamily: 'var(--font-mono)', opacity: 0.5 }}
                  >
                    {test.task}
                  </span>
                  <p className="text-xs mt-0.5" style={{ fontFamily: 'var(--font-mono)' }}>
                    {test.description}
                  </p>
                </div>
                <button
                  onClick={() => toggleReveal(test.id)}
                  className="shrink-0 px-2 py-0.5 text-xs tracking-widest uppercase border transition-colors hover:bg-foreground hover:text-background"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    borderColor: 'var(--border)',
                    borderRadius: 'var(--radius)',
                  }}
                >
                  {revealed.has(test.id) ? 'Hide' : 'Reveal'}
                </button>
              </div>

              {revealed.has(test.id) && (
                <pre
                  className="mt-2 p-3 text-xs overflow-x-auto"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    backgroundColor: 'var(--muted-bg)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)',
                    whiteSpace: 'pre',
                    lineHeight: 1.6,
                  }}
                >
                  {test.expectedOutput}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
