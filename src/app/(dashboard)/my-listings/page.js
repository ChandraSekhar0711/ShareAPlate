'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Navigation,
  PlusCircle,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import {
  getCategoryLabel,
  getListingStatusLabel,
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { buildExternalDirectionsUrl } from '@/features/discovery/utils/externalMapsUrl';
import { formatPickupWindow } from '@/lib/utils/dateUtils';
import { Loading } from '@/components/common/Loading';
import { EmptyState } from '@/components/common/EmptyState';

export default function MyListingsPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const { listings, loading, removeListing } = useFoodListings();
  const { donorReservations, confirmPickup, cancelClaim } = useReservations();
  const [busyId, setBusyId] = useState(null);
  const [lastConfirmed, setLastConfirmed] = useState(null);

  const currentUserId = user?.uid || profile?.uid || null;

  const myListings = useMemo(() => {
    if (!currentUserId) return [];
    return listings.filter((item) => item.donorId === currentUserId);
  }, [listings, currentUserId]);

  const findReservationForListing = (listing) => {
    return (
      donorReservations.find(
        (res) =>
          res.id === listing.activeReservationId ||
          (res.listingId === listing.id &&
            res.status !== RESERVATION_STATUS.CANCELLED)
      ) || null
    );
  };

  const handleConfirmPickup = async (item) => {
    setBusyId(item.id);
    try {
      const matchedRes = findReservationForListing(item);
      const result = await confirmPickup({
        reservationId: matchedRes?.id || item.activeReservationId || null,
        listingId: item.id,
      });
      setLastConfirmed({
        title: item.title,
        directionsUrl: buildExternalDirectionsUrl({
          coordinates: result.coordinates || item.coordinates,
          pickupAddress: result.pickupAddress || item.pickupAddress,
          neighborhood: result.neighborhood || item.neighborhood,
        }),
      });
      toast.success(
        `Pickup confirmed for "${item.title}"! Status is now onDelivery.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to confirm pickup right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeclineClaim = async (item) => {
    setBusyId(item.id);
    try {
      const matchedRes = findReservationForListing(item);
      await cancelClaim({
        reservationId: matchedRes?.id || item.activeReservationId || null,
        listingId: item.id,
      });
      toast.success(`Claim declined. "${item.title}" is Available again.`);
    } catch (err) {
      toast.error(err?.message || 'Unable to decline claim right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item) => {
    setBusyId(item.id);
    try {
      await removeListing(item.id);
      toast.success('Listing removed.');
    } catch (err) {
      toast.error(err?.message || 'Unable to remove listing.');
    } finally {
      setBusyId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case LISTING_STATUS.AVAILABLE:
        return 'text-emerald-600 dark:text-emerald-400';
      case LISTING_STATUS.RESERVED:
        return 'text-amber-600 dark:text-amber-400';
      case LISTING_STATUS.ON_DELIVERY:
        return 'text-sky-600 dark:text-sky-400';
      case LISTING_STATUS.DELIVERED:
      case LISTING_STATUS.COMPLETED:
        return 'text-emerald-600 dark:text-emerald-400';
      default:
        return 'text-foreground';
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

      {lastConfirmed && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Truck className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>Pickup confirmed — &ldquo;{lastConfirmed.title}&rdquo; is now onDelivery</span>
            </p>
            <p className="text-xs text-muted-foreground">
              Navigate to the pickup location using Google Maps. Status will automatically change to Delivered once the claimant marks it Completed.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button asChild size="sm">
              <a
                href={lastConfirmed.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation className="w-3.5 h-3.5 mr-1.5" />
                Get Directions
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setLastConfirmed(null)}
            >
              Dismiss
            </Button>
          </div>
        </div>
      )}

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
                <th className="py-3 px-4 font-medium">Pickup Details</th>
                <th className="py-3 px-4 font-medium text-right">Servings</th>
                <th className="py-3 px-4 font-medium">Best Before</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myListings.map((item) => {
                const matchedRes = findReservationForListing(item);
                const claimantName = item.claimedByName || matchedRes?.claimantName || '';
                const pickupCode = item.pickupCode || matchedRes?.pickupCode || '';
                const isBusy = busyId === item.id;
                const directionsUrl = buildExternalDirectionsUrl({
                  coordinates: item.coordinates,
                  pickupAddress: item.pickupAddress,
                  neighborhood: item.neighborhood,
                });

                return (
                  <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-4">
                      <p className="font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {getCategoryLabel(item.category)}
                      </p>
                      {claimantName &&
                        (item.status === LISTING_STATUS.RESERVED ||
                          item.status === LISTING_STATUS.ON_DELIVERY ||
                          item.status === LISTING_STATUS.DELIVERED) && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Claimed by <span className="text-foreground font-medium">{claimantName}</span>
                            {pickupCode ? ` · Code ${pickupCode}` : ''}
                          </p>
                        )}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      <p className="text-foreground text-xs font-medium">
                        {item.neighborhood || '—'}
                      </p>
                      {item.pickupAddress && (
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {item.pickupAddress}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-foreground">
                      {item.servings}
                    </td>
                    <td className="py-3 px-4 text-xs text-muted-foreground tabular-nums">
                      {formatPickupWindow(item.bestBefore)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-semibold ${getStatusColor(item.status)}`}>
                        {item.status === LISTING_STATUS.COMPLETED
                          ? 'Delivered'
                          : getListingStatusLabel(item.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {item.status === LISTING_STATUS.RESERVED && (
                          <>
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleConfirmPickup(item)}
                            >
                              {isBusy ? 'Confirming...' : 'Confirm Pickup'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => handleDeclineClaim(item)}
                            >
                              Decline
                            </Button>
                          </>
                        )}

                        {item.status === LISTING_STATUS.ON_DELIVERY && (
                          <>
                            <Button asChild size="sm" variant="secondary">
                              <a
                                href={directionsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Navigation className="w-3.5 h-3.5 mr-1.5" />
                                Get Directions
                                <ExternalLink className="w-3 h-3 ml-1" />
                              </a>
                            </Button>
                            <span className="text-[11px] text-muted-foreground">
                              Awaiting claimant completion
                            </span>
                          </>
                        )}

                        {(item.status === LISTING_STATUS.DELIVERED ||
                          item.status === LISTING_STATUS.COMPLETED) && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Delivered
                          </span>
                        )}

                        {item.status === LISTING_STATUS.AVAILABLE && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isBusy}
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(item)}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
