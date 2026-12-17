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

function isFirestoreAuthError(error) {
  const code = error?.code;
  const msg = String(error?.message || '');
  return (
    code === 16 ||
    code === '16' ||
    code === 'UNAUTHENTICATED' ||
    code === 'unauthenticated' ||
    msg.includes('16 UNAUTHENTICATED') ||
    msg.includes('invalid authentication credentials')
  );
}

function resolveProjectId(decoded) {
  return (
    decoded?.aud ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    process.env.FIREBASE_ADMIN_PROJECT_ID ||
    'shareaplate-bb59a'
  );
}

async function upsertTokenViaUserFirestoreRest({ projectId, docId, uid, token, idToken }) {
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
    `/databases/(default)/documents/fcm_tokens/${encodeURIComponent(docId)}` +
    '?updateMask.fieldPaths=userId&updateMask.fieldPaths=token&updateMask.fieldPaths=updatedAt';

  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      fields: {
        userId: { stringValue: uid },
        token: { stringValue: token },
        updatedAt: { timestampValue: new Date().toISOString() },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Firestore REST upsert failed (${res.status}): ${errText}`);
  }
}

async function deleteTokenViaUserFirestoreRest({ projectId, docId, idToken }) {
  const url =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
    `/databases/(default)/documents/fcm_tokens/${encodeURIComponent(docId)}`;

  const res = await fetch(url, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (!res.ok && res.status !== 404) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Firestore REST delete failed (${res.status}): ${errText}`);
  }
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
    if (isFirestoreAuthError(error)) {
      try {
        await upsertTokenViaUserFirestoreRest({
          projectId: resolveProjectId(decoded),
          docId,
          uid: decoded.uid,
          token: parsed.data.token,
          idToken,
        });
        return NextResponse.json({ ok: true, configured: true });
      } catch (restError) {
        console.error(
          '[Push Token POST] Firestore write failed:',
          restError?.message || error?.code || 'unknown'
        );
        return NextResponse.json(
          { error: 'Unable to save push notification token right now.' },
          { status: 500 }
        );
      }
    }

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
    if (isFirestoreAuthError(error)) {
      try {
        await deleteTokenViaUserFirestoreRest({
          projectId: resolveProjectId(decoded),
          docId,
          idToken,
        });
        return NextResponse.json({ ok: true, configured: true });
      } catch (restError) {
        console.error(
          '[Push Token DELETE] Firestore delete failed:',
          restError?.message || error?.code || 'unknown'
        );
        return NextResponse.json(
          { error: 'Unable to remove push notification token right now.' },
          { status: 500 }
        );
      }
    }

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
