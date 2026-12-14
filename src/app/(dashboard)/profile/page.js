'use client';

import { UserProfile } from '@/features/users/components/UserProfile';

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Workspace / Profile</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Member Profile
        </h1>
      </header>
      <UserProfile />
    </div>
  );
}
