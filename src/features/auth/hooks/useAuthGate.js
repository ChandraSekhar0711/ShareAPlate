'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './useAuth';
import { useAuthPrompt } from '../context/AuthPromptContext';

export function useAuthGate() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { openLoginPrompt, closeLoginPrompt, requireAuth, isPromptOpen } =
    useAuthPrompt();

  const guardNavigate = useCallback(
    (href, reason = '') => {
      if (user) {
        router.push(href);
        return true;
      }
      openLoginPrompt({ redirectTo: href, reason });
      return false;
    },
    [user, router, openLoginPrompt]
  );

  return {
    user,
    isAuthenticated: Boolean(user),
    authLoading: loading,
    isPromptOpen,
    openLoginPrompt,
    closeLoginPrompt,
    requireAuth,
    guardNavigate,
  };
}
