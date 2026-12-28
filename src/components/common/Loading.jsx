'use client';

export function Loading({ label = 'Loading...', rows = 3, variant = 'default' }) {
  if (variant === 'dashboard') {
    return (
      <div className="w-full space-y-8" role="status" aria-label={label}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-2.5">
            <div className="h-3 w-28 rounded-full bg-muted animate-pulse" />
            <div className="h-8 w-64 rounded-xl bg-muted animate-pulse" />
            <div className="h-3.5 w-80 max-w-full rounded-full bg-muted animate-pulse" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-28 rounded-full bg-muted animate-pulse" />
            <div className="h-9 w-32 rounded-full bg-muted animate-pulse" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-[20px] border border-border bg-card p-5 space-y-4 shadow-soft"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded-full bg-muted animate-pulse" />
                  <div className="h-8 w-20 rounded-xl bg-muted animate-pulse" />
                </div>
                <div className="w-9 h-9 rounded-full bg-muted animate-pulse" />
              </div>
              <div className="pt-3 border-t border-border/60 space-y-1.5">
                <div className="h-3 w-40 rounded-full bg-muted animate-pulse" />
                <div className="h-3 w-28 rounded-full bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {Array.from({ length: 2 }).map((_, sectionIdx) => (
            <div
              key={sectionIdx}
              className="rounded-[20px] border border-border bg-card p-6 space-y-4 shadow-soft"
            >
              <div className="h-4 w-2/5 rounded-full bg-muted animate-pulse" />
              <div className="h-20 w-full rounded-2xl bg-muted animate-pulse" />
              <div className="h-3 w-3/5 rounded-full bg-muted animate-pulse" />
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {Array.from({ length: rows }).map((_, index) => (
            <div
              key={index}
              className="rounded-[20px] border border-border bg-card overflow-hidden shadow-soft"
            >
              <div className="h-44 w-full bg-muted animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-1/2 rounded-full bg-muted animate-pulse" />
                <div className="h-4 w-3/4 rounded-full bg-muted animate-pulse" />
                <div className="h-3 w-full rounded-full bg-muted animate-pulse" />
              </div>
            </div>
          ))}
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 py-6" role="status" aria-label={label}>
      <div className="h-5 w-44 rounded-full bg-muted animate-pulse" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="rounded-[20px] border border-border bg-card overflow-hidden shadow-soft"
          >
            <div className="h-40 w-full bg-muted animate-pulse" />
            <div className="p-5 space-y-3">
              <div className="h-3.5 w-3/4 rounded-full bg-muted animate-pulse" />
              <div className="h-3 w-1/2 rounded-full bg-muted animate-pulse" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export const LoadingSkeleton = Loading;
