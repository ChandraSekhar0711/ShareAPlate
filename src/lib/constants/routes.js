export const ROUTES = {
  // Public
  HOME: '/',
  ABOUT: '/about',

  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',

  // Dashboard
  DASHBOARD: '/dashboard',
  DONATE: '/donate',
  FOOD: '/food',
  NEARBY: '/nearby',
  MY_CLAIMS: '/my-claims',
  MY_LISTINGS: '/my-listings',
  PROFILE: '/profile',
  NOTIFICATIONS: '/notifications',
  IMPACT: '/impact',

  // Admin
  ADMIN: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_LISTINGS: '/admin/listings',
  ADMIN_REPORTS: '/admin/reports',
};

export const PUBLIC_NAV_ITEMS = [
  { label: 'Browse Food', href: ROUTES.FOOD },
  { label: 'Donate Food', href: ROUTES.DONATE },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Community Impact', href: '/#impact' },
  { label: 'About Us', href: ROUTES.ABOUT },
];

export const DASHBOARD_NAV_ITEMS = [
  { label: 'Overview', href: ROUTES.DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Browse Food', href: ROUTES.FOOD, icon: 'UtensilsCrossed' },
  { label: 'My Claims', href: ROUTES.MY_CLAIMS, icon: 'ShoppingBag' },
  { label: 'My Listings', href: ROUTES.MY_LISTINGS, icon: 'ClipboardList' },
  { label: 'Notifications', href: ROUTES.NOTIFICATIONS, icon: 'Bell' },
];

export const DASHBOARD_SECONDARY_NAV_ITEMS = [
  { label: 'Donate Food', href: ROUTES.DONATE, icon: 'PlusCircle' },
  { label: 'Impact', href: ROUTES.IMPACT, icon: 'BarChart3' },
  { label: 'Profile', href: ROUTES.PROFILE, icon: 'User' },
];

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', href: ROUTES.ADMIN, icon: 'ShieldCheck' },
  { label: 'Users', href: ROUTES.ADMIN_USERS, icon: 'Users' },
  { label: 'Listings', href: ROUTES.ADMIN_LISTINGS, icon: 'Package' },
  { label: 'Reports', href: ROUTES.ADMIN_REPORTS, icon: 'Flag' },
];
