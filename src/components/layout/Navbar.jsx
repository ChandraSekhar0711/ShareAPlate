'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  Home,
  UtensilsCrossed,
  PlusCircle,
  BookOpen,
  LogIn,
  LayoutDashboard,
  Sun,
  Moon,
  ShoppingBag,
  User,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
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
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const isDark = mounted && resolvedTheme === 'dark';

  const isLinkActive = (item) => {
    if (item.href && !item.href.startsWith('/#') && pathname === item.href) {
      return true;
    }
    if (item.children) {
      return item.children.some(
        (child) => !child.href.startsWith('/#') && pathname === child.href
      );
    }
    return false;
  };

  const mobileDockItems = [
    { label: 'Home', href: ROUTES.HOME, icon: Home },
    { label: 'Discover', href: ROUTES.FOOD, icon: UtensilsCrossed },
    user
      ? { label: 'Claims', href: ROUTES.MY_CLAIMS, icon: ShoppingBag }
      : { label: 'Journal', href: ROUTES.JOURNAL, icon: BookOpen },
    { label: 'Donate', href: ROUTES.DONATE, icon: PlusCircle },
    user
      ? { label: 'Profile', href: ROUTES.PROFILE, icon: User }
      : { label: 'Login', href: ROUTES.LOGIN, icon: LogIn },
  ];

  const renderDesktopLink = (item) => {
    const active = isLinkActive(item);
    const baseCls = `relative py-1 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] rounded-xs after:content-[''] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#183228] dark:after:bg-[#E7DFCE] after:transition-transform after:duration-200 after:origin-left ${
      active
        ? 'text-[#183228] dark:text-[#F4F0E8] after:scale-x-100'
        : 'text-[#4A554E] hover:text-[#183228] dark:text-[#B9C4BA] dark:hover:text-[#F4F0E8] after:scale-x-0 hover:after:scale-x-100'
    }`;

    if (item.children?.length) {
      const isOpen = openDropdown === item.label;
      return (
        <div
          key={item.label}
          ref={dropdownRef}
          className="relative"
          onMouseEnter={() => setOpenDropdown(item.label)}
          onMouseLeave={() => setOpenDropdown(null)}
        >
          <button
            type="button"
            aria-expanded={isOpen}
            aria-haspopup="menu"
            onClick={() =>
              setOpenDropdown((prev) => (prev === item.label ? null : item.label))
            }
            className={`inline-flex items-center gap-1 cursor-pointer ${baseCls}`}
          >
            <span>{item.label}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {isOpen && (
            <div
              role="menu"
              aria-label={`${item.label} navigation`}
              className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-72 z-50"
            >
              <div className="rounded-xl border border-[#DDD2BE] bg-[#FFFDF9] p-1.5 shadow-[0_16px_36px_-18px_rgba(24,50,40,0.2)] dark:border-[#2A3731] dark:bg-[#151D19]">
                {item.children.map((child) => {
                  const childActive =
                    !child.href.startsWith('/#') && pathname === child.href;
                  return (
                    <Link
                      key={child.label}
                      href={child.href}
                      role="menuitem"
                      onClick={() => setOpenDropdown(null)}
                      className={`block rounded-lg px-3.5 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] ${
                        childActive
                          ? 'bg-[#EFE7D8] dark:bg-[#1E2A24]'
                          : 'hover:bg-[#F5EFE3] dark:hover:bg-[#1A241F]'
                      }`}
                    >
                      <span className="block text-[13.5px] font-semibold text-[#183228] dark:text-[#F4F0E8]">
                        {child.label}
                      </span>
                      <span className="block text-xs text-[#5B665D] dark:text-[#A4B0A6] mt-0.5 leading-snug">
                        {child.description}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    const needsAuth = !item.href.startsWith('/#') && isProtectedRoute(item.href);
    if (needsAuth) {
      return (
        <AuthGatedLink
          key={item.href}
          href={item.href}
          reason={`Sign in to access ${item.label}.`}
          className={baseCls}
        >
          {item.label}
        </AuthGatedLink>
      );
    }
    return (
      <Link key={item.href} href={item.href} className={baseCls}>
        {item.label}
      </Link>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#E5DCCB] bg-[#FBF8F3]/95 backdrop-blur-md dark:border-[#25302B] dark:bg-[#101613]/95">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Brand Wordmark */}
          <Link
            href={ROUTES.HOME}
            className="flex items-center gap-2 sm:gap-2.5 text-[18px] sm:text-[20px] font-editorial font-bold tracking-[-0.015em] text-[#183228] dark:text-[#F4F0E8] whitespace-nowrap shrink-0 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] rounded-xs"
          >
            <BrandMark className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            <span>ShareAPlate</span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-7"
            aria-label="Primary navigation"
          >
            {PUBLIC_NAV_ITEMS.map((item) => renderDesktopLink(item))}
          </nav>

          {/* Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#4A554E] hover:text-[#183228] hover:bg-[#EFE7D8] dark:text-[#B9C4BA] dark:hover:text-[#F4F0E8] dark:hover:bg-[#1A241F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638]"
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
              className="px-3 py-1.5 text-[13.5px] font-medium text-[#4A554E] hover:text-[#183228] dark:text-[#B9C4BA] dark:hover:text-[#F4F0E8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] rounded-xs"
            >
              {user ? 'Profile' : 'Log in'}
            </Link>
            <Link
              href={user ? ROUTES.DASHBOARD : ROUTES.REGISTER}
              className="inline-flex items-center justify-center h-9 px-5 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A45638] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF8F3] dark:focus-visible:ring-offset-[#101613]"
            >
              {user ? 'Open Workspace' : 'Join ShareAPlate'}
            </Link>
          </div>

          {/* Mobile Header Actions */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#183228] hover:bg-[#EFE7D8] dark:text-[#F4F0E8] dark:hover:bg-[#1A241F] transition-colors cursor-pointer"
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
              href={user ? ROUTES.DASHBOARD : ROUTES.REGISTER}
              className="inline-flex items-center justify-center h-9 px-3.5 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:text-[#15261F] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {user ? (
                <>
                  <LayoutDashboard className="w-3.5 h-3.5 mr-1" />
                  Workspace
                </>
              ) : (
                'Join'
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu-drawer"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#DDD2BE] text-[#183228] hover:bg-[#EFE7D8] dark:border-[#2C3A33] dark:text-[#F4F0E8] dark:hover:bg-[#1A241F] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu-drawer"
          className="lg:hidden fixed inset-0 top-16 z-40 flex flex-col bg-[#FBF8F3] dark:bg-[#101613] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <div className="flex-1 px-4 sm:px-6 py-6 sm:py-7 pb-28 space-y-6">
            <div className="divide-y divide-[#E5DCCB] dark:divide-[#25302B] border-b border-[#E5DCCB] dark:border-[#25302B]">
              <Link
                href={ROUTES.HOME}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between py-3.5 text-base font-medium text-[#183228] dark:text-[#F4F0E8]"
              >
                <span>Home</span>
                <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72]" aria-hidden="true" />
              </Link>
              {PUBLIC_NAV_ITEMS.filter((i) => !i.children).map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-3.5 text-base font-medium text-[#183228] dark:text-[#F4F0E8]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-4 h-4 text-[#A45638] dark:text-[#D98F72]" aria-hidden="true" />
                </Link>
              ))}
            </div>

            {PUBLIC_NAV_ITEMS.filter((i) => i.children).map((group) => (
              <div key={group.label} className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A45638] dark:text-[#D98F72]">
                  {group.label}
                </p>
                <div className="divide-y divide-[#E5DCCB]/80 dark:divide-[#25302B] border-t border-b border-[#E5DCCB]/80 dark:border-[#25302B]">
                  {group.children.map((child) => (
                    <Link
                      key={child.label}
                      href={child.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-3"
                    >
                      <span className="block text-sm font-semibold text-[#183228] dark:text-[#F4F0E8]">
                        {child.label}
                      </span>
                      <span className="block text-xs text-[#5B665D] dark:text-[#A4B0A6] mt-0.5">
                        {child.description}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            <div className="pt-2 grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
              <Link
                href={user ? ROUTES.PROFILE : ROUTES.LOGIN}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center h-11 px-3 rounded-md border border-[#183228]/25 text-sm font-semibold text-[#183228] hover:bg-[#EFE7D8]/70 dark:border-[#394A43] dark:text-[#F4F0E8] transition-colors whitespace-nowrap"
              >
                {user ? 'Profile' : 'Log in'}
              </Link>
              <Link
                href={user ? ROUTES.DASHBOARD : ROUTES.REGISTER}
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center h-11 px-3 rounded-md bg-[#183228] text-sm font-semibold text-[#FBF8F3] dark:bg-[#E7DFCE] dark:text-[#15261F] whitespace-nowrap"
              >
                {user ? 'Open Workspace' : 'Join ShareAPlate'}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 border-t border-[#E5DCCB] bg-[#FBF8F3]/98 dark:border-[#25302B] dark:bg-[#101613]/98 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto max-w-md px-1.5 sm:px-2 py-1">
          <div className="grid grid-cols-5 gap-0.5">
            {mobileDockItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              const needsAuth = isProtectedRoute(item.href);
              const cls = `flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-md transition-colors ${
                active
                  ? 'text-[#183228] dark:text-[#E7DFCE] font-semibold'
                  : 'text-[#5B665D] hover:text-[#183228] dark:text-[#A4B0A6] dark:hover:text-[#F4F0E8]'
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
                    <span className="text-[10px] leading-none truncate max-w-full">
                      {item.label}
                    </span>
                  </AuthGatedLink>
                );
              }

              return (
                <Link key={item.label} href={item.href} className={cls}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-[10px] leading-none truncate max-w-full">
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
