'use client';

import { useAdminData } from '@/features/admin/hooks/useAdminData';
import { ReportsQueue } from '@/features/admin/components/ReportsQueue';
import { Loading } from '@/components/common/Loading';

export default function AdminReportsPage() {
  const { reports, loading, onResolveReport } = useAdminData();

  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Admin / Reports</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Community Safety Reports
        </h1>
      </header>

      {loading ? (
        <Loading label="Loading reports" rows={2} />
      ) : (
        <ReportsQueue reports={reports} onResolve={onResolveReport} />
      )}
    </div>
  );
}
