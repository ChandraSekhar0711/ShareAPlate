'use client';

import Link from 'next/link';
import { ChevronDown, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ImageWithFallback } from '@/assets/ImageWithFallback';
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
    <article className="rounded-xl border border-border bg-card shadow-xs overflow-hidden transition-colors hover:border-foreground/20">
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full sm:w-36 h-44 sm:h-28 rounded-lg overflow-hidden bg-muted border border-border shrink-0 relative">
            <ImageWithFallback
              src={imageUrl || '/images/food-homemade-pasta.jpg'}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {distanceBadge && (
              <span className="absolute top-2 left-2 inline-flex items-center px-2 py-0.5 rounded-md border border-border/80 bg-background/95 text-[11px] font-medium text-foreground tabular-nums backdrop-blur-xs">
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

                <h2 className="text-base font-semibold text-foreground leading-snug line-clamp-1">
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
                <span className="font-medium text-foreground">Next step:</span>{' '}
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
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{eyebrow}</p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>

        {primaryAction && (
          <Button asChild size="sm" className="whitespace-nowrap self-start sm:self-auto">
            <Link href={primaryAction.href}>
              {primaryAction.icon && <primaryAction.icon className="w-4 h-4 mr-1.5" />}
              {primaryAction.label}
            </Link>
          </Button>
        )}
      </header>

      {/* Summary metric cards */}
      {metrics.length > 0 && (
        <section
          aria-label="Summary metrics"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <div
                key={metric.label}
                className="rounded-xl border border-border bg-card p-4 shadow-xs flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {metric.label}
                  </span>
                  {Icon && (
                    <span className="w-7 h-7 rounded-lg bg-muted/80 border border-border/70 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-display text-2xl font-semibold text-foreground tabular-nums">
                    {metric.value}
                  </p>
                  {metric.helper && (
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                      {metric.helper}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Search bar + status filter tabs */}
      {totalItemsCount > 0 && (
        <section className="rounded-xl border border-border bg-card p-4 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="pl-9 pr-9 bg-input-background"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground tabular-nums shrink-0">
              Showing {Math.min(visibleCount || filteredCount, filteredCount)} of{' '}
              {filteredCount}
            </p>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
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
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
                      active ? 'text-primary-foreground/80' : 'text-muted-foreground'
                    }`}
                  >
                    ({count})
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
