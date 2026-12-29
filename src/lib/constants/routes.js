export const ROUTES = {
  // Public
  HOME: '/',
  ABOUT: '/about',
  JOURNAL: '/journal',
  VOLUNTEER: '/volunteer',
  PARTNERS: '/partners',
  EVENTS: '/events',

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

export const COMMUNITY_DROPDOWN_ITEMS = [
  {
    label: 'Community Stories',
    href: '/#stories',
    description: 'How donors, volunteers, and groups share food.',
  },
  {
    label: 'Volunteer',
    href: ROUTES.VOLUNTEER,
    description: 'Explore ways to lend your time locally.',
  },
  {
    label: 'Events',
    href: ROUTES.EVENTS,
    description: 'Drives, workshops, and upcoming gatherings.',
  },
  {
    label: 'Campaigns',
    href: '/#campaigns',
    description: 'Planned initiatives and seasonal food drives.',
  },
  {
    label: 'Partners',
    href: ROUTES.PARTNERS,
    description: 'Collaborate as a kitchen, cafe, or NGO.',
  },
];

export const PUBLIC_NAV_ITEMS = [
  { label: 'Discover', href: '/#nearby-food' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Community', href: '/#stories', children: COMMUNITY_DROPDOWN_ITEMS },
  { label: 'Impact', href: '/#impact' },
  { label: 'Journal', href: ROUTES.JOURNAL },
  { label: 'About', href: ROUTES.ABOUT },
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
