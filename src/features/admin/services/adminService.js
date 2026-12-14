const USERS_KEY = 'shareaplate_admin_users_v1';
const REPORTS_KEY = 'shareaplate_admin_reports_v1';

const INITIAL_USERS = [
  {
    id: 'usr-1',
    name: 'Elena Patel',
    email: 'elena.patel@example.org',
    role: 'donor',
    neighborhood: 'Maple Heights',
    verified: true,
    status: 'active',
    mealsShared: 42,
  },
  {
    id: 'usr-2',
    name: 'James Chen',
    email: 'james@hearthgrain.org',
    role: 'donor',
    neighborhood: 'Downtown District',
    verified: true,
    status: 'active',
    mealsShared: 118,
  },
  {
    id: 'usr-3',
    name: 'Aisha Morales',
    email: 'aisha.m@riversideaid.org',
    role: 'volunteer',
    neighborhood: 'Riverside',
    verified: true,
    status: 'active',
    mealsShared: 64,
  },
  {
    id: 'usr-4',
    name: 'David Kim',
    email: 'david.kim@example.org',
    role: 'recipient',
    neighborhood: 'Green Valley',
    verified: false,
    status: 'active',
    mealsShared: 3,
  },
];

const INITIAL_REPORTS = [
  {
    id: 'rep-1',
    targetType: 'listing',
    targetTitle: 'Late-night Catering Sandwiches',
    reporter: 'Aisha Morales',
    reason: 'Missing allergen labeling for dairy and tree nuts',
    severity: 'medium',
    status: 'open',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'rep-2',
    targetType: 'user',
    targetTitle: 'Unclaimed Pickup No-Show',
    reporter: 'James Chen',
    reason: 'Reservation was not collected within the agreed 2-hour window',
    severity: 'low',
    status: 'open',
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
  },
];

function readStore(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStore(key, data) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(data));
}

export async function fetchAdminUsers() {
  return readStore(USERS_KEY, INITIAL_USERS);
}

export async function toggleUserVerification(userId) {
  const next = readStore(USERS_KEY, INITIAL_USERS).map((u) =>
    u.id === userId ? { ...u, verified: !u.verified } : u
  );
  writeStore(USERS_KEY, next);
  return next;
}

export async function toggleUserStatus(userId) {
  const next = readStore(USERS_KEY, INITIAL_USERS).map((u) =>
    u.id === userId
      ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' }
      : u
  );
  writeStore(USERS_KEY, next);
  return next;
}

export async function fetchAdminReports() {
  return readStore(REPORTS_KEY, INITIAL_REPORTS);
}

export async function resolveAdminReport(reportId, resolution = 'resolved') {
  const next = readStore(REPORTS_KEY, INITIAL_REPORTS).map((r) =>
    r.id === reportId ? { ...r, status: resolution } : r
  );
  writeStore(REPORTS_KEY, next);
  return next;
}
