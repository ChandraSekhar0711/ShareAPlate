'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ROUTES } from '@/lib/constants/routes';
import { useAdminData } from '@/features/admin/hooks/useAdminData';
import { AdminStatsGrid } from '@/features/admin/components/AdminStatsGrid';
import { ReportsQueue } from '@/features/admin/components/ReportsQueue';
import { Loading } from '@/components/common/Loading';

export default function AdminOverviewPage() {
  const { users, listings, reports, loading, onResolveReport } = useAdminData();

  if (loading) {
    return <Loading label="Loading admin console" rows={2} />;
  }

  return (
    <div className="space-y-8">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Admin / Overview</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Platform Moderation Console
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review member verification requests, active food safety listings, and community reports.
        </p>
      </header>

      <AdminStatsGrid users={users} listings={listings} reports={reports} />

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Reports Queue</h2>
          <Link
            href={ROUTES.ADMIN_REPORTS}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <span>All reports</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <ReportsQueue reports={reports} onResolve={onResolveReport} />
      </section>
    </div>
  );
}
