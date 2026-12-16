function stripWrappingQuotes(value) {
  const trimmed = String(value || '').trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function normalizePrivateKey(rawKey) {
  return stripWrappingQuotes(rawKey)
    .replace(/\r\n/g, '\n')
    .replace(/\\\\n/g, '\n')
    .replace(/\\n/g, '\n')
    .trim();
}

export function resolveServiceAccountCredential() {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (rawJson && rawJson.trim()) {
    try {
      const cleaned = stripWrappingQuotes(rawJson);
      const parsed = JSON.parse(cleaned);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: String(parsed.project_id).trim(),
          clientEmail: String(parsed.client_email).trim(),
          privateKey: normalizePrivateKey(parsed.private_key),
        };
      }
    } catch {
      // Fall through to individual FIREBASE_ADMIN_* environment variables
    }
  }

  const projectId =
    process.env.FIREBASE_ADMIN_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

  if (projectId && clientEmail && privateKey) {
    return {
      projectId: stripWrappingQuotes(projectId).trim(),
      clientEmail: stripWrappingQuotes(clientEmail).trim(),
      privateKey: normalizePrivateKey(privateKey),
    };
  }

  return null;
}

export function isFirebaseAdminConfigured() {
  return Boolean(resolveServiceAccountCredential());
}

export function getPublicPushConfig() {
  const rawVapidKey =
    process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ||
    process.env.FIREBASE_VAPID_KEY ||
    '';
  const vapidKey = rawVapidKey ? stripWrappingQuotes(rawVapidKey) : '';

  return {
    vapidKey,
    vapidConfigured: vapidKey.length > 10,
    serverConfigured: isFirebaseAdminConfigured(),
  };
}
