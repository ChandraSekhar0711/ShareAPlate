import { NextResponse } from 'next/server';
import { getPublicPushConfig } from '@/lib/firebase/pushConfig';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getPublicPushConfig(), {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
