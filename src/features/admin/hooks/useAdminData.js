'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  fetchAdminReports,
  fetchAdminUsers,
  resolveAdminReport,
  subscribeAdminReports,
  subscribeAdminUsers,
  toggleUserStatus,
  toggleUserVerification,
} from '../services/adminService';
import { useFoodListings } from '@/features/food-listings/hooks/useFoodListings';

export function useAdminData() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.uid || null;
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [reportsLoading, setReportsLoading] = useState(true);
  const {
    listings,
    loading: listingsLoading,
    refresh: refreshListings,
    setStatus: setListingStatus,
    removeListing,
  } = useFoodListings();

  const load = useCallback(async () => {
    setUsersLoading(true);
    setReportsLoading(true);
    try {
      const [u, r] = await Promise.all([fetchAdminUsers(), fetchAdminReports()]);
      setUsers(u);
      setReports(r);
    } finally {
      setUsersLoading(false);
      setReportsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return undefined;
    if (!userId) {
      setUsers([]);
      setReports([]);
      setUsersLoading(false);
      setReportsLoading(false);
      return undefined;
    }

    setUsersLoading(true);
    setReportsLoading(true);

    const unsubscribeUsers = subscribeAdminUsers(
      (data) => {
        setUsers(data);
        setUsersLoading(false);
      },
      () => {
        setUsersLoading(false);
      }
    );

    const unsubscribeReports = subscribeAdminReports(
      (data) => {
        setReports(data);
        setReportsLoading(false);
      },
      () => {
        setReportsLoading(false);
      }
    );

    return () => {
      unsubscribeUsers();
      unsubscribeReports();
    };
  }, [userId, authLoading]);

  const refresh = useCallback(async () => {
    await Promise.all([load(), refreshListings()]);
  }, [load, refreshListings]);

  const onToggleVerify = async (targetUserId) => {
    const existing = users.find((u) => u.id === targetUserId);
    const nextVerified = await toggleUserVerification(targetUserId, existing?.verified);
    setUsers((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, verified: nextVerified } : u))
    );
  };

  const onToggleSuspend = async (targetUserId) => {
    const existing = users.find((u) => u.id === targetUserId);
    const nextStatus = await toggleUserStatus(targetUserId, existing?.status);
    setUsers((prev) =>
      prev.map((u) => (u.id === targetUserId ? { ...u, status: nextStatus } : u))
    );
  };

  const onResolveReport = async (reportId, resolution) => {
    const nextStatus = await resolveAdminReport(reportId, resolution);
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: nextStatus } : r))
    );
  };

  return {
    users,
    reports,
    listings,
    loading: usersLoading || reportsLoading || listingsLoading,
    refresh,
    onToggleVerify,
    onToggleSuspend,
    onResolveReport,
    setListingStatus,
    removeListing,
  };
}
