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
    <main className="min-h-screen overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8] flex items-center justify-center p-5 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#E5DCCB] dark:border-[#26332D] bg-[#FFFDF9] dark:bg-[#161E1A] p-6 sm:p-9 space-y-6">
        <Link
          href={ROUTES.LOGIN}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6754] dark:text-[#A9B79F] hover:text-[#183228] dark:hover:text-[#F4F0E8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to sign in
        </Link>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-base font-editorial font-medium text-[#183228] dark:text-[#F4F0E8]">
            <BrandMark className="w-7 h-7" />
            <span>ShareAPlate</span>
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[#183228] dark:text-[#F4F0E8] tracking-[-0.015em]">
            {submitted ? 'Check your inbox' : 'Reset your password'}
          </h1>
          <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
            {submitted
              ? `We sent password reset instructions to ${email}.`
              : 'Enter the email associated with your account and we will send a reset link.'}
          </p>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="rounded-md border border-[#C6D5C0] dark:border-[#2C4231] bg-[#ECF0E8] dark:bg-[#162219] p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#3F5E45] dark:text-[#9FC0A3] shrink-0 mt-0.5" />
              <p className="text-xs text-[#4A554E] dark:text-[#B9C4BA] leading-relaxed">
                Did not receive the email? Check your spam folder or try sending again with another address.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1 h-11 rounded-md border-[#183228]/25 bg-[#FBF8F3] hover:bg-[#EDE6D8] text-[#183228] dark:border-[#C2CCC4]/30 dark:bg-transparent dark:hover:bg-[#1E2B23] dark:text-[#ECE5D7]"
                onClick={() => setSubmitted(false)}
              >
                Try Another Email
              </Button>
              <Button
                asChild
                className="flex-1 h-11 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F]"
              >
                <Link href={ROUTES.LOGIN}>Return to Sign In</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-email" className="text-[#183228] dark:text-[#F4F0E8]">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#636E5E] dark:text-[#9DA997] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="neighbor@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 pl-9 rounded-md border-[#D8CEBC] bg-[#FBF8F3] text-[#183228] placeholder:text-[#7B8376] focus-visible:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8]"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-[#943E24] dark:text-[#F0B4A1]">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full h-11 rounded-md bg-[#183228] hover:bg-[#224538] text-[#FBF8F3] dark:bg-[#E7DFCE] dark:hover:bg-[#F2ECDF] dark:text-[#15261F] font-semibold"
              disabled={loading}
            >
              {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
