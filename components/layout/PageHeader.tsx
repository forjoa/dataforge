interface PageHeaderProps {
  title: string
  description?: string
  children?: React.ReactNode
}

/**
 * Reusable page header with Bebas Neue title and optional description + slot for actions.
 */
export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div
      className="border-b px-6 py-8"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-5xl tracking-display">{title}</h1>
            {description && (
              <p className="mt-2 text-sm opacity-60 max-w-xl">{description}</p>
            )}
          </div>
          {children && <div className="flex items-center gap-3">{children}</div>}
        </div>
      </div>
    </div>
  )
}
