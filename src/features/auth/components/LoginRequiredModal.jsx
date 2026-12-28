'use client';

import Link from 'next/link';
import { LogIn, UserPlus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/assets/icons/BrandMark';
import { ROUTES } from '@/lib/constants/routes';
import { getSafeRedirectPath } from '../utils/redirectUtils';

export function LoginRequiredModal({
  open,
  onOpenChange,
  redirectTo = '',
  reason = '',
}) {
  const safeTarget = getSafeRedirectPath(redirectTo, '');
  const querySuffix = safeTarget
    ? `?redirect=${encodeURIComponent(safeTarget)}`
    : '';

  const loginHref = `${ROUTES.LOGIN}${querySuffix}`;
  const registerHref = `${ROUTES.REGISTER}${querySuffix}`;

  const handleClose = () => {
    if (onOpenChange) onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={true}
        className="p-0 overflow-hidden rounded-[24px] border border-border bg-card shadow-soft-lg sm:max-w-[440px] gap-0"
      >
        {/* Subtle signature multicolor accent bar */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-brand"
        />

        <div className="relative p-7 sm:p-8 text-center space-y-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-28 bg-gradient-brand opacity-[0.07] blur-2xl rounded-full"
          />

          <div className="relative flex flex-col items-center space-y-3">
            <div className="w-12 h-12 rounded-2xl border border-border bg-background shadow-2xs flex items-center justify-center">
              <BrandMark className="w-7 h-7" />
            </div>

            <div className="space-y-2 pt-1">
              <DialogTitle className="font-display text-2xl font-bold tracking-tight text-foreground">
                Join the ShareAPlate community.
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
                Sign in to discover available food, share surplus meals, and connect with your community.
              </DialogDescription>
              {reason && (
                <p className="text-xs font-medium text-foreground/75 pt-1">
                  {reason}
                </p>
              )}
            </div>
          </div>

          <div className="relative flex flex-col gap-2.5">
            <Button
              asChild
              size="lg"
              className="w-full h-11 text-sm font-medium shadow-soft"
            >
              <Link href={loginHref} onClick={handleClose}>
                <LogIn className="w-4 h-4 mr-1.5" />
                Sign In
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full h-11 text-sm font-medium bg-background"
            >
              <Link href={registerHref} onClick={handleClose}>
                <UserPlus className="w-4 h-4 mr-1.5 text-muted-foreground" />
                Create Account
              </Link>
            </Button>

            <button
              type="button"
              onClick={handleClose}
              className="mt-1 py-2 text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
