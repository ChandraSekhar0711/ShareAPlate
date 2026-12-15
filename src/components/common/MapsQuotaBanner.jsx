'use client';

import { useEffect, useState } from 'react';

export function MapsQuotaBanner() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const trigger = () => {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    };

    const previousAuthFailure = window.gm_authFailure;
    window.gm_authFailure = (...args) => {
      trigger();
      if (typeof previousAuthFailure === 'function') {
        previousAuthFailure(...args);
      }
    };

    const origConsoleError = console.error;
    console.error = (...args) => {
      const msg = args.map((a) => String(a ?? '')).join(' ');
      if (/OverQuotaMapError|QuotaExceededError|OVER_QUERY_LIMIT/i.test(msg)) {
        trigger();
      }
      origConsoleError.apply(console, args);
    };

    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);

    return () => {
      window.gm_authFailure = previousAuthFailure;
      console.error = origConsoleError;
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  if (!quotaExceeded) return null;

  return (
    <div
      role="alert"
      className="sticky top-0 z-50 flex items-center justify-between gap-4 bg-amber-50 border-b border-amber-300 px-4 py-3 text-sm text-amber-900"
    >
      <p>
        <strong>Google Maps free demo quota reached.</strong> You can keep using
        the app, or upgrade to your own Google Cloud API key in AI Studio&apos;s
        Google Maps settings for higher limits.
      </p>
      <button
        type="button"
        onClick={() => setQuotaExceeded(false)}
        aria-label="Dismiss"
        className="shrink-0 rounded px-2 py-1 text-xs font-medium hover:bg-amber-200/60"
      >
        Dismiss
      </button>
    </div>
  );
}
