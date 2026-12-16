'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  UtensilsCrossed,
  PlusCircle,
  Info,
  LogIn,
  LayoutDashboard,
  Sun,
  Moon,
  ShoppingBag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/assets/icons/BrandMark';
import { PUBLIC_NAV_ITEMS, ROUTES } from '@/lib/constants/routes';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  buildLoginRedirectUrl,
  isProtectedRoute,
} from '@/features/auth/utils/redirectUtils';

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  const getNavHref = (href) => {
    if (!user && isProtectedRoute(href)) {
      return buildLoginRedirectUrl(href);
    }
    return href;
  };

  const mobileNavItems = [
    { label: 'Home', href: ROUTES.HOME, icon: Home },
    { label: 'Browse', href: ROUTES.FOOD, icon: UtensilsCrossed },
    user
      ? { label: 'Claims', href: ROUTES.MY_CLAIMS, icon: ShoppingBag }
      : { label: 'About', href: ROUTES.ABOUT, icon: Info },
    { label: 'Donate', href: ROUTES.DONATE, icon: PlusCircle },
    user
      ? { label: 'Overview', href: ROUTES.DASHBOARD, icon: LayoutDashboard }
      : { label: 'Sign In', href: ROUTES.LOGIN, icon: LogIn },
  ];

  return (
    <>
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
                {user ? 'Open Overview' : 'Sign In'}
              </Link>
            </Button>
          </div>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-border bg-card text-foreground hover:bg-muted transition-colors"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={mounted ? `Switch to ${isDark ? 'light' : 'dark'} mode` : 'Toggle theme'}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation Dock */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 inset-x-3 z-50"
      >
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-xl px-1.5 py-1.5">
          <div className="grid grid-cols-5 gap-0.5">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={getNavHref(item.href)}
                  className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl transition-colors ${
                    active
                      ? 'bg-primary/15 text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-medium leading-none truncate max-w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
