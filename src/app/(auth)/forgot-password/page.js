'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BrandMark } from '@/assets/icons/BrandMark';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { forgotPasswordSchema } from '@/features/auth/schemas/authSchema';
import { getAuthErrorMessage } from '@/features/auth/services/authService';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(parsed.data.email);
      setSubmitted(true);
    } catch (err) {
      setError(getAuthErrorMessage(err?.code));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-background flex items-center justify-center p-6 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 subtle-grid-bg" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 ambient-hero-glow" />
      <div className="relative w-full max-w-md rounded-[24px] border border-border bg-card p-7 sm:p-9 shadow-soft-lg space-y-6">
        <Link
          href={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-base font-display font-semibold text-foreground">
            <BrandMark className="w-7 h-7" />
            <span>ShareAPlate</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground tracking-tight">
            {submitted ? 'Check your inbox' : 'Reset your password'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {submitted
              ? `We sent password reset instructions to ${email}.`
              : 'Enter the email associated with your account and we will send a reset link.'}
          </p>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-background p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Did not receive the email? Check your spam folder or try sending again with another address.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setSubmitted(false)}
              >
                Try Another Email
              </Button>
              <Button asChild className="flex-1">
                <Link href={ROUTES.LOGIN}>Return to Sign In</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-email">Email Address</Label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="neighbor@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 bg-input-background"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
