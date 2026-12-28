'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  Hourglass,
  KeyRound,
  MapPin,
  PackageCheck,
  Pencil,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDonorListings } from '@/features/food-listings/hooks/useFoodListings';
import { useReservations } from '@/features/reservations/hooks/useReservations';
import { isReservationExpired } from '@/features/reservations/services/reservationService';
import {
  buildRatingDocId,
  subscribeRatingsAuthoredByUser,
} from '@/features/reservations/services/ratingService';
import {
  getCategoryLabel,
  isListingDelivered,
  isListingReadyForPickup,
  isReservationTerminal,
  LISTING_STATUS,
  RESERVATION_STATUS,
} from '@/features/food-listings/constants/foodCategories';
import { isListingExpired } from '@/features/food-listings/utils/listingExpiry';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmationDialog } from '@/components/shared/ConfirmationDialog';
import { FoodDetails } from '@/features/food-listings/components/FoodDetails';
import { EditListingDialog } from '@/features/food-listings/components/EditListingDialog';
import { ReservationStatus } from '@/features/reservations/components/ReservationStatus';
import { PickupNotesPanel } from '@/features/reservations/components/PickupNotesPanel';
import { PickupRatingModal } from '@/features/reservations/components/PickupRatingModal';
import {
  ActivityManagementCard,
  ActivityManagementLayout,
} from '@/features/reservations/components/ActivityManagementLayout';
import { formatPickupWindow, formatRelativeTime } from '@/lib/utils/dateUtils';

const PAGE_SIZE = 8;

const FILTER_TABS = [
  { key: 'all', label: 'All Listings' },
  { key: 'available', label: 'Available' },
  { key: 'pending', label: 'Pending Requests' },
  { key: 'accepted', label: 'Ready for Pickup' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'expired', label: 'Expired' },
  { key: 'delivered', label: 'Delivered' },
];

