import React, { useState } from 'react';
import {
  ShoppingBasket,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

type AuthMode = 'signin' | 'signup';

export const AuthScreen: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setInfoMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!supabase) {
      setError('Supabase client is not configured.');
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedName = displayName.trim();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && !trimmedName) {
      setError('Please enter your name so your family knows who added items.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setInfoMessage(null);

    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInError) {
          setError(signInError.message);
        }
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            data: {
              display_name: trimmedName,
            },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
        } else if (!data.session) {
          setInfoMessage(
            'Account created! Check your email to confirm your address, or disable email confirmation in Supabase Auth settings.'
          );
          setMode('signin');
          setPassword('');
        }
      }
    } catch {
      setError('Unable to reach authentication service. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-[#F7F8F6] text-[#1C2420]">
      <div className="w-full max-w-md bg-white rounded-2xl border border-stone-200/85 p-6 sm:p-8 shadow-[0_12px_32px_-16px_rgba(28,36,32,0.12)]">
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-10 h-10 rounded-xl bg-[#EAF3ED] text-[#2F6F4E] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <ShoppingBasket className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-[#1C2420] leading-tight">
              My Grocery List
            </p>
            <p className="text-xs text-[#5C6961]">Shared family shopping list</p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 p-1 rounded-xl bg-stone-200/70 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => switchMode('signin')}
            className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-white text-[#1C2420] shadow-xs'
                : 'text-[#5C6961] hover:text-[#1C2420]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => switchMode('signup')}
            className={`min-h-[40px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-white text-[#1C2420] shadow-xs'
                : 'text-[#5C6961] hover:text-[#1C2420]'
            }`}
          >
            Create Account
          </button>
        </div>

        <h1 className="font-display text-xl font-semibold text-[#1C2420] mb-1">
          {mode === 'signin'
            ? 'Welcome back'
            : 'Create a family account'}
        </h1>
        <p className="text-sm text-[#5C6961] mb-6">
          {mode === 'signin'
            ? 'Sign in to view, add, and check off groceries together.'
            : 'Register your family member account to share the grocery list.'}
        </p>

        {infoMessage && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-[#EAF3ED] text-[#255A3E] text-xs font-medium leading-relaxed"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{infoMessage}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 text-[#C23B3B] text-xs font-medium leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-medium text-[#5C6961] mb-1.5"
              >
                Name <span className="text-[#C23B3B]">*</span>
              </label>
              <input
                id="auth-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Mom, Dad, Alex"
                autoComplete="name"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border border-stone-200 focus:outline-none focus:bg-white focus:border-[#2F6F4E] focus:ring-2 focus:ring-[#2F6F4E]/15"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-medium text-[#5C6961] mb-1.5"
            >
              Email <span className="text-[#C23B3B]">*</span>
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border border-stone-200 focus:outline-none focus:bg-white focus:border-[#2F6F4E] focus:ring-2 focus:ring-[#2F6F4E]/15"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-[#5C6961] mb-1.5"
            >
              Password <span className="text-[#C23B3B]">*</span>
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                autoComplete={
                  mode === 'signin' ? 'current-password' : 'new-password'
                }
                className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm rounded-xl bg-[#F7F8F6] text-[#1C2420] placeholder:text-[#5C6961]/60 border border-stone-200 focus:outline-none focus:bg-white focus:border-[#2F6F4E] focus:ring-2 focus:ring-[#2F6F4E]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-[#5C6961] hover:text-[#1C2420] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2F6F4E] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#255A3E] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6F4E] focus-visible:ring-offset-2"
          >
            {submitting && (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            )}
            <span>{mode === 'signin' ? 'Sign In' : 'Create Account'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
