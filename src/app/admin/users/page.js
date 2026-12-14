'use client';

import { useAdminData } from '@/features/admin/hooks/useAdminData';
import { UserManagementTable } from '@/features/admin/components/UserManagementTable';
import { Loading } from '@/components/common/Loading';

export default function AdminUsersPage() {
  const { users, loading, onToggleVerify, onToggleSuspend } = useAdminData();

  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Admin / Users</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Member Directory & Verification
        </h1>
      </header>

      {loading ? (
        <Loading label="Loading members" rows={2} />
      ) : (
        <UserManagementTable
          users={users}
          onToggleVerify={onToggleVerify}
          onToggleSuspend={onToggleSuspend}
        />
      )}
    </div>
  );
}
