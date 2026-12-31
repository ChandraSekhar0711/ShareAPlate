'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, Chrome, Apple } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { BrandMark } from '@/assets/icons/BrandMark';
import { ROUTES } from '@/lib/constants/routes';
import { useAuth } from '../hooks/useAuth';
import { loginSchema } from '../schemas/authSchema';
import { getAuthErrorMessage } from '../services/authService';
import { getSafeRedirectPath } from '../utils/redirectUtils';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, login, socialLogin } = useAuth();
  const redirectTarget = getSafeRedirectPath(searchParams.get('redirect'), ROUTES.DASHBOARD);

  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: true });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState('');

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(redirectTarget);
    }
  }, [authLoading, user, redirectTarget, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const parsed = loginSchema.safeParse(formData);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your inputs.');
      return;
    }

    setLoading(true);
    try {
      await login(parsed.data);
      router.replace(redirectTarget);
    } catch (err) {
      setError(getAuthErrorMessage(err?.code));
    } finally {
      setLoading(false);
    }
  };

  const handleSocial = async (provider) => {
    setError('');
    setSocialLoading(provider);
    try {
      await socialLogin(provider, formData.rememberMe);
      router.replace(redirectTarget);
    } catch (err) {
      setError(getAuthErrorMessage(err?.code));
    } finally {
      setSocialLoading('');
    }
  };

  const registerHref = searchParams.get('redirect')
    ? `${ROUTES.REGISTER}?redirect=${encodeURIComponent(redirectTarget)}`
    : ROUTES.REGISTER;

  return (
    <div className="w-full max-w-md mx-auto rounded-2xl border border-[#E5DCCB] dark:border-[#26332D] bg-[#FFFDF9] dark:bg-[#161E1A] p-6 sm:p-9 space-y-6">
      <div className="space-y-2.5 text-center">
        <Link
          href={ROUTES.HOME}
          className="inline-flex items-center gap-2.5 text-lg font-editorial font-medium text-[#183228] dark:text-[#F4F0E8]"
        >
          <BrandMark className="w-8 h-8" />
          <span>ShareAPlate</span>
        </Link>
        <h1 className="font-editorial text-2xl sm:text-3xl font-medium text-[#183228] dark:text-[#F4F0E8] tracking-[-0.015em]">
          Welcome back
        </h1>
        <p className="text-sm text-[#4A554E] dark:text-[#B9C4BA]">
          Sign in to share meals, claim pickups, and track neighborhood impact.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSocial('Google')}
          disabled={loading || Boolean(socialLoading)}
          className="w-full h-11 rounded-md border-[#D8CEBC] bg-[#FBF8F3] hover:bg-[#EFE7D8] text-[#183228] dark:border-[#2D3B34] dark:bg-[#101613] dark:hover:bg-[#1C2620] dark:text-[#F4F0E8]"
        >
          <Chrome className="w-4 h-4 mr-2" />
          {socialLoading === 'Google' ? 'Signing in...' : 'Google'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSocial('Apple')}
          disabled={loading || Boolean(socialLoading)}
          className="w-full h-11 rounded-md border-[#D8CEBC] bg-[#FBF8F3] hover:bg-[#EFE7D8] text-[#183228] dark:border-[#2D3B34] dark:bg-[#101613] dark:hover:bg-[#1C2620] dark:text-[#F4F0E8]"
        >
          <Apple className="w-4 h-4 mr-2" />
          {socialLoading === 'Apple' ? 'Signing in...' : 'Apple'}
        </Button>
      </div>

      <div className="relative">
        <Separator className="bg-[#E5DCCB] dark:bg-[#26332D]" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#FFFDF9] dark:bg-[#161E1A] px-3 text-xs text-[#636E5E] dark:text-[#9DA997]">
          or sign in with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email" className="text-[#183228] dark:text-[#F4F0E8]">
            Email Address
          </Label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#636E5E] dark:text-[#9DA997] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              id="login-email"
              type="email"
              placeholder="neighbor@example.com"
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              className="h-11 pl-9 rounded-md border-[#D8CEBC] bg-[#FBF8F3] text-[#183228] placeholder:text-[#7B8376] focus-visible:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8]"
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password" className="text-[#183228] dark:text-[#F4F0E8]">
              Password
            </Label>
            <Link
              href={ROUTES.FORGOT_PASSWORD}
              className="text-xs font-medium text-[#A45638] dark:text-[#D98F72] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#636E5E] dark:text-[#9DA997] absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
              className="h-11 pl-9 pr-10 rounded-md border-[#D8CEBC] bg-[#FBF8F3] text-[#183228] placeholder:text-[#7B8376] focus-visible:ring-[#A45638] dark:border-[#2D3B34] dark:bg-[#101613] dark:text-[#F4F0E8]"
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#636E5E] dark:text-[#9DA997] hover:text-[#183228] dark:hover:text-[#F4F0E8]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#4A554E] dark:text-[#B9C4BA] cursor-pointer">
          <input
            type="checkbox"
            checked={formData.rememberMe}
            onChange={(e) => setFormData((prev) => ({ ...prev, rememberMe: e.target.checked }))}
            className="rounded border-[#D8CEBC] accent-[#183228] dark:accent-[#8FB394]"
          />
          <span>Keep me signed in on this device</span>
        </label>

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
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      <div className="pt-2 text-center text-sm text-[#4A554E] dark:text-[#B9C4BA]">
        <p>
          New to ShareAPlate?{' '}
          <Link href={registerHref} className="font-semibold text-[#183228] dark:text-[#F4F0E8] underline underline-offset-4 decoration-[#A45638]/60 hover:text-[#A45638] dark:hover:text-[#D98F72]">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
