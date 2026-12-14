'use client';

import { useAuthContext } from '@/context/AuthContext';
import {
  loginWithEmail,
  registerWithEmail,
  signInWithProvider,
  requestPasswordReset,
  logoutUser,
} from '../services/authService';

export function useAuth() {
  const context = useAuthContext();

  return {
    ...context,
    login: loginWithEmail,
    register: registerWithEmail,
    socialLogin: signInWithProvider,
    resetPassword: requestPasswordReset,
    logout: logoutUser,
  };
}
