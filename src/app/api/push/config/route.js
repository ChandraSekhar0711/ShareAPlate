import { NextResponse } from 'next/server';
import { isFirebaseAdminConfigured } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

function stripWrappingQuotes(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

export async function GET() {
  const rawVapidKey =
    process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
    process.env.FIREBASE_VAPID_KEY ||
    '';

  const vapidKey = rawVapidKey ? stripWrappingQuotes(rawVapidKey) : '';

  return NextResponse.json(
    {
      vapidKey,
      vapidConfigured: vapidKey.length > 10,
      serverConfigured: isFirebaseAdminConfigured(),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
