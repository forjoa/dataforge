'use client'

import { useState } from 'react'
import type { CheckResult, Language, TestCase } from '@/lib/types'

interface VerificationPanelProps {
  tests: TestCase[]
  /** Check outcomes from the last successful run, or null before any */
  results: CheckResult[] | null
  /** Checks read Python variables; other languages only get the expected outputs */
  language: Language
  isOpen: boolean
  onToggle: () => void
}

const STATUS_LABEL: Record<CheckResult['status'], string> = {
  pass: 'Pass',
  fail: 'Not yet',
  todo: 'To do',
}

function StatusBadge({ result }: { result: CheckResult | undefined }) {
  if (!result) return null
  const solid = result.status === 'pass'
  return (
    <span
      className="shrink-0 px-1.5 py-0.5 text-xs tracking-widest uppercase border"
      style={{
        fontFamily: 'var(--font-mono)',
        borderRadius: 'var(--radius)',
        borderColor: result.status === 'todo' ? 'var(--border)' : 'var(--border-strong)',
        backgroundColor: solid ? 'var(--foreground)' : 'transparent',
        color: solid
          ? 'var(--background)'
          : result.status === 'todo'
            ? 'var(--muted)'
            : 'var(--foreground)',
      }}
    >
      {solid ? '✓ ' : result.status === 'fail' ? '✗ ' : ''}
      {STATUS_LABEL[result.status]}
    </span>
  )
}

/**
 * Per-task verification: after each run every task's check is graded (pass / not yet / to do,
 * with the reason), and the expected output can be revealed for comparison.
 */
export function VerificationPanel({
  tests,
  results,
  language,
  isOpen,
  onToggle,
}: VerificationPanelProps) {
  const resultById = new Map((results ?? []).map((r) => [r.id, r]))
  const passed = (results ?? []).filter((r) => r.status === 'pass').length
  const checked = tests.filter((t) => t.check).length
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
        style={{
          fontFamily: 'var(--font-mono)',
          borderBottom: isOpen ? '1px solid var(--border)' : 'none',
        }}
        aria-expanded={isOpen}
      >
        <span>
          Verify — {tests.length} {tests.length === 1 ? 'task' : 'tasks'}
          {results ? (
            <span aria-live="polite">
              {' '}
              · {passed}/{checked} passed
              {passed === checked && checked > 0 ? ' ✓' : ''}
            </span>
          ) : (
            checked > 0 && (
              <span style={{ color: 'var(--muted)' }}>
                {language === 'python'
                  ? ' · run your code to check'
                  : ' · automatic checks grade Python answers; compare SQL results with Reveal'}
              </span>
            )
          )}
        </span>
        <span style={{ color: 'var(--muted)' }} aria-hidden>
          {isOpen ? '▲' : '▼'}
        </span>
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
                    style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}
                  >
                    {test.task}
                  </span>
                  <p className="text-xs mt-0.5" style={{ fontFamily: 'var(--font-mono)' }}>
                    {test.description}
                  </p>
                  {resultById.get(test.id)?.message && (
                    <p
                      className="text-xs mt-1"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        color: 'var(--muted)',
                      }}
                    >
                      {resultById.get(test.id)?.message}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge result={resultById.get(test.id)} />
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
