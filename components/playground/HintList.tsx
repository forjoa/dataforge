'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'

interface HintListProps {
  hints: string[]
}

/**
 * Progressive hints: nothing is shown until asked, then one hint at a time, so a learner
 * gets the smallest nudge that unblocks them.
 */
export function HintList({ hints }: HintListProps) {
  const [shown, setShown] = useState(0)
  if (hints.length === 0) return null

  return (
    <section
      className="mt-6 border-t pt-4"
      style={{ borderColor: 'var(--border)' }}
      aria-label="Hints"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold tracking-ui uppercase">
          Hints · {shown}/{hints.length}
        </h3>
        {shown < hints.length && (
          <button
            onClick={() => setShown((n) => n + 1)}
            className="px-2 py-0.5 text-xs tracking-ui uppercase border transition-colors hover:bg-foreground hover:text-background"
            style={{ borderRadius: 'var(--radius)', borderColor: 'var(--border-strong)' }}
          >
            {shown === 0 ? 'Show a hint' : 'Next hint'}
          </button>
        )}
      </div>
      <ol className="flex flex-col gap-2">
        {hints.slice(0, shown).map((hint, index) => (
          <li
            key={index}
            className="text-sm leading-relaxed pl-3 border-l-2"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <ReactMarkdown
              components={{
                p: ({ children }) => <p>{children}</p>,
                code: ({ children }) => (
                  <code
                    className="text-xs px-1 py-0.5"
                    style={{ backgroundColor: 'var(--muted-bg)', borderRadius: 'var(--radius)' }}
                  >
                    {children}
                  </code>
                ),
              }}
            >
              {hint}
            </ReactMarkdown>
          </li>
        ))}
      </ol>
    </section>
  )
}
