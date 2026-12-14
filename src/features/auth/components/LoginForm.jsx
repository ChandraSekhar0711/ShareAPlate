'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

export function LoginForm() {
  const router = useRouter();
  const { login, socialLogin } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: true });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState('');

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
      router.push(ROUTES.DASHBOARD);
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
      router.push(ROUTES.DASHBOARD);
    } catch (err) {
      setError(getAuthErrorMessage(err?.code));
    } finally {
      setSocialLoading('');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto rounded-xl border border-border bg-card p-6 sm:p-8 space-y-6">
      <div className="space-y-2 text-center">
        <Link
          href={ROUTES.HOME}
          className="inline-flex items-center gap-2 text-lg font-display font-semibold text-foreground"
        >
          <BrandMark className="w-7 h-7" />
          <span>ShareAPlate</span>
        </Link>
        <h1 className="font-display text-2xl font-semibold text-foreground">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to share meals, claim pickups, and track neighborhood impact.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSocial('Google')}
          disabled={loading || Boolean(socialLoading)}
          className="w-full"
        >
          <Chrome className="w-4 h-4 mr-2" />
          {socialLoading === 'Google' ? 'Signing in...' : 'Google'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleSocial('Apple')}
          disabled={loading || Boolean(socialLoading)}
          className="w-full"
        >
          <Apple className="w-4 h-4 mr-2" />
          {socialLoading === 'Apple' ? 'Signing in...' : 'Apple'}
        </Button>
      </div>

      <div className="relative">
        <Separator />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-3 text-xs text-muted-foreground">
          or sign in with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email Address</Label>
          <div className="relative">
            <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              id="login-email"
              type="email"
              placeholder="neighbor@example.com"
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              className="pl-9 bg-input-background"
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Password</Label>
            <Link
              href={ROUTES.FORGOT_PASSWORD}
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
              className="pl-9 pr-10 bg-input-background"
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={formData.rememberMe}
            onChange={(e) => setFormData((prev) => ({ ...prev, rememberMe: e.target.checked }))}
            className="rounded border-border"
          />
          <span>Keep me signed in on this device</span>
        </label>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      <div className="pt-2 text-center text-sm text-muted-foreground space-y-2">
        <p>
          New to ShareAPlate?{' '}
          <Link href={ROUTES.REGISTER} className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
        <p className="text-xs">
          Just exploring?{' '}
          <Link href={ROUTES.DASHBOARD} className="underline hover:text-foreground">
            Continue to dashboard preview
          </Link>
        </p>
      </div>
    </div>
  );
}
