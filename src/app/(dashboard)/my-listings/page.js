'use client';

import Link from 'next/link';
import { ClipboardList, PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { getCategoryLabel, LISTING_STATUS } from '@/features/food-listings/constants/foodCategories';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';

export default function MyListingsPage() {
  const { listings, loading, setStatus, removeListing } = useFoodListings();

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Workspace / My Listings</p>
          <h1 className="font-display text-3xl font-semibold text-foreground mt-1">
            Manage Food Listings
          </h1>
        </div>
        <Button asChild size="sm" className="whitespace-nowrap self-start sm:self-auto">
          <Link href={ROUTES.DONATE}>
            <PlusCircle className="w-4 h-4 mr-1.5" />
            New Listing
          </Link>
        </Button>
      </header>

      {loading ? (
        <Loading label="Loading your listings" rows={2} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No listings posted yet"
          description="Share surplus food from your kitchen or cafe to help neighbors nearby."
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
              {listings.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {getCategoryLabel(item.category)}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{item.neighborhood}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-foreground">
                    {item.servings}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground tabular-nums">
                    {formatPickupWindow(item.bestBefore)}
                  </td>
                  <td className="py-3 px-4 capitalize text-xs font-medium text-foreground">
                    {item.status}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    {item.status !== LISTING_STATUS.COMPLETED ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setStatus(item.id, LISTING_STATUS.COMPLETED);
                          toast.success(`Marked "${item.title}" as completed.`);
                        }}
                      >
                        Mark Picked Up
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setStatus(item.id, LISTING_STATUS.AVAILABLE);
                          toast.success(`Reopened "${item.title}".`);
                        }}
                      >
                        Reopen
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => {
                        removeListing(item.id);
                        toast.success('Listing removed.');
                      }}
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
