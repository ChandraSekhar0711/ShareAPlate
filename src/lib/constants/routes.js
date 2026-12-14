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
  REQUESTS: '/requests',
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
  { label: 'Nearby Map', href: ROUTES.NEARBY },
  { label: 'Donate', href: ROUTES.DONATE },
  { label: 'About', href: ROUTES.ABOUT },
];

export const DASHBOARD_NAV_ITEMS = [
  { label: 'Overview', href: ROUTES.DASHBOARD, icon: 'LayoutDashboard' },
  { label: 'Browse Food', href: ROUTES.FOOD, icon: 'UtensilsCrossed' },
  { label: 'Nearby Map', href: ROUTES.NEARBY, icon: 'MapPin' },
  { label: 'Donate Meal', href: ROUTES.DONATE, icon: 'PlusCircle' },
  { label: 'Requests', href: ROUTES.REQUESTS, icon: 'HandHeart' },
  { label: 'My Listings', href: ROUTES.MY_LISTINGS, icon: 'ClipboardList' },
  { label: 'Impact', href: ROUTES.IMPACT, icon: 'BarChart3' },
  { label: 'Notifications', href: ROUTES.NOTIFICATIONS, icon: 'Bell' },
  { label: 'Profile', href: ROUTES.PROFILE, icon: 'User' },
];

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', href: ROUTES.ADMIN, icon: 'ShieldCheck' },
  { label: 'Users', href: ROUTES.ADMIN_USERS, icon: 'Users' },
  { label: 'Listings', href: ROUTES.ADMIN_LISTINGS, icon: 'Package' },
  { label: 'Reports', href: ROUTES.ADMIN_REPORTS, icon: 'Flag' },
];
