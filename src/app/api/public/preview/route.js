import { NextResponse } from 'next/server';
import { getAdminDb, isFirebaseAdminConfigured } from '@/lib/firebase/admin';
import {
  buildMonthlyHistory,
  buildPublicImpactSummary,
  isActivePublicPreviewListing,
  toPublicListingPreview,
} from '@/features/food-listings/utils/publicListing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const AUTH_FAILURE_COOLDOWN_MS = 5 * 60 * 1000;
let adminAuthFailedAt = 0;

function toIsoDate(value) {
  if (!value) return new Date().toISOString();
  if (typeof value?.toDate === 'function') {
    return value.toDate().toISOString();
  }
  if (typeof value === 'number') {
    return new Date(value).toISOString();
  }
  return String(value);
}

function isAdminAuthFailure(error) {
  const code = error?.code;
  const msg = String(error?.message || '');
  return (
    code === 16 ||
    code === '16' ||
    code === 7 ||
    code === '7' ||
    code === 'UNAUTHENTICATED' ||
    code === 'unauthenticated' ||
    code === 'PERMISSION_DENIED' ||
    code === 'permission-denied' ||
    msg.includes('16 UNAUTHENTICATED') ||
    msg.includes('7 PERMISSION_DENIED') ||
    msg.includes('invalid authentication credentials')
  );
}

export async function GET() {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  if (adminAuthFailedAt && Date.now() - adminAuthFailedAt < AUTH_FAILURE_COOLDOWN_MS) {
    return NextResponse.json({ configured: false }, { status: 200 });
  }

  try {
    const adminDb = getAdminDb();
    if (!adminDb) {
      return NextResponse.json({ configured: false }, { status: 200 });
    }

    const snap = await adminDb.collection('food_listings').limit(200).get();
    adminAuthFailedAt = 0;

    const docs = snap.docs
      .map((docSnap) => {
        const data = docSnap.data() || {};
        return {
          id: docSnap.id,
          ...data,
          createdAt: toIsoDate(data.createdAt),
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const summary = buildPublicImpactSummary(docs);
    const monthlyHistory = buildMonthlyHistory(docs);
    const activePreviewRaw = docs.find((item) => isActivePublicPreviewListing(item));
    const previewListing = activePreviewRaw
      ? toPublicListingPreview(activePreviewRaw)
      : null;

    return NextResponse.json(
      {
        configured: true,
        previewListing,
        stats: summary,
        monthlyHistory,
      },
      { status: 200 }
    );
  } catch (err) {
    if (isAdminAuthFailure(err)) {
      // Cache auth failure briefly so guest loads fall back immediately without repeated failed RPCs
      adminAuthFailedAt = Date.now();
      return NextResponse.json({ configured: false }, { status: 200 });
    }

    return NextResponse.json({ configured: false }, { status: 200 });
  }
}
