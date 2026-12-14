const STORAGE_KEY = 'shareaplate_notifications_v1';

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    type: 'reservation',
    title: 'Pickup confirmed for Vegetable Curry Trays',
    message: 'Community Harvest Kitchen confirmed your pickup code SAP-482 for Riverside.',
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: 'notif-2',
    type: 'nearby',
    title: 'Fresh Sourdough & Produce posted 0.4 mi away',
    message: 'James Chen shared a 10-serving bakery and produce basket in Downtown District.',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: 'notif-3',
    type: 'impact',
    title: 'Monthly waste-reduction milestone reached',
    message: 'Your shared meals helped prevent an estimated 38 lbs of CO2 emissions this month.',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    read: true,
  },
];

function readLocal() {
  if (typeof window === 'undefined') return INITIAL_NOTIFICATIONS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_NOTIFICATIONS;
  }
}

function writeLocal(items) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export async function fetchNotifications() {
  return readLocal();
}

export async function markNotificationRead(id) {
  const next = readLocal().map((item) => (item.id === id ? { ...item, read: true } : item));
  writeLocal(next);
  return next;
}

export async function markAllNotificationsRead() {
  const next = readLocal().map((item) => ({ ...item, read: true }));
  writeLocal(next);
  return next;
}
