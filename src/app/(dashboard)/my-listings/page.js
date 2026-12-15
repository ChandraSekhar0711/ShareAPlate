'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ClipboardList, PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { getCategoryLabel, LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';

export default function MyListingsPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const { listings, loading, setStatus, removeListing } = useFoodListings();

  const currentUserId = user?.uid || profile?.uid || null;

  const myListings = useMemo(() => {
    if (!currentUserId) return [];
    return listings.filter((item) => item.donorId === currentUserId);
  }, [listings, currentUserId]);

  const handleStatusChange = async (item, nextStatus) => {
    try {
      await setStatus(item.id, nextStatus);
      if (nextStatus === LISTING_STATUS.COMPLETED) {
        toast.success(`Marked "${item.title}" as completed.`);
      } else {
        toast.success(`Reopened "${item.title}".`);
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to update listing status.');
    }
  };

  const handleDelete = async (item) => {
    try {
      await removeListing(item.id);
      toast.success('Listing removed.');
    } catch (err) {
      toast.error(err?.message || 'Unable to remove listing.');
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Workspace / My Listings</p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            Manage Your Food Listings
          </h1>
        </div>
        <Button asChild size="sm" className="whitespace-nowrap self-start sm:self-auto">
          <Link href={ROUTES.DONATE}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            New Listing
          </Link>
        </Button>
      </header>

      {authLoading || loading ? (
        <Loading label="Loading your listings" rows={2} />
      ) : myListings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="You haven't posted any listings yet"
          description="Share surplus food from your kitchen or cafe to help neighbors nearby. Only listings you create appear here."
          actionLabel="Create First Listing"
          actionHref={ROUTES.DONATE}
        />
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
              <tr>
                <th className="py-3 px-4 font-medium">Food Item</th>
                <th className="py-3 px-4 font-medium">Neighborhood</th>
                <th className="py-3 px-4 font-medium text-right">Servings</th>
                <th className="py-3 px-4 font-medium">Best Before</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myListings.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {getCategoryLabel(item.category)}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">
                    {item.neighborhood || '—'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-foreground">
                    {item.servings}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground tabular-nums">
                    {formatPickupWindow(item.bestBefore)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`capitalize text-xs font-medium ${
                        item.status === LISTING_STATUS.COMPLETED
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : item.status === LISTING_STATUS.RESERVED
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-foreground'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    {item.status !== LISTING_STATUS.COMPLETED ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(item, LISTING_STATUS.COMPLETED)}
                      >
                        Mark Completed
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(item, LISTING_STATUS.AVAILABLE)}
                      >
                        Reopen
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(item)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
