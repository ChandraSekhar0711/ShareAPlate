'use client';

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { getRoleLabel } from '@/lib/constants/roles';

export function UserManagementTable({ users = [], onToggleVerify, onToggleSuspend }) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
          <tr>
            <th className="py-3 px-4 font-medium">Member</th>
            <th className="py-3 px-4 font-medium">Role</th>
            <th className="py-3 px-4 font-medium">Neighborhood</th>
            <th className="py-3 px-4 font-medium text-right">Meals Shared</th>
            <th className="py-3 px-4 font-medium">Verification</th>
            <th className="py-3 px-4 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {users.map((member) => {
            const memberName = member.displayName || member.name || 'Community Member';
            return (
              <tr key={member.id} className="hover:bg-muted/30 transition-colors">
                <td className="py-3 px-4">
                  <p className="font-medium text-foreground">{memberName}</p>
                  <p className="text-xs text-muted-foreground">{member.email}</p>
                </td>
                <td className="py-3 px-4 text-muted-foreground">{getRoleLabel(member.role)}</td>
                <td className="py-3 px-4 text-muted-foreground">{member.neighborhood}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-foreground">
                  {member.mealsShared}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`text-xs font-medium ${
                      member.status === 'suspended'
                        ? 'text-destructive'
                        : member.verified
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {member.status === 'suspended'
                      ? 'Suspended'
                      : member.verified
                        ? 'Verified'
                        : 'Pending'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      onToggleVerify(member.id);
                      toast.success(`Updated verification for ${memberName}`);
                    }}
                  >
                    {member.verified ? 'Unverify' : 'Verify'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      onToggleSuspend(member.id);
                      toast.success(`Updated account status for ${memberName}`);
                    }}
                  >
                    {member.status === 'active' ? 'Suspend' : 'Restore'}
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
