import { ROUTES } from '@/lib/constants/routes';

const AUTH_ROUTES = new Set([
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
]);

export const PROTECTED_ROUTE_PREFIXES = [
  ROUTES.DASHBOARD,
  ROUTES.DONATE,
  ROUTES.FOOD,
  ROUTES.NEARBY,
  ROUTES.MY_CLAIMS,
  ROUTES.MY_LISTINGS,
  ROUTES.PROFILE,
  ROUTES.NOTIFICATIONS,
  ROUTES.IMPACT,
  ROUTES.ADMIN,
];

export function isProtectedRoute(pathname = '') {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function getSafeRedirectPath(rawPath, fallback = ROUTES.DASHBOARD) {
  if (typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();

  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\')
  ) {
    return fallback;
  }

  const pathnameOnly = trimmed.split('?')[0];
  if (AUTH_ROUTES.has(pathnameOnly)) {
    return fallback;
  }

  return trimmed;
}

export function buildLoginRedirectUrl(targetPath) {
  const safeTarget = getSafeRedirectPath(targetPath, '');
  if (!safeTarget) return ROUTES.LOGIN;
  return `${ROUTES.LOGIN}?redirect=${encodeURIComponent(safeTarget)}`;
}
