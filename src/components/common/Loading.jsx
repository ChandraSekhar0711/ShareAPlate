'use client';

export function Loading({ label = 'Loading...', rows = 3, variant = 'default' }) {
  if (variant === 'dashboard') {
    return (
      <div className="w-full space-y-8" role="status" aria-label={label}>
        {/* Header skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-2.5">
            <div className="h-3.5 w-32 rounded bg-muted animate-pulse" />
            <div className="h-8 w-64 rounded-md bg-muted animate-pulse" />
            <div className="h-3.5 w-80 max-w-full rounded bg-muted animate-pulse" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-28 rounded-md bg-muted animate-pulse" />
            <div className="h-9 w-32 rounded-md bg-muted animate-pulse" />
          </div>
        </div>

        {/* 4 KPI cards skeleton */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-border bg-card p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="h-3.5 w-28 rounded bg-muted animate-pulse" />
                  <div className="h-8 w-20 rounded bg-muted animate-pulse" />
                </div>
                <div className="w-9 h-9 rounded-lg bg-muted animate-pulse" />
              </div>
              <div className="pt-3 border-t border-border/60 space-y-1.5">
                <div className="h-3 w-40 rounded bg-muted animate-pulse" />
                <div className="h-3 w-28 rounded bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        {/* Activity section skeletons */}
        {Array.from({ length: 2 }).map((_, sectionIdx) => (
          <div key={sectionIdx} className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-1.5">
                <div className="h-5 w-52 rounded bg-muted animate-pulse" />
                <div className="h-3 w-72 max-w-full rounded bg-muted animate-pulse" />
              </div>
              <div className="h-4 w-24 rounded bg-muted animate-pulse" />
            </div>
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div className="h-4 w-2/5 rounded bg-muted animate-pulse" />
              <div className="h-3 w-3/5 rounded bg-muted animate-pulse" />
              <div className="h-2 w-64 rounded-full bg-muted animate-pulse" />
            </div>
          </div>
        ))}

        {/* Nearby listings skeleton */}
        <div className="grid md:grid-cols-3 gap-5">
          {Array.from({ length: rows }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <div className="h-44 w-full bg-muted animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
                <div className="h-3 w-full rounded bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 py-8" role="status" aria-label={label}>
      <div className="h-6 w-48 rounded-md bg-muted animate-pulse" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-border bg-card p-5 space-y-3"
          >
            <div className="h-36 w-full rounded-md bg-muted animate-pulse" />
            <div className="h-4 w-3/4 rounded bg-muted animate-pulse" />
            <div className="h-3 w-1/2 rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