export default function MyListingsPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const currentUserId = user?.uid || profile?.uid || null;
  const {
    listings: myListings,
    loading,
    removeListing,
    updateListing,
    repostListing,
  } = useDonorListings(currentUserId);
  const {
    donorReservations,
    acceptReservation,
    rejectReservation,
    verifyPickup,
    cancelClaim,
    expireReservation,
  } = useReservations();

  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [busyId, setBusyId] = useState(null);
  const [instructionInputs, setInstructionInputs] = useState({});
  const [codeInputs, setCodeInputs] = useState({});
  const [selectedDetailsListing, setSelectedDetailsListing] = useState(null);
  const [pendingDeleteListing, setPendingDeleteListing] = useState(null);
  const [editorState, setEditorState] = useState({ open: false, mode: 'edit', listing: null });
  const [ratingTarget, setRatingTarget] = useState(null);
  const [authoredRatingsMap, setAuthoredRatingsMap] = useState({});

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeTab, searchQuery]);

  useEffect(() => {
    if (!currentUserId) {
      setAuthoredRatingsMap({});
      return undefined;
    }
    return subscribeRatingsAuthoredByUser(currentUserId, (items) => {
      const nextMap = {};
      items.forEach((rating) => {
        nextMap[rating.id] = rating;
      });
      setAuthoredRatingsMap(nextMap);
    });
  }, [currentUserId]);

  const findActiveReservationForListing = (listing) => {
    if (listing.activeReservationId) {
      return (
        donorReservations.find((res) => res.id === listing.activeReservationId) || null
      );
    }
    if (listing.completedReservationId) {
      return (
        donorReservations.find((res) => res.id === listing.completedReservationId) || null
      );
    }
    return (
      donorReservations.find(
        (res) =>
          res.listingId === listing.id && !isReservationTerminal(res.status)
      ) || null
    );
  };

  const tabCounts = useMemo(() => {
    const counts = {
      all: myListings.length,
      available: 0,
      pending: 0,
      accepted: 0,
      picked_up: 0,
      expired: 0,
      delivered: 0,
    };
    myListings.forEach((item) => {
      if (isListingExpired(item)) counts.expired += 1;
      else if (item.status === LISTING_STATUS.AVAILABLE) counts.available += 1;
      else if (item.status === LISTING_STATUS.RESERVED) counts.pending += 1;
      else if (isListingReadyForPickup(item.status)) counts.accepted += 1;
      else if (item.status === LISTING_STATUS.PICKED_UP) counts.picked_up += 1;
      else if (isListingDelivered(item.status)) counts.delivered += 1;
    });
    return counts;
  }, [myListings]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myListings.filter((item) => {
      const expired = isListingExpired(item);
      switch (activeTab) {
        case 'available':
          if (item.status !== LISTING_STATUS.AVAILABLE || expired) return false;
          break;
        case 'pending':
          if (item.status !== LISTING_STATUS.RESERVED) return false;
          break;
        case 'accepted':
          if (!isListingReadyForPickup(item.status)) return false;
          break;
        case 'picked_up':
          if (item.status !== LISTING_STATUS.PICKED_UP) return false;
          break;
        case 'expired':
          if (!expired) return false;
          break;
        case 'delivered':
          if (!isListingDelivered(item.status)) return false;
          break;
        default:
          break;
      }

      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.neighborhood?.toLowerCase().includes(q) ||
        item.claimedByName?.toLowerCase().includes(q) ||
        getCategoryLabel(item.category).toLowerCase().includes(q)
      );
    });
  }, [myListings, activeTab, searchQuery]);

  const visibleListings = useMemo(
    () => filteredListings.slice(0, visibleCount),
    [filteredListings, visibleCount]
  );

  const groupedSections = useMemo(() => {
    if (activeTab !== 'all') {
      return [{ key: activeTab, label: null, items: visibleListings }];
    }

    const groups = {
      available: [],
      reserved: [],
      expired: [],
      delivered: [],
    };

    visibleListings.forEach((item) => {
      if (isListingExpired(item)) {
        groups.expired.push(item);
      } else if (item.status === LISTING_STATUS.AVAILABLE) {
        groups.available.push(item);
      } else if (isListingDelivered(item.status)) {
        groups.delivered.push(item);
      } else {
        groups.reserved.push(item);
      }
    });

    return [
      { key: 'available', label: 'Available', items: groups.available },
      { key: 'reserved', label: 'Reserved & Active Pickup', items: groups.reserved },
      { key: 'expired', label: 'Expired', items: groups.expired },
      { key: 'delivered', label: 'Delivered', items: groups.delivered },
    ].filter((section) => section.items.length > 0);
  }, [activeTab, visibleListings]);

  const activeDetailsListing = useMemo(() => {
    if (!selectedDetailsListing) return null;
    return (
      myListings.find((item) => item.id === selectedDetailsListing.id) ||
      selectedDetailsListing
    );
  }, [myListings, selectedDetailsListing]);

  const metrics = useMemo(
    () => [
      {
        label: 'Total Listings',
        value: tabCounts.all,
        helper:
          tabCounts.expired > 0
            ? `${tabCounts.expired} expired · kept in archive`
            : 'Food shares posted',
        icon: ClipboardList,
      },
      {
        label: 'Available',
        value: tabCounts.available,
        helper: 'Open for neighbor claims',
        icon: Sparkles,
      },
      {
        label: 'Action Needed',
        value: tabCounts.pending + tabCounts.accepted,
        helper: `${tabCounts.pending} pending · ${tabCounts.accepted} ready`,
        icon: Clock,
      },
      {
        label: 'Delivered',
        value: tabCounts.delivered,
        helper: 'Completed handoffs',
        icon: CheckCircle2,
      },
    ],
    [tabCounts]
  );

  const handleAcceptRequest = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      const customNote = instructionInputs[item.id] ?? item.pickupInstructions ?? '';
      await acceptReservation({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
        pickupInstructions: customNote,
      });
      toast.success(
        `Pickup request accepted for "${item.title}". The claimant now has your pickup location, instructions, and Get Directions.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to accept pickup request right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectRequest = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      await rejectReservation({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
      });
      toast.success(
        `Pickup request rejected. "${item.title}" is Available again for other neighbors.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to reject pickup request right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleVerifyPickupCode = async (item, matchedRes) => {
    const enteredCode = codeInputs[item.id] || '';
    if (!enteredCode.trim()) {
      toast.error('Please enter the claimant’s pickup code to verify handover.');
      return;
    }

    setBusyId(item.id);
    try {
      await verifyPickup({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
        pickupCodeInput: enteredCode,
      });
      setCodeInputs((prev) => ({ ...prev, [item.id]: '' }));
      toast.success(
        `Pickup code verified for "${item.title}"! Waiting for the claimant to confirm receipt.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to verify pickup code.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelAccepted = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      await cancelClaim({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
      });
      toast.success(
        `Pickup cancelled. "${item.title}" has been restored to Available.`
      );
    } catch (err) {
      toast.error(err?.message || 'Unable to cancel this pickup right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleExpireAndReopen = async (item, matchedRes) => {
    setBusyId(item.id);
    try {
      const res = await expireReservation({
        reservationId: item.activeReservationId || matchedRes?.id || null,
        listingId: item.id,
      });
      if (res?.expired) {
        toast.success(`Expired reservation cleared. "${item.title}" is Available again.`);
      } else {
        toast.info('This reservation has not reached its expiry time yet.');
      }
    } catch (err) {
      toast.error(err?.message || 'Unable to expire reservation right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    const item = pendingDeleteListing;
    if (!item) return;
    setBusyId(item.id);
    try {
      await removeListing(item.id);
      toast.success('Listing removed.');
      setPendingDeleteListing(null);
    } catch (err) {
      toast.error(err?.message || 'Unable to remove listing.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <ActivityManagementLayout
      eyebrow="Workspace / My Listings"
      title="My Listings"
      description="Review pickup requests, verify handover codes, and track your shared meals."
      primaryAction={{
        label: 'New Listing',
        href: ROUTES.DONATE,
        icon: PlusCircle,
      }}
      metrics={metrics}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search by meal title, neighborhood, or claimant..."
      filterTabs={FILTER_TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabCounts={tabCounts}
      totalItemsCount={myListings.length}
      filteredCount={filteredListings.length}
      loading={authLoading || loading}
      loadingLabel="Loading your listings"
      visibleCount={visibleListings.length}
      hasMore={filteredListings.length > visibleListings.length}
      remainingCount={filteredListings.length - visibleListings.length}
      onShowMore={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
      emptyAllState={{
        icon: ClipboardList,
        title: "You haven't posted any listings yet",
        description:
          'Share surplus food from your kitchen or cafe to help neighbors nearby. Only listings you create appear here.',
        actionLabel: 'Create First Listing',
        actionHref: ROUTES.DONATE,
      }}
      emptyFilteredState={{
        icon: PackageCheck,
        title: 'No matching listings',
        description:
          'Try clearing your search or switching status tabs to view your other food listings.',
        actionLabel: 'Reset Filters',
        onAction: () => {
          setActiveTab('all');
          setSearchQuery('');
        },
      }}
    >
      {groupedSections.map((section) => (
        <section key={section.key} className="space-y-3">
          {section.label && (
            <div className="flex items-center justify-between border-b border-border/70 pb-2 pt-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {section.label} ({section.items.length})
              </h2>
              {section.key === 'expired' && (
                <span className="text-[11px] text-muted-foreground">
                  Hidden from nearby discovery · kept in your archive
                </span>
              )}
            </div>
          )}

          <div className="space-y-4">
            {section.items.map((item) => {
              const matchedRes = findActiveReservationForListing(item);
              const claimantName = matchedRes?.claimantName || item.claimedByName || '';
              const claimantMeta = [
                matchedRes?.claimantRole ? matchedRes.claimantRole : null,
                matchedRes?.claimantNeighborhood || null,
                matchedRes?.claimantEmail || null,
              ].filter(Boolean);
              const pickupCode = matchedRes?.pickupCode || item.pickupCode || '';
              const isBusy = busyId === item.id;
              const reservationExpired = matchedRes
                ? isReservationExpired(matchedRes)
                : false;
              const listingExpired = isListingExpired(item);
              const effectiveStatus = listingExpired
                ? LISTING_STATUS.EXPIRED
                : item.status;
              const showWorkflowStatus = effectiveStatus !== LISTING_STATUS.AVAILABLE;

              const nextActionText = (() => {
                if (listingExpired) {
                  return 'Best before time has passed. Hidden from nearby food discovery and cannot be claimed.';
                }
                if (effectiveStatus === LISTING_STATUS.AVAILABLE) {
                  return 'Open for neighbors to claim within 7 km.';
                }
                if (effectiveStatus === LISTING_STATUS.RESERVED) {
                  return reservationExpired
                    ? 'This request expired. Reopen the listing so another neighbor can claim it.'
                    : `Review ${claimantName || 'the neighbor'}’s request and accept or reject below.`;
                }
                if (isListingReadyForPickup(effectiveStatus)) {
                  return reservationExpired
                    ? 'The pickup window expired. Expire and reopen this listing below.'
                    : 'When the claimant arrives, enter their verification code below to confirm handover.';
                }
                if (effectiveStatus === LISTING_STATUS.PICKED_UP) {
                  return `Waiting for ${claimantName || 'the claimant'} to tap Confirm Received.`;
                }
                if (isListingDelivered(effectiveStatus)) {
                  return `Collected by ${claimantName || 'neighbor'}. Meal rescue complete.`;
                }
                return '';
              })();

              const canEdit =
                !listingExpired && effectiveStatus === LISTING_STATUS.AVAILABLE;
              const canRepost = listingExpired;
              const canDelete =
                effectiveStatus === LISTING_STATUS.AVAILABLE || listingExpired;

              const ratingKey =
                matchedRes?.id && currentUserId
                  ? buildRatingDocId(matchedRes.id, currentUserId)
                  : null;
              const submittedRating = ratingKey ? authoredRatingsMap[ratingKey] : null;
              const canRateReceiver =
                Boolean(matchedRes?.id) &&
                Boolean(matchedRes?.claimantId) &&
                (matchedRes.status === RESERVATION_STATUS.COMPLETED ||
                  isListingDelivered(effectiveStatus));
              const showPickupNotes =
                !listingExpired &&
                Boolean(matchedRes?.id) &&
                !isReservationTerminal(matchedRes.status) &&
                (effectiveStatus === LISTING_STATUS.RESERVED ||
                  isListingReadyForPickup(effectiveStatus) ||
                  effectiveStatus === LISTING_STATUS.PICKED_UP);

              const topRightNode = (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-xs bg-card"
                    onClick={() => setSelectedDetailsListing(item)}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    Details
                  </Button>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      className="h-8 px-3 text-xs bg-card"
                      onClick={() =>
                        setEditorState({ open: true, mode: 'edit', listing: item })
                      }
                    >
                      <Pencil className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>
                  )}
                  {canRepost && (
                    <Button
                      size="sm"
                      variant="emerald"
                      disabled={isBusy}
                      className="h-8 px-3 text-xs"
                      onClick={() =>
                        setEditorState({ open: true, mode: 'repost', listing: item })
                      }
                    >
                      <RefreshCw className="w-3.5 h-3.5 mr-1" />
                      Repost
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isBusy}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-3 text-xs"
                      onClick={() => setPendingDeleteListing(item)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </Button>
                  )}
                  {isListingDelivered(effectiveStatus) && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] pl-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Delivered
                    </span>
                  )}
                </div>
              );

              return (
                <ActivityManagementCard
                  key={item.id}
                  imageUrl={item.imageUrl}
                  title={item.title}
                  metaItems={[
                    getCategoryLabel(item.category),
                    `${item.servings} ${Number(item.servings) === 1 ? 'serving' : 'servings'}`,
                    `Posted ${formatRelativeTime(item.createdAt)}`,
                    listingExpired
                      ? `Expired ${formatPickupWindow(item.bestBefore)}`
                      : `Best before ${formatPickupWindow(item.bestBefore)}`,
                  ]}
                  locationLine={
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
                      <span className="text-foreground font-medium">
                        {item.neighborhood || 'Neighborhood'}
                      </span>
                      {item.pickupAddress && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.pickupAddress}</span>
                        </>
                      )}
                    </span>
                  }
                  counterpartyLine={
                    claimantName ? (
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                        <span>
                          Claimant: <strong className="text-foreground">{claimantName}</strong>
                        </span>
                      </span>
                    ) : null
                  }
                  statusNode={
                    showWorkflowStatus ? (
                      <ReservationStatus
                        status={effectiveStatus}
                        pickupCode={
                          !listingExpired &&
                          (effectiveStatus === LISTING_STATUS.RESERVED ||
                            isListingReadyForPickup(effectiveStatus))
                            ? pickupCode
                            : null
                        }
                        pickupConfirmed={Boolean(
                          item.pickupConfirmed || matchedRes?.pickupConfirmed
                        )}
                        perspective="donor"
                        showProgress={!listingExpired}
                      />
                    ) : (
                      <StatusBadge
                        status={LISTING_STATUS.AVAILABLE}
                        label="Available for Pickup Requests"
                      />
                    )
                  }
                  topRightNode={topRightNode}
                  nextActionText={nextActionText}
                >
                  {listingExpired && (
                    <div className="rounded-2xl border border-border bg-secondary/60 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Hourglass className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Expired on{' '}
                          <strong className="text-foreground">
                            {formatPickupWindow(item.bestBefore)}
                          </strong>
                          . Retained in your listings archive and blocked from new claims.
                        </span>
                      </span>
                    </div>
                  )}

                  {!listingExpired && effectiveStatus === LISTING_STATUS.RESERVED && (
                    <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 dark:border-amber-800/50 dark:bg-amber-950/30 p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-foreground inline-flex items-center gap-1.5">
                            <UserCheck className="w-4 h-4 text-[#F59E0B] shrink-0" />
                            <span>
                              Requested by {claimantName || 'Neighbor'}
                              {matchedRes?.claimantVerified ? ' (Verified)' : ''}
                            </span>
                          </p>
                          {claimantMeta.length > 0 && (
                            <p className="text-xs text-muted-foreground capitalize">
                              {claimantMeta.join(' · ')}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground tabular-nums">
                            Requested{' '}
                            {matchedRes?.createdAt
                              ? formatRelativeTime(matchedRes.createdAt)
                              : 'just now'}
                            {matchedRes?.expiresAt && (
                              <>
                                {' · '}
                                {reservationExpired
                                  ? 'Reservation expired'
                                  : `Expires ${formatPickupWindow(matchedRes.expiresAt)}`}
                              </>
                            )}
                          </p>
                        </div>
                        {pickupCode && (
                          <span className="text-xs font-mono text-muted-foreground shrink-0">
                            Code:{' '}
                            <strong className="text-foreground">{pickupCode}</strong>
                          </span>
                        )}
                      </div>

                      {!reservationExpired ? (
                        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                          <Input
                            value={instructionInputs[item.id] ?? item.pickupInstructions ?? ''}
                            onChange={(e) =>
                              setInstructionInputs((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            placeholder="Optional pickup instructions (e.g., Ring bell #2, porch cooler)"
                            className="bg-card text-xs h-9 flex-1"
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => handleRejectRequest(item, matchedRes)}
                              className="bg-card"
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1" />
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              variant="emerald"
                              disabled={isBusy}
                              onClick={() => handleAcceptRequest(item, matchedRes)}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                              {isBusy ? 'Accepting...' : 'Accept Request'}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <p className="text-xs text-destructive inline-flex items-center gap-1.5">
                            <Hourglass className="w-3.5 h-3.5" />
                            This pickup request expired before acceptance.
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleExpireAndReopen(item, matchedRes)}
                          >
                            Reopen as Available
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {!listingExpired && isListingReadyForPickup(effectiveStatus) && (
                    <div className="rounded-2xl border border-blue-200/80 bg-blue-50/60 dark:border-blue-800/50 dark:bg-blue-950/30 p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold text-foreground">
                            Accepted for self-pickup by {claimantName || 'Neighbor'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            The claimant has your pickup location &amp; directions. Enter their verification code at handover.
                          </p>
                        </div>
                        {matchedRes?.expiresAt && (
                          <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                            {reservationExpired
                              ? 'Pickup window expired'
                              : `Window ends ${formatPickupWindow(matchedRes.expiresAt)}`}
                          </span>
                        )}
                      </div>

                      {!reservationExpired ? (
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <div className="relative flex-1 max-w-xs">
                            <KeyRound className="w-3.5 h-3.5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <Input
                              value={codeInputs[item.id] || ''}
                              onChange={(e) =>
                                setCodeInputs((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value.toUpperCase(),
                                }))
                              }
                              placeholder="Enter code (e.g., SAP-1234)"
                              className="bg-card pl-9 text-xs h-9 font-mono uppercase"
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleVerifyPickupCode(item, matchedRes)}
                            >
                              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                              {isBusy ? 'Verifying...' : 'Verify Pickup Code'}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => handleCancelAccepted(item, matchedRes)}
                              className="bg-card"
                            >
                              Cancel Pickup
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-destructive inline-flex items-center gap-1.5">
                            <Hourglass className="w-3.5 h-3.5" />
                            The pickup window expired without handover.
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleExpireAndReopen(item, matchedRes)}
                          >
                            Expire &amp; Reopen Listing
                          </Button>
                        </div>
                      )}
                    </div>
                  )}

                  {!listingExpired && effectiveStatus === LISTING_STATUS.PICKED_UP && (
                    <div className="rounded-2xl border border-violet-200/80 bg-violet-50/60 dark:border-violet-800/50 dark:bg-violet-950/30 p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-foreground inline-flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                        <span>
                          Pickup verified for <strong>{claimantName || 'claimant'}</strong>. This listing will switch to <strong>Delivered</strong> once they confirm receipt.
                        </span>
                      </p>
                    </div>
                  )}

                  {showPickupNotes && (
                    <PickupNotesPanel
                      reservation={matchedRes}
                      currentUser={user}
                      role="donor"
                    />
                  )}

                  {canRateReceiver && (
                    <div className="rounded-2xl border border-border/80 bg-secondary/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                      {submittedRating ? (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-foreground">
                          <span className="inline-flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`w-3.5 h-3.5 ${
                                  idx < submittedRating.score
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-muted-foreground/30'
                                }`}
                              />
                            ))}
                          </span>
                          <span className="font-medium">
                            You rated {claimantName || 'receiver'} ({submittedRating.score}/5)
                          </span>
                          {submittedRating.note && (
                            <span className="text-muted-foreground truncate max-w-xs">
                              &ldquo;{submittedRating.note}&rdquo;
                            </span>
                          )}
                        </div>
                      ) : (
                        <>
                          <p className="text-xs text-muted-foreground">
                            How was the pickup with{' '}
                            <strong className="text-foreground">
                              {claimantName || 'the receiver'}
                            </strong>
                            ?
                          </p>
                          <Button
                            size="sm"
                            variant="outline"
                            className="bg-card h-8 text-xs"
                            onClick={() => setRatingTarget(matchedRes)}
                          >
                            <Star className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                            Rate Receiver
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </ActivityManagementCard>
              );
            })}
          </div>
        </section>
      ))}

      <FoodDetails
        listing={activeDetailsListing}
        onClose={() => setSelectedDetailsListing(null)}
      />

      <EditListingDialog
        open={editorState.open}
        mode={editorState.mode}
        listing={editorState.listing}
        onOpenChange={(open) =>
          setEditorState((prev) => ({ ...prev, open }))
        }
        onSave={editorState.mode === 'repost' ? repostListing : updateListing}
      />

      <PickupRatingModal
        open={Boolean(ratingTarget)}
        onOpenChange={(open) => {
          if (!open) setRatingTarget(null);
        }}
        reservation={ratingTarget}
        raterUser={user}
        raterRole="donor"
        onSubmitted={(created) => {
          setAuthoredRatingsMap((prev) => ({ ...prev, [created.id]: created }));
        }}
      />

      <ConfirmationDialog
        open={Boolean(pendingDeleteListing)}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteListing(null);
        }}
        title="Delete this food listing?"
        description={
          pendingDeleteListing
            ? `Are you sure you want to remove "${pendingDeleteListing.title}"? This action cannot be undone.`
            : 'This action cannot be undone.'
        }
        confirmLabel="Delete Listing"
        destructive
        loading={Boolean(pendingDeleteListing && busyId === pendingDeleteListing.id)}
        onConfirm={handleConfirmDelete}
      />
    </ActivityManagementLayout>
  );
}
