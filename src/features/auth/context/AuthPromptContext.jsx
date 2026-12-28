'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useAuth } from '../hooks/useAuth';
import { LoginRequiredModal } from '../components/LoginRequiredModal';

const AuthPromptContext = createContext({
  isPromptOpen: false,
  openLoginPrompt: () => {},
  closeLoginPrompt: () => {},
  requireAuth: () => false,
});

export function AuthPromptProvider({ children }) {
  const { user, loading } = useAuth();
  const [modalState, setModalState] = useState({
    open: false,
    redirectTo: '',
    reason: '',
  });
  const pendingActionRef = useRef(null);

  const openLoginPrompt = useCallback(
    ({ redirectTo = '', reason = '', onAuthenticated = null } = {}) => {
      pendingActionRef.current =
        typeof onAuthenticated === 'function' ? onAuthenticated : null;

      let resolvedRedirect = redirectTo;
      if (!resolvedRedirect && typeof window !== 'undefined') {
        resolvedRedirect = `${window.location.pathname}${window.location.search}`;
      }

      setModalState({
        open: true,
        redirectTo: resolvedRedirect,
        reason,
      });
    },
    []
  );

  const closeLoginPrompt = useCallback(() => {
    pendingActionRef.current = null;
    setModalState((prev) => ({ ...prev, open: false }));
  }, []);

  // Safely resume in-memory action if auth completes while the visitor stays on the same page
  useEffect(() => {
    if (!loading && user && modalState.open) {
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      setModalState((prev) => ({ ...prev, open: false }));
      if (action) {
        action();
      }
    }
  }, [loading, user, modalState.open]);

  const requireAuth = useCallback(
    (action, options = {}) => {
      if (user) {
        if (typeof action === 'function') {
          action();
        }
        return true;
      }

      openLoginPrompt({
        redirectTo: options.redirectTo || '',
        reason: options.reason || '',
        onAuthenticated: typeof action === 'function' ? action : null,
      });
      return false;
    },
    [user, openLoginPrompt]
  );

  return (
    <AuthPromptContext.Provider
      value={{
        isPromptOpen: modalState.open,
        openLoginPrompt,
        closeLoginPrompt,
        requireAuth,
      }}
    >
      {children}
      <LoginRequiredModal
        open={modalState.open}
        onOpenChange={(open) => {
          if (!open) closeLoginPrompt();
        }}
        redirectTo={modalState.redirectTo}
        reason={modalState.reason}
      />
    </AuthPromptContext.Provider>
  );
}

export function useAuthPrompt() {
  return useContext(AuthPromptContext);
}
