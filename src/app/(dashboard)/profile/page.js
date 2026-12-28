'use client';

import { GradientText } from '@/components/shared/GradientText';
import { UserProfile } from '@/features/users/components/UserProfile';

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <header className="pb-6 border-b border-border/80 space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Workspace / Profile
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
          Member <GradientText variant="brand">profile</GradientText>
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Manage your identity, neighborhood, community ratings, and sharing preferences.
        </p>
      </header>
      <UserProfile />
    </div>
  );
}
