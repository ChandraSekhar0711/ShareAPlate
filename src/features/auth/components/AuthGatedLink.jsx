'use client';

import Link from 'next/link';
import { useAuthGate } from '../hooks/useAuthGate';

export function AuthGatedLink({
  href,
  reason = '',
  redirectTo,
  onClick,
  children,
  ...props
}) {
  const { isAuthenticated, openLoginPrompt } = useAuthGate();

  const handleClick = (e) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;

    if (!isAuthenticated) {
      e.preventDefault();
      openLoginPrompt({
        redirectTo: redirectTo || href,
        reason,
      });
    }
  };

  return (
    <Link href={href} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
