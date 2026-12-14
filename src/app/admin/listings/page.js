'use client';

import { useAdminData } from '@/features/admin/hooks/useAdminData';
import { ListingsModerationTable } from '@/features/admin/components/ListingsModerationTable';
import { Loading } from '@/components/common/Loading';

export default function AdminListingsPage() {
  const { listings, loading, setListingStatus, removeListing } = useAdminData();

  return (
    <div className="space-y-6">
      <header className="pb-6 border-b border-border">
        <p className="text-xs font-medium text-muted-foreground">Admin / Listings</p>
        <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
          Food Listings Moderation
        </h1>
      </header>

      {loading ? (
        <Loading label="Loading listings" rows={2} />
      ) : (
        <ListingsModerationTable
          listings={listings}
          onSetStatus={setListingStatus}
          onDelete={removeListing}
        />
      )}
    </div>
  );
}
