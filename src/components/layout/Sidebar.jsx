'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  ClipboardList,
  Flag,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Package,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { BrandMark } from '@/assets/icons/BrandMark';
import {
  ADMIN_NAV_ITEMS,
  DASHBOARD_NAV_ITEMS,
  DASHBOARD_SECONDARY_NAV_ITEMS,
  ROUTES,
} from '@/lib/constants/routes';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { getInitials } from '@/lib/utils';

const ICON_MAP = {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  PlusCircle,
  ClipboardList,
  BarChart3,
  Bell,
  User,
  ShieldCheck,
  Users,
  Package,
  Flag,
};

export function Sidebar({ mode = 'dashboard' }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = mode === 'admin' ? ADMIN_NAV_ITEMS : DASHBOARD_NAV_ITEMS;
  const secondaryItems = mode === 'admin' ? [] : DASHBOARD_SECONDARY_NAV_ITEMS;
  const isDark = mounted && resolvedTheme === 'dark';

  const handleLogout = async () => {
    await logout();
    router.push(ROUTES.HOME);
  };

  const renderNavLink = (item) => {
    const Icon = ICON_MAP[item.icon] || LayoutDashboard;
    const active = pathname === item.href;
    const isNotifications = item.href === ROUTES.NOTIFICATIONS;

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
          active
            ? 'bg-foreground text-background shadow-2xs'
            : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon className="w-4 h-4 shrink-0" />
          <span className="truncate">{item.label}</span>
        </span>
        {isNotifications && unreadCount > 0 && (
          <span
            className={`text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full shrink-0 ${
              active
                ? 'bg-background/20 text-background'
                : 'bg-[#16A34A]/12 text-[#15803D] dark:text-emerald-300'
            }`}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Link>
    );
  };

  const renderNavContent = () => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      <div className="h-16 px-5 flex items-center justify-between border-b border-sidebar-border shrink-0">
        <Link
          href={ROUTES.HOME}
          className="flex items-center gap-2.5 text-base font-display font-semibold text-sidebar-foreground whitespace-nowrap shrink-0"
        >
          <BrandMark className="w-6 h-6" />
          <span>ShareAPlate</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-full hover:bg-sidebar-accent"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-3 py-5 flex-1 overflow-y-auto space-y-1">
        <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {mode === 'admin' ? 'Moderation' : 'Workspace'}
        </p>
        {navItems.map(renderNavLink)}

        {secondaryItems.length > 0 && (
          <div className="pt-5 mt-5 border-t border-sidebar-border space-y-1">
            <p className="px-3.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              More
            </p>
            {secondaryItems.map(renderNavLink)}
          </div>
        )}

        <div className="pt-5 mt-5 border-t border-sidebar-border space-y-1">
          {mode === 'admin' ? (
            <Link
              href={ROUTES.DASHBOARD}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Back to Workspace</span>
            </Link>
          ) : (
            <Link
              href={ROUTES.ADMIN}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-full text-sm font-medium text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin Console</span>
            </Link>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-sidebar-border space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-full text-sm text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{mounted ? (isDark ? 'Light Theme' : 'Dark Theme') : 'Theme'}</span>
          </span>
        </button>

        {user ? (
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl border border-sidebar-border bg-card shadow-2xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-brand p-[1.5px] shrink-0">
                <div className="w-full h-full rounded-full bg-card flex items-center justify-center text-[11px] font-semibold text-foreground">
                  {getInitials(profile?.displayName || user.email)}
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-sidebar-foreground truncate">
                  {profile?.displayName || 'Community Member'}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0 cursor-pointer"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href={ROUTES.LOGIN}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden sticky top-0 z-40 w-full h-14 px-4 border-b border-border bg-background/85 backdrop-blur-md flex items-center justify-between">
        <Link
          href={ROUTES.HOME}
          className="flex items-center gap-2 text-base font-display font-semibold text-foreground whitespace-nowrap"
        >
          <BrandMark className="w-6 h-6" />
          <span>ShareAPlate</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-full hover:bg-secondary text-foreground"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full border-r border-sidebar-border shadow-soft-lg">
            {renderNavContent()}
          </aside>
        </div>
      )}

      {mode === 'dashboard' && (
        <nav
          aria-label="Mobile workspace navigation"
          className="lg:hidden fixed bottom-2.5 inset-x-2.5 z-40"
        >
          <div className="rounded-full border border-border bg-card/95 backdrop-blur-md shadow-soft-lg px-1.5 py-1.5 max-w-lg mx-auto">
            <div className="grid grid-cols-5 gap-0.5">
              {DASHBOARD_NAV_ITEMS.map((item) => {
                const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                const active = pathname === item.href;
                const isNotifications = item.href === ROUTES.NOTIFICATIONS;
                const shortLabel =
                  item.href === ROUTES.FOOD
                    ? 'Browse'
                    : item.href === ROUTES.MY_CLAIMS
                      ? 'Claims'
                      : item.href === ROUTES.MY_LISTINGS
                        ? 'Listings'
                        : item.href === ROUTES.NOTIFICATIONS
                          ? 'Alerts'
                          : item.label;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-full transition-colors ${
                      active
                        ? 'bg-foreground text-background font-semibold'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className="relative">
                      <Icon className="w-4 h-4 shrink-0" />
                      {isNotifications && unreadCount > 0 && (
                        <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#16A34A]" />
                      )}
                    </div>
                    <span className="text-[10px] leading-none truncate max-w-full">
                      {shortLabel}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      )}

      <aside className="hidden lg:block w-64 shrink-0 border-r border-sidebar-border h-screen sticky top-0">
        {renderNavContent()}
      </aside>
    </>
  );
}
