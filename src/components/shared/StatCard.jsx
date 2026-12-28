import { cn } from '@/lib/utils';

export function StatCard({
  label,
  value,
  unit = '',
  helper = '',
  description = '',
  footer = null,
  icon: Icon,
  iconClassName = '',
  className = '',
}) {
  return (
    <div
      className={cn(
        'rounded-[20px] border border-border bg-card p-5 shadow-soft flex flex-col justify-between gap-4 transition-all duration-200 hover:border-foreground/15',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <div className="flex items-baseline gap-1.5 pt-0.5">
            <span className="font-display text-3xl font-semibold tracking-tight tabular-nums text-foreground">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-medium text-muted-foreground">
                {unit}
              </span>
            )}
          </div>
        </div>
        {Icon && (
          <span
            className={cn(
              'w-9 h-9 rounded-full border border-border bg-secondary text-foreground flex items-center justify-center shrink-0',
              iconClassName
            )}
            aria-hidden="true"
          >
            <Icon className="w-4 h-4" />
          </span>
        )}
      </div>

      {(description || helper || footer) && (
        <div className="space-y-1 pt-3 border-t border-border/70">
          {description && (
            <p className="text-xs text-foreground/80">{description}</p>
          )}
          {helper && (
            <p className="text-xs text-muted-foreground truncate">{helper}</p>
          )}
          {footer}
        </div>
      )}
    </div>
  );
}
