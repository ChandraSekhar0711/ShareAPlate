'use client';

export function Loading({ label = 'Loading...', rows = 3 }) {
  return (
    <div className="w-full space-y-4 py-8" role="status" aria-label={label}>
      <div className="h-6 w-48 rounded-md bg-muted animate-pulse" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="rounded-lg border border-border bg-card p-5 space-y-3"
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
