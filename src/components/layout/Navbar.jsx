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
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/assets/icons/BrandMark';
import { PUBLIC_NAV_ITEMS, ROUTES } from '@/lib/constants/routes';
import { useTheme } from '@/context/ThemeContext';
import { useAuthGate } from '@/features/auth/hooks/useAuthGate';
import { AuthGatedLink } from '@/features/auth/components/AuthGatedLink';
import { isProtectedRoute } from '@/features/auth/utils/redirectUtils';

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuthGate();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === 'dark';

  const isLinkActive = (href) => {
    if (href.startsWith('/#')) return false;
    return pathname === href;
  };

  const mobileNavItems = [
    { label: 'Home', href: ROUTES.HOME, icon: Home },
    { label: 'Browse', href: ROUTES.FOOD, icon: UtensilsCrossed },
    user
      ? { label: 'Claims', href: ROUTES.MY_CLAIMS, icon: ShoppingBag }
      : { label: 'About', href: ROUTES.ABOUT, icon: Info },
    { label: 'Donate', href: ROUTES.DONATE, icon: PlusCircle },
    user
      ? { label: 'Profile', href: ROUTES.PROFILE, icon: User }
      : { label: 'Login', href: ROUTES.LOGIN, icon: LogIn },
  ];

  const renderNavLink = (item, className) => {
    const needsAuth = !item.href.startsWith('/#') && isProtectedRoute(item.href);
    if (needsAuth) {
      return (
        <AuthGatedLink
          key={item.href}
          href={item.href}
          reason={`Sign in to access ${item.label}.`}
          className={className}
        >
          {item.label}
        </AuthGatedLink>
      );
    }
    return (
      <Link key={item.href} href={item.href} className={className}>
        {item.label}
      </Link>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <Link
            href={ROUTES.HOME}
            className="flex items-center gap-2.5 text-[17px] font-display font-semibold tracking-tight text-foreground whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
          >
            <BrandMark className="w-7 h-7" />
            <span>ShareAPlate</span>
          </Link>

          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Primary navigation"
          >
            {PUBLIC_NAV_ITEMS.map((item) => {
              const active = isLinkActive(item.href);
              return renderNavLink(
                item,
                `px-3 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  active
                    ? 'text-foreground bg-secondary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                }`
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={
                mounted
                  ? `Switch to ${isDark ? 'light' : 'dark'} mode`
                  : 'Toggle theme'
              }
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              href={user ? ROUTES.PROFILE : ROUTES.LOGIN}
              className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
            >
              {user ? 'Profile' : 'Login'}
            </Link>
            <Button asChild size="sm" className="h-9 px-4 whitespace-nowrap shrink-0">
              <Link href={user ? ROUTES.DASHBOARD : ROUTES.REGISTER}>
                {user ? 'Open Workspace' : 'Get Started'}
              </Link>
            </Button>
          </div>

          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-border bg-card text-foreground hover:bg-secondary transition-colors cursor-pointer"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={
                mounted
                  ? `Switch to ${isDark ? 'light' : 'dark'} mode`
                  : 'Toggle theme'
              }
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Button asChild size="sm" className="h-9 px-3.5 text-xs whitespace-nowrap shrink-0">
              <Link href={user ? ROUTES.DASHBOARD : ROUTES.REGISTER}>
                {user ? (
                  <>
                    <LayoutDashboard className="w-3.5 h-3.5 mr-1" />
                    Workspace
                  </>
                ) : (
                  'Get Started'
                )}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Navigation Dock */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-50"
      >
        <div className="mx-auto max-w-md rounded-full border border-border bg-card/95 backdrop-blur-md shadow-soft-lg px-2 py-1.5">
          <div className="grid grid-cols-5 gap-0.5">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              const needsAuth = isProtectedRoute(item.href);
              const cls = `flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-full transition-colors ${
                active
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:text-foreground'
              }`;

              if (needsAuth) {
                return (
                  <AuthGatedLink
                    key={item.label}
                    href={item.href}
                    reason={`Sign in to access ${item.label}.`}
                    className={cls}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] font-medium leading-none truncate max-w-full">
                      {item.label}
                    </span>
                  </AuthGatedLink>
                );
              }

              return (
                <Link key={item.label} href={item.href} className={cls}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] font-medium leading-none truncate max-w-full">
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
