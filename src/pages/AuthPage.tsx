import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, ArrowRight } from 'lucide-react';
import { MatifLogoMark } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { supabase, getAuthRedirectUrl } from '../lib/supabase';
import { useWorkspace } from '../context/WorkspaceContext';

export function AuthPage() {
  const { isSupabaseReady, startPreviewSession, notify } = useWorkspace();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleOAuth = async () => {
    setErrorMsg('');
    if (!supabase) {
      setErrorMsg( 'Supabase Auth is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live Google OAuth, or use the Interactive Preview below.',
      );
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getAuthRedirectUrl('/dashboard') },
    });
    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!supabase) {
      setErrorMsg( 'Live email authentication requires Supabase configuration. Use Interactive Preview below to test onboarding and the full dashboard.',
      );
      return;
    }
    setSubmitting(true);
    const { error } =
      authMode === 'signin' ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    if (authMode === 'signup') {
      notify('Account created. Continue to brand setup.');
      navigate('/onboarding');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="px-5 sm:px-8 h-[72px] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5 text-ink">
          <MatifLogoMark size={30} />
          <span className="text-lg font-bold tracking-tight">MatifHQ</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-ink/65 hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-14">
        <div className="w-full max-w-md rounded-2xl bg-surface p-7 sm:p-9 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {authMode === 'signin' ? 'Sign in to MatifHQ' : 'Create your MatifHQ account'}
            </h1>
            <p className="mt-2 text-sm text-ink/65">
              Official authentication via Supabase Auth and Google OAuth.
            </p>
          </div>

          {!isSupabaseReady && (
            <div className="rounded-xl bg-canvas p-4 text-xs text-ink/80 leading-relaxed flex gap-3">
              <AlertCircle className="w-4 h-4 text-pending shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-ink">Supabase environment not configured</p>
                <p className="mt-1 text-ink/65">
                  Live Google OAuth activates once <code className="font-mono text-ink/90">VITE_SUPABASE_URL</code> and{' '}
                  <code className="font-mono text-ink/90">VITE_SUPABASE_ANON_KEY</code> are set. You can inspect the full workspace immediately using Preview Mode below.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-danger/10 p-3.5 text-xs text-ink">
              {errorMsg}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleOAuth}
              className="w-full py-3 px-4 rounded-lg bg-ink hover:bg-ink/90 text-canvas font-semibold text-sm transition-colors disabled:opacity-60"
            >
              Continue with Google
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  startPreviewSession(false);
                  navigate('/dashboard');
                }}
                className="py-2.5 px-3 rounded-lg bg-violet hover:bg-violet-hover text-on-violet font-semibold text-xs transition-colors"
              >
                Open Demo Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  startPreviewSession(true);
                  navigate('/onboarding');
                }}
                className="py-2.5 px-3 rounded-lg bg-elevated/75 hover:bg-elevated text-ink font-semibold text-xs transition-colors inline-flex items-center justify-center gap-1"
              >
                <span>Test Onboarding</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-ink/40">
            <div className="h-px bg-ink/10 flex-1" />
            <span>or email</span>
            <div className="h-px bg-ink/10 flex-1" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-ink/70 mb-1.5">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourbrand.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-ink/70 mb-1.5">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-elevated/75 hover:bg-elevated text-ink font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {authMode === 'signin' ? 'Sign In with Email' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-xs text-ink/58">
            {authMode === 'signin' ? 'New to MatifHQ?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
              className="text-accent hover:text-ink font-medium"
            >
              {authMode === 'signin' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
