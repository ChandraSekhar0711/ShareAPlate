'use client';

import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
import { GradientText } from '@/components/shared/GradientText';
import { SearchBar } from '@/components/shared/SearchBar';
import { StatCard } from '@/components/shared/StatCard';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';

export function ActivityManagementCard({
  imageUrl,
  title,
  metaItems = [],
  locationLine,
  counterpartyLine,
  distanceBadge = null,
  statusNode = null,
  topRightNode = null,
  nextActionText = '',
  children,
}) {
  return (
    <article className="rounded-[24px] border border-border bg-card shadow-soft overflow-hidden transition-all duration-300 hover:border-foreground/15 hover:shadow-soft-lg">
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="w-full sm:w-40 h-44 sm:h-30 rounded-[16px] overflow-hidden bg-muted shrink-0 relative">
            <ImageWithFallback
              src={imageUrl || '/images/food-homemade-pasta.jpg'}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {distanceBadge && (
              <span className="absolute top-2.5 left-2.5 inline-flex items-center px-2.5 py-0.5 rounded-full border border-border/80 bg-card/95 text-[11px] font-medium text-foreground tabular-nums backdrop-blur-xs shadow-2xs">
                {distanceBadge}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                {metaItems.length > 0 && (
                  <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
                    {metaItems.filter(Boolean).map((item, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5">
                        {idx > 0 && <span aria-hidden="true">·</span>}
                        <span>{item}</span>
                      </span>
                    ))}
                  </p>
                )}

                <h2 className="font-display text-lg font-semibold text-foreground leading-snug line-clamp-1">
                  {title}
                </h2>
              </div>

              {topRightNode && <div className="shrink-0">{topRightNode}</div>}
            </div>

            {locationLine && (
              <div className="text-xs text-muted-foreground">{locationLine}</div>
            )}

            {counterpartyLine && (
              <div className="text-xs text-muted-foreground">{counterpartyLine}</div>
            )}

            {statusNode && <div className="pt-1">{statusNode}</div>}

            {nextActionText && (
              <p className="text-xs text-muted-foreground pt-0.5">
                <span className="font-semibold text-foreground">Next step:</span>{' '}
                {nextActionText}
              </p>
            )}
          </div>
        </div>

        {children && <div className="space-y-3">{children}</div>}
      </div>
    </article>
  );
}

export function ActivityManagementLayout({
  eyebrow,
  title,
  description,
  primaryAction,
  metrics = [],
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filterTabs = [],
  activeTab,
  onTabChange,
  tabCounts = {},
  totalItemsCount = 0,
  filteredCount = 0,
  loading = false,
  loadingLabel = 'Loading items',
  emptyAllState,
  emptyFilteredState,
  visibleCount = 0,
  onShowMore,
  hasMore = false,
  remainingCount = 0,
  children,
}) {
  return (
    <div className="space-y-8">
      <header className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border/80">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
            <GradientText variant="brand">{title}</GradientText>
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            {description}
          </p>
        </div>

        {primaryAction && (
          <Button
            asChild
            size="sm"
            variant="emerald"
            className="whitespace-nowrap self-start sm:self-auto shadow-soft"
          >
            <Link href={primaryAction.href}>
              {primaryAction.icon && <primaryAction.icon className="w-3.5 h-3.5 mr-1.5" />}
              {primaryAction.label}
            </Link>
          </Button>
        )}
      </header>

      {metrics.length > 0 && (
        <section
          aria-label="Summary metrics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {metrics.map((metric) => (
            <StatCard
              key={metric.label}
              label={metric.label}
              value={metric.value}
              helper={metric.helper}
              icon={metric.icon}
            />
          ))}
        </section>
      )}

      {totalItemsCount > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <SearchBar
              value={searchQuery}
              onChange={onSearchChange}
              placeholder={searchPlaceholder}
              glow={false}
              className="flex-1"
            />
            <p className="text-xs text-muted-foreground tabular-nums shrink-0 px-1">
              Showing {Math.min(visibleCount || filteredCount, filteredCount)} of{' '}
              {filteredCount}
            </p>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label={`${title} status filters`}
          >
            {filterTabs.map((tab) => {
              const active = activeTab === tab.key;
              const count = tabCounts[tab.key] ?? 0;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.key)}
                  className={`px-4 py-2 rounded-full text-xs font-medium border transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-foreground bg-foreground text-background shadow-xs'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/20 shadow-2xs'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      active ? 'text-background/75' : 'text-muted-foreground'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {loading ? (
        <Loading label={loadingLabel} rows={3} />
      ) : totalItemsCount === 0 ? (
        emptyAllState && <EmptyState {...emptyAllState} />
      ) : filteredCount === 0 ? (
        emptyFilteredState && <EmptyState {...emptyFilteredState} />
      ) : (
        <div className="space-y-4">
          {children}

          {hasMore && onShowMore && (
            <div className="pt-2 flex justify-center">
              <Button variant="outline" size="sm" onClick={onShowMore}>
                <ChevronDown className="w-4 h-4 mr-1.5" />
                Show More ({remainingCount} remaining)
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
