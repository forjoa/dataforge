import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { HintList } from './HintList'

interface ExerciseStatementProps {
  statement: string
  /** Progressive hints, revealed one at a time below the statement */
  hints?: string[]
}

/**
 * Renders the exercise statement Markdown with custom styled prose.
 * Uses react-markdown + remark-gfm for tables and task lists.
 */
export function ExerciseStatement({ statement, hints = [] }: ExerciseStatementProps) {
  return (
    <div className="prose-dataforge overflow-y-auto h-full px-6 py-5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2 className="font-display text-3xl tracking-display mb-4">{children}</h2>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-2xl tracking-display mb-3 mt-6">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xs font-bold tracking-ui uppercase mb-2 mt-5 opacity-80">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-sm leading-relaxed mb-3 opacity-80">{children}</p>
          ),
          code: ({ children, className }) => {
            const isBlock = className?.startsWith('language-')
            if (isBlock) {
              return (
                <code
                  className="block text-xs p-3 mb-3 overflow-x-auto"
                  style={{
                    backgroundColor: 'var(--muted-bg)',
                    borderRadius: 'var(--radius)',
                    borderLeft: '2px solid var(--foreground)',
                  }}
                >
                  {children}
                </code>
              )
            }
            return (
              <code
                className="text-xs px-1 py-0.5"
                style={{
                  backgroundColor: 'var(--muted-bg)',
                  borderRadius: 'var(--radius)',
                }}
              >
                {children}
              </code>
            )
          },
          ul: ({ children }) => (
            <ul className="text-sm mb-3 pl-4 space-y-1 list-disc opacity-80">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="text-sm mb-3 pl-4 space-y-1 list-decimal opacity-80">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => <strong className="font-bold opacity-100">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          table: ({ children }) => (
            <div className="overflow-x-auto mb-3">
              <table className="text-xs border-collapse w-full">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th
              className="text-left px-3 py-2 text-xs tracking-ui uppercase font-bold"
              style={{ borderBottom: '2px solid var(--foreground)' }}
            >
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td
              className="px-3 py-2 text-xs opacity-80"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              {children}
            </td>
          ),
        }}
      >
        {statement}
      </ReactMarkdown>
      <HintList hints={hints} />
    </div>
  )
}
