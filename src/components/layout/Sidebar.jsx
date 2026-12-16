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
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
          active
            ? 'bg-sidebar-accent text-sidebar-accent-foreground'
            : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-primary' : ''}`} />
          <span className="truncate">{item.label}</span>
        </span>
        {isNotifications && unreadCount > 0 && (
          <span className="text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded bg-primary/15 text-primary shrink-0">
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
          className="lg:hidden p-1.5 rounded-md hover:bg-sidebar-accent"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-3 py-4 flex-1 overflow-y-auto space-y-1">
        <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
          {mode === 'admin' ? 'Admin Moderation' : 'Community Workspace'}
        </p>
        {navItems.map(renderNavLink)}

        {secondaryItems.length > 0 && (
          <div className="pt-4 mt-4 border-t border-sidebar-border space-y-1">
            <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">
              More
            </p>
            {secondaryItems.map(renderNavLink)}
          </div>
        )}

        <div className="pt-4 mt-4 border-t border-sidebar-border space-y-1">
          {mode === 'admin' ? (
            <Link
              href={ROUTES.DASHBOARD}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Back to Workspace</span>
            </Link>
          ) : (
            <Link
              href={ROUTES.ADMIN}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60 whitespace-nowrap"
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
          className="w-full flex items-center justify-between px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors"
        >
          <span className="flex items-center gap-2.5">
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{mounted ? (isDark ? 'Light Theme' : 'Dark Theme') : 'Theme'}</span>
          </span>
        </button>

        {user ? (
          <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-sidebar-accent/50">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                {getInitials(profile?.displayName || user.email)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-sidebar-foreground truncate">
                  {profile?.displayName || 'Community Member'}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-md text-muted-foreground hover:text-destructive transition-colors shrink-0"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            href={ROUTES.LOGIN}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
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
      <div className="lg:hidden sticky top-0 z-40 w-full h-14 px-4 border-b border-border bg-background/95 backdrop-blur-sm flex items-center justify-between">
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
          className="p-2 rounded-md hover:bg-muted text-foreground"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] h-full border-r border-sidebar-border shadow-xl">
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* Mobile bottom workspace navigation bar for the 5 core sections */}
      {mode === 'dashboard' && (
        <nav
          aria-label="Mobile workspace navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur-md px-1 py-1.5"
        >
          <div className="grid grid-cols-5 gap-0.5 max-w-lg mx-auto">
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
                  className={`relative flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-lg transition-colors ${
                    active
                      ? 'bg-primary/12 text-primary font-semibold'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-4 h-4 shrink-0" />
                    {isNotifications && unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <span className="text-[11px] leading-none truncate max-w-full">
                    {shortLabel}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <aside className="hidden lg:block w-64 shrink-0 border-r border-sidebar-border h-screen sticky top-0">
        {renderNavContent()}
      </aside>
    </>
  );
}
