import { cn } from '@/lib/utils';

export function GradientBorder({
  children,
  glow = false,
  radiusClass = 'rounded-[24px]',
  innerClassName = '',
  className = '',
}) {
  return (
    <div className={cn('relative', className)}>
      {glow && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute -inset-2 opacity-40 dark:opacity-35 blur-2xl bg-gradient-brand transition-opacity duration-300',
            radiusClass
          )}
        />
      )}
      <div
        className={cn(
          'relative p-[1.5px] bg-gradient-brand shadow-soft',
          radiusClass
        )}
      >
        <div
          className={cn(
            'bg-card text-card-foreground h-full w-full',
            radiusClass === 'rounded-[24px]'
              ? 'rounded-[22.5px]'
              : radiusClass === 'rounded-2xl'
                ? 'rounded-[14.5px]'
                : radiusClass === 'rounded-full'
                  ? 'rounded-full'
                  : 'rounded-[calc(1rem-1.5px)]',
            innerClassName
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
