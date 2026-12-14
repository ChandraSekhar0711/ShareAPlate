'use client';

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { formatRelativeTime } from '@/lib/utils/dateUtils';
import { EmptyState } from '@/components/common/EmptyState';
import { ShieldCheck } from 'lucide-react';

export function ReportsQueue({ reports = [], onResolve }) {
  if (!reports.length) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No community reports"
        description="All neighborhood food listings and exchanges are currently in good standing."
      />
    );
  }

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
      {reports.map((report) => (
        <div
          key={report.id}
          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="capitalize">{report.targetType} report</span>
              <span aria-hidden="true">·</span>
              <span>Reported by {report.reporter}</span>
              <span aria-hidden="true">·</span>
              <span>{formatRelativeTime(report.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-medium capitalize ${
                  report.status === 'open'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {report.status}
              </span>
            </div>
            <h3 className="text-sm font-semibold text-foreground">{report.targetTitle}</h3>
            <p className="text-sm text-muted-foreground">{report.reason}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {report.status === 'open' ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onResolve(report.id, 'dismissed');
                    toast.success('Report dismissed.');
                  }}
                >
                  Dismiss
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onResolve(report.id, 'resolved');
                    toast.success('Report marked as resolved.');
                  }}
                >
                  Resolve
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onResolve(report.id, 'open')}
              >
                Reopen
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
