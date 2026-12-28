'use client';

import { ArrowUp, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GradientBorder } from './GradientBorder';

export function SearchBar({
  value = '',
  onChange,
  onSubmit,
  placeholder = 'Search meals, bakeries, produce, or neighborhoods...',
  glow = true,
  large = false,
  footer = null,
  submitLabel = 'Search',
  className = '',
  inputProps = {},
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <form onSubmit={handleFormSubmit} className={cn('w-full', className)}>
      <GradientBorder
        glow={glow}
        radiusClass={large ? 'rounded-[24px]' : 'rounded-[18px]'}
        innerClassName={cn(
          'transition-shadow',
          large ? 'p-4 sm:p-5 space-y-4' : 'px-3.5 py-2 flex items-center gap-2.5'
        )}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Search
            className={cn(
              'text-muted-foreground shrink-0',
              large ? 'w-5 h-5' : 'w-4 h-4'
            )}
            aria-hidden="true"
          />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange && onChange(e.target.value)}
            placeholder={placeholder}
            className={cn(
              'w-full min-w-0 bg-transparent text-foreground placeholder:text-muted-foreground outline-none',
              large ? 'text-base sm:text-[17px] py-1' : 'text-sm py-1.5'
            )}
            {...inputProps}
          />
          {value && onChange && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          {!large && onSubmit && (
            <button
              type="submit"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand-purple/15 text-brand-purple hover:bg-brand-purple/25 transition-colors shrink-0 cursor-pointer"
              aria-label={submitLabel}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </div>

        {large && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">{footer}</div>
            {onSubmit && (
              <button
                type="submit"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-[#3B82F6] via-[#8B5CF6] to-[#A855F7] text-white shadow-sm hover:opacity-90 active:scale-95 transition-all shrink-0 cursor-pointer"
                aria-label={submitLabel}
              >
                <ArrowUp className="w-4 h-4" strokeWidth={2.2} />
              </button>
            )}
          </div>
        )}
      </GradientBorder>
    </form>
  );
}
