'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/assets/icons/BrandMark';
import { PUBLIC_NAV_ITEMS, ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  buildLoginRedirectUrl,
  isProtectedRoute,
} from '@/features/auth/utils/redirectUtils';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();

  const getNavHref = (href) => {
    if (!user && isProtectedRoute(href)) {
      return buildLoginRedirectUrl(href);
    }
    return href;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <Link
          href={ROUTES.HOME}
          className="flex items-center gap-2.5 text-lg font-display font-semibold tracking-tight text-foreground whitespace-nowrap shrink-0"
        >
          <BrandMark className="w-7 h-7" />
          <span>ShareAPlate</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={getNavHref(item.href)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4 ${
                  active
                    ? 'text-foreground underline'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Button asChild size="sm" className="whitespace-nowrap shrink-0">
            <Link href={user ? ROUTES.DASHBOARD : ROUTES.LOGIN}>
              {user ? 'Open Dashboard' : 'Sign In'}
            </Link>
          </Button>
        </div>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-foreground hover:bg-muted transition-colors"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2" aria-label="Mobile navigation">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={getNavHref(item.href)}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2 rounded-md text-sm font-medium ${
                  pathname === item.href
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="pt-2 border-t border-border flex flex-col gap-2">
            {user ? (
              <Button asChild className="w-full" onClick={() => setMobileOpen(false)}>
                <Link href={ROUTES.DASHBOARD}>Open Dashboard</Link>
              </Button>
            ) : (
              <Button asChild className="w-full" onClick={() => setMobileOpen(false)}>
                <Link href={ROUTES.LOGIN}>Sign In</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
