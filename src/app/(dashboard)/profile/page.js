'use client';

import { GradientText } from '@/components/shared/GradientText';
import { UserProfile } from '@/features/users/components/UserProfile';

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <header className="pb-6 border-b border-border/80 space-y-1">
        <p className="text-xs font-medium text-muted-foreground">
          Workspace / Profile
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
          Member <GradientText variant="cool">profile</GradientText>
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your identity, neighborhood, and sharing preferences.
        </p>
      </header>
      <UserProfile />
    </div>
  );
}
