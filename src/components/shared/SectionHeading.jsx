import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className = '',
  titleClassName = '',
}) {
  const isCentered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-5',
        isCentered
          ? 'items-center text-center mx-auto max-w-2xl'
          : 'sm:flex-row sm:items-end justify-between',
        className
      )}
    >
      <div className={cn('space-y-2.5', isCentered ? 'max-w-2xl' : 'max-w-xl')}>
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            'font-display text-3xl sm:text-4xl font-bold text-foreground tracking-[-0.025em] leading-[1.12]',
            titleClassName
          )}
        >
          {title}
        </h2>
        {description && (
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {action && !isCentered && (
        <div className="self-start sm:self-auto shrink-0">{action}</div>
      )}
    </div>
  );
}
