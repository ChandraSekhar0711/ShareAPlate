import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { FieldValue } from 'firebase-admin/firestore';
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
} from '@/lib/firebase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const tokenPayloadSchema = z.object({
  token: z.string().trim().min(20).max(4096),
});

function extractBearerToken(request) {
  const header = request.headers.get('authorization') || '';
  if (!header.toLowerCase().startsWith('bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function getTokenDocId(uid, fcmToken) {
  return crypto
    .createHash('sha256')
    .update(`${uid}:${fcmToken}`)
    .digest('hex');
}

export async function POST(request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        reason: 'Firebase Admin SDK is not configured on the server.',
      },
      { status: 200 }
    );
  }

  const adminAuth = getAdminAuth();
  const db = getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { error: 'Push notification service is temporarily unavailable.' },
      { status: 503 }
    );
  }

  const idToken = extractBearerToken(request);
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(idToken);
  } catch {
    return NextResponse.json({ error: 'Invalid authentication token.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = tokenPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid FCM registration token.' }, { status: 400 });
  }

  const docId = getTokenDocId(decoded.uid, parsed.data.token);

  try {
    await db.collection('fcm_tokens').doc(docId).set(
      {
        userId: decoded.uid,
        token: parsed.data.token,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({ ok: true, configured: true });
  } catch (error) {
    console.error(
      '[Push Token POST] Firestore write failed:',
      error?.code ?? 'unknown',
      error?.message || ''
    );
    return NextResponse.json(
      { error: 'Unable to save push notification token right now.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ ok: false, configured: false }, { status: 200 });
  }

  const adminAuth = getAdminAuth();
  const db = getAdminDb();
  if (!adminAuth || !db) {
    return NextResponse.json(
      { error: 'Push notification service is temporarily unavailable.' },
      { status: 503 }
    );
  }

  const idToken = extractBearerToken(request);
  if (!idToken) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(idToken);
  } catch {
    return NextResponse.json({ error: 'Invalid authentication token.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = tokenPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid FCM registration token.' }, { status: 400 });
  }

  const docId = getTokenDocId(decoded.uid, parsed.data.token);

  try {
    await db.collection('fcm_tokens').doc(docId).delete();
    return NextResponse.json({ ok: true, configured: true });
  } catch (error) {
    console.error(
      '[Push Token DELETE] Firestore delete failed:',
      error?.code ?? 'unknown',
      error?.message || ''
    );
    return NextResponse.json(
      { error: 'Unable to remove push notification token right now.' },
      { status: 500 }
    );
  }
}
