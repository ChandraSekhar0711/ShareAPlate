'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminReports,
  fetchAdminUsers,
  resolveAdminReport,
  toggleUserStatus,
  toggleUserVerification,
} from '../services/adminService';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';

export function useAdminData() {
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const {
    listings,
    loading: listingsLoading,
    refresh: refreshListings,
    setStatus: setListingStatus,
    removeListing,
  } = useFoodListings();

  const load = useCallback(async () => {
    setLoading(true);
    const [u, r] = await Promise.all([fetchAdminUsers(), fetchAdminReports()]);
    setUsers(u);
    setReports(r);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(async () => {
    await Promise.all([load(), refreshListings()]);
  }, [load, refreshListings]);

  const onToggleVerify = async (userId) => {
    const next = await toggleUserVerification(userId);
    setUsers(next);
  };

  const onToggleSuspend = async (userId) => {
    const next = await toggleUserStatus(userId);
    setUsers(next);
  };

  const onResolveReport = async (reportId, resolution) => {
    const next = await resolveAdminReport(reportId, resolution);
    setReports(next);
  };

  return {
    users,
    reports,
    listings,
    loading: loading || listingsLoading,
    refresh,
    onToggleVerify,
    onToggleSuspend,
    onResolveReport,
    setListingStatus,
    removeListing,
  };
}
