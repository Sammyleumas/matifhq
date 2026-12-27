import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  MailCheck,
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { BrandLogoWithWordmark, MatifLogoMark } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { supabase, getAuthRedirectUrl } from '../lib/supabase';
import { useWorkspace } from '../context/WorkspaceContext';
import type { BusinessMode } from '../types/matif';

const BARCODE_WIDTHS = [
  3, 1, 2, 1, 4, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 4, 1, 2, 2, 1, 3, 1, 2, 1, 2, 3, 1, 1, 2, 4, 1, 2,
  1, 3, 1, 2, 1, 2, 1, 3, 2, 1,
];

function BrandPassBarcode() {
  let cursor = 0;
  return (
    <svg viewBox="0 0 130 28" className="w-full h-7 text-ink" fill="currentColor" aria-hidden="true">
      {BARCODE_WIDTHS.map((w, idx) => {
        const x = cursor;
        cursor += w + (idx % 3 === 0 ? 1.5 : 1);
        return <rect key={idx} x={x} y={0} width={w} height={28} rx={0.4} />;
      })}
    </svg>
  );
}

function MiniQrMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7 text-accent shrink-0" fill="currentColor" aria-hidden="true">
      <rect x="1" y="1" width="7" height="7" rx="1" />
      <rect x="3" y="3" width="3" height="3" fill="var(--matif-surface)" />
      <rect x="16" y="1" width="7" height="7" rx="1" />
      <rect x="18" y="3" width="3" height="3" fill="var(--matif-surface)" />
      <rect x="1" y="16" width="7" height="7" rx="1" />
      <rect x="3" y="18" width="3" height="3" fill="var(--matif-surface)" />
      <rect x="10" y="2" width="2" height="2" />
      <rect x="12" y="6" width="2" height="4" />
      <rect x="10" y="10" width="4" height="4" rx="0.5" />
      <rect x="16" y="11" width="2" height="3" />
      <rect x="20" y="12" width="3" height="2" />
      <rect x="11" y="17" width="3" height="2" />
      <rect x="16" y="17" width="3" height="3" />
      <rect x="20" y="20" width="3" height="3" />
      <rect x="15" y="21" width="3" height="2" />
    </svg>
  );
}

export function AuthPage() {
  const { isSupabaseReady, startPreviewSession, notify } = useWorkspace();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(
    searchParams.get('mode') === 'signin' ? 'signin' : 'signup',
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessMode, setBusinessMode] = useState<BusinessMode>('Hybrid Brand');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 6-digit OTP verification state
  const [otpStep, setOtpStep] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [previewOtpCode, setPreviewOtpCode] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Swing physics state for the hanging lanyard pass
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const rawRotate = useTransform(dragX, [-160, 160], [18, -18]);
  const rotate = useSpring(rawRotate, { stiffness: 120, damping: 12, mass: 0.9 });
  const x = useSpring(dragX, { stiffness: 160, damping: 18, mass: 0.8 });
  const y = useSpring(dragY, { stiffness: 160, damping: 18, mass: 0.8 });
  const [isDragging, setIsDragging] = useState(false);
  const startRef = useRef<{ px: number; py: number } | null>(null);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    startRef.current = { px: e.clientX, py: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current) return;
    const dx = Math.max(-130, Math.min(130, e.clientX - startRef.current.px));
    const dy = Math.max(-30, Math.min(60, e.clientY - startRef.current.py));
    dragX.set(dx);
    dragY.set(dy);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    startRef.current = null;
    dragX.set(0);
    dragY.set(0);
  };

  const generatePreviewCode = () => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setPreviewOtpCode(code);
    setResendTimer(45);
    return code;
  };

  const handleGoogleOAuth = async () => {
    setErrorMsg('');
    if (!supabase) {
      setErrorMsg(
        'Supabase Auth is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to enable live Google OAuth, or try the Demo Workspace below.',
      );
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: getAuthRedirectUrl('/dashboard') },
    });
    setSubmitting(false);
    if (error) setErrorMsg(error.message);
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (authMode === 'signup') {
      if (!supabase) {
        generatePreviewCode();
        setOtpDigits(['', '', '', '', '', '']);
        setOtpStep(true);
        notify('Verification code sent to preview inbox', 'neutral');
        return;
      }

      setSubmitting(true);
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName.trim(), business_mode: businessMode },
        },
      });
      setSubmitting(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setResendTimer(45);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpStep(true);
      notify('We sent a 6-digit verification code to your email.');
      return;
    }

    if (!supabase) {
      setErrorMsg(
        'Live email sign-in requires Supabase configuration. Use "Try Demo Workspace" below to preview the full platform.',
      );
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    navigate('/dashboard');
  };

  const handleOtpDigitChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleAutoFillPreviewOtp = () => {
    if (!previewOtpCode) return;
    setOtpDigits(previewOtpCode.split(''));
    setErrorMsg('');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const token = otpDigits.join('');
    if (token.length !== 6) {
      setErrorMsg('Enter all 6 digits of your verification code.');
      return;
    }

    if (!supabase) {
      if (token !== previewOtpCode) {
        setErrorMsg('Invalid verification code. Tap the preview inbox banner above to auto-fill.');
        return;
      }
      startPreviewSession(true, {
        fullName: fullName.trim(),
        email: email.trim(),
        mode: businessMode,
      });
      notify('Email verified! Complete your Brand HQ setup.');
      navigate('/onboarding');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'signup',
    });
    setSubmitting(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    notify('Email verified! Continue to brand setup.');
    navigate('/onboarding');
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setErrorMsg('');
    if (!supabase) {
      generatePreviewCode();
      notify('New verification code generated', 'neutral');
      return;
    }
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setResendTimer(45);
    notify('Verification code resent');
  };

  const passStatus = otpStep
    ? otpDigits.join('').length === 6
      ? 'VERIFIED'
      : 'VERIFYING'
    : email && fullName
      ? 'READY'
      : 'PENDING';

  const displayOwner =
    fullName.trim() || (email ? email.split('@')[0].slice(0, 18) : 'BRAND FOUNDER');

  const displayRoleLabel =
    businessMode === 'Product Vendor'
      ? 'VENDOR'
      : businessMode === 'Service Provider'
        ? 'CREATIVE'
        : 'HYBRID';

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Minimal Top Bar */}
      <header className="px-4 sm:px-8 h-[72px] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center">
          <BrandLogoWithWordmark size={32} />
        </Link>
        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            to="/auth?mode=signin"
            onClick={() => {
              setAuthMode('signin');
              setOtpStep(false);
            }}
            className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-elevated/70 hover:bg-elevated text-xs font-semibold text-ink transition-colors"
          >
            Log in
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-5xl rounded-[2rem] bg-surface p-5 sm:p-8 shadow-[0_24px_70px_-24px_rgba(21,24,39,0.22)] dark:shadow-[0_24px_70px_-24px_rgba(0,0,0,0.6)]">
          {/* Card Top Bar matching reference */}
          <div className="flex items-center justify-between mb-5">
            <Link
              to="/"
              aria-label="Back to home"
              className="w-10 h-10 rounded-full bg-canvas hover:bg-elevated flex items-center justify-center text-ink transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <Lock className="w-3.5 h-3.5" />
              <span>Verified Brand Pass · 2026</span>
            </div>
          </div>

          {/* Responsive Layout: Stacked on mobile (matching reference), Side-by-Side on desktop */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT / TOP: Interactive Hanging Brand Pass Stage */}
            <div className="lg:col-span-6 rounded-3xl bg-canvas pt-0 pb-6 px-4 sm:px-6 relative overflow-hidden flex flex-col items-center justify-start min-h-[470px]">
              {/* Top Hanging Lanyard Anchor */}
              <div className="relative w-full flex flex-col items-center">
                <motion.div
                  style={{ rotate, x, y, transformOrigin: 'top center' }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`relative flex flex-col items-center select-none touch-none ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab'
                  }`}
                  animate={!isDragging ? { rotate: [0, -1.8, 1.4, 0] } : undefined}
                  transition={
                    !isDragging
                      ? { duration: 6, repeat: Infinity, ease: 'easeInOut' }
                      : undefined
                  }
                >
                  {/* V-shaped Lanyard Strap */}
                  <svg
                    viewBox="0 0 80 48"
                    className="w-16 h-12 text-[#151827] dark:text-[#FDF6EC]/85 -mb-2 z-10 pointer-events-none"
                    fill="none"
                  >
                    <path
                      d="M28 0 L38 42 M52 0 L42 42"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Pass Card */}
                  <div className="w-[292px] sm:w-[316px] rounded-[1.5rem] bg-surface p-5 shadow-[0_22px_50px_-14px_rgba(21,24,39,0.28)] dark:shadow-[0_22px_50px_-14px_rgba(0,0,0,0.75)] relative">
                    {/* Punch Hole Eyelet */}
                    <div className="w-4 h-4 rounded-full bg-canvas mx-auto -mt-1.5 mb-3 shadow-inner" />

                    {/* Pass Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold tracking-tight text-ink">MATIFHQ</p>
                        <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent mt-0.5">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{authMode === 'signin' ? 'Member Access' : 'New Access Pass'}</span>
                        </p>
                      </div>
                      <MatifLogoMark size={30} />
                    </div>

                    {/* Subtle Perforation Line */}
                    <div className="my-3.5 h-[1px] w-full bg-[repeating-linear-gradient(to_right,currentColor_0_4px,transparent_4px_9px)] text-ink/15" />

                    {/* Capabilities & Regions */}
                    <div className="grid grid-cols-2 gap-3 text-[10px] font-mono leading-relaxed text-ink/58 uppercase">
                      <div>
                        <p>Showcase</p>
                        <p>Invoices</p>
                        <p>Receipts</p>
                        <p>Storefront</p>
                      </div>
                      <div className="text-right">
                        <p>Lagos · Ibadan</p>
                        <p>Remote · Global</p>
                        <p
                          className={`mt-2 font-bold ${
                            passStatus === 'VERIFIED' || passStatus === 'READY'
                              ? 'text-paid'
                              : 'text-accent'
                          }`}
                        >
                          {passStatus}
                        </p>
                      </div>
                    </div>

                    {/* Dark Navy + Royal Violet Visual Insert */}
                    <div className="my-4 rounded-2xl bg-[#151827] text-[#FDF6EC] p-4 relative overflow-hidden min-h-[126px] flex flex-col justify-between">
                      {/* Layered Royal Violet Circles */}
                      <div className="absolute -right-7 -top-4 w-28 h-28 rounded-full bg-[#6255CB] opacity-90" />
                      <div className="absolute right-2 -bottom-7 w-24 h-24 rounded-full bg-[#7E72E3] opacity-70" />
                      <div className="absolute right-12 bottom-4 w-10 h-10 rounded-full bg-[#9B92EB] opacity-55" />

                      <p className="relative z-10 text-base font-bold leading-snug max-w-[78%]">
                        Look credible.
                        <br />
                        Bill in seconds.
                      </p>
                      <div className="relative z-10 flex items-end justify-between text-[9px] font-mono opacity-85 pt-4">
                        <span>
                          MATIFHQ
                          <br />
                          Brand Pass 2026
                        </span>
                        <span className="font-bold tracking-wider">DRAG TO INSPECT</span>
                      </div>
                    </div>

                    {/* Live Metadata Row */}
                    <div className="grid grid-cols-3 gap-2 text-[9.5px] font-mono uppercase mb-3.5">
                      <div>
                        <p className="text-ink/45">Access</p>
                        <p className="font-bold text-ink mt-0.5 truncate">{displayRoleLabel}</p>
                      </div>
                      <div>
                        <p className="text-ink/45">Pass ID</p>
                        <p className="font-bold text-ink mt-0.5 truncate">MHQ-2026-4829</p>
                      </div>
                      <div className="text-right">
                        <p className="text-ink/45">Owner</p>
                        <p className="font-bold text-ink mt-0.5 truncate">{displayOwner}</p>
                      </div>
                    </div>

                    {/* Barcode & Verify Mark */}
                    <div className="pt-2 flex items-end justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <BrandPassBarcode />
                        <p className="font-mono text-[9px] tracking-widest text-ink/55 mt-1">
                          MHQ2026 48291 001
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="text-right text-[8px] font-mono leading-tight text-ink/55">
                          <p className="font-bold text-ink/80">SCAN TO VERIFY</p>
                          <p>matifhq.com</p>
                        </div>
                        <MiniQrMark />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              <p className="mt-6 text-xs text-ink/52 text-center select-none">
                Grab or drag your pass to inspect swing physics
              </p>
            </div>

            {/* RIGHT / BOTTOM: Auth Form or 6-Digit OTP Step */}
            <div className="lg:col-span-6 space-y-5">
              {otpStep ? (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div className="space-y-2">
                    <div className="w-11 h-11 rounded-2xl bg-violet/15 text-accent flex items-center justify-center">
                      <MailCheck className="w-5 h-5" />
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                      Verify your email
                    </h1>
                    <p className="text-sm text-ink/65 leading-relaxed">
                      We sent a 6-digit verification code to{' '}
                      <span className="font-semibold text-ink">{email}</span>. Enter it below to unlock your account.
                    </p>
                  </div>

                  {!isSupabaseReady && previewOtpCode && (
                    <button
                      type="button"
                      onClick={handleAutoFillPreviewOtp}
                      className="w-full text-left rounded-2xl bg-violet/12 hover:bg-violet/18 p-4 text-xs text-ink transition-colors"
                    >
                      <p className="font-bold text-accent">Preview Inbox · Tap to auto-fill</p>
                      <p className="mt-1">
                        Your MatifHQ verification code is:{' '}
                        <span className="font-mono font-bold tracking-widest text-sm text-ink">
                          {previewOtpCode}
                        </span>
                      </p>
                    </button>
                  )}

                  {errorMsg && (
                    <div className="rounded-xl bg-danger/10 p-3 text-xs text-danger">{errorMsg}</div>
                  )}

                  <div className="grid grid-cols-6 gap-2.5">
                    {otpDigits.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => {
                          otpRefs.current[i] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpDigitChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        aria-label={`Verification digit ${i + 1}`}
                        className="w-full aspect-square rounded-xl bg-canvas text-center font-mono text-lg font-bold text-ink focus:outline-none"
                      />
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-violet hover:bg-violet-hover text-on-violet font-bold text-sm transition-colors disabled:opacity-60"
                  >
                    {submitting ? 'Verifying…' : 'Verify & launch setup'}
                  </button>

                  <div className="flex items-center justify-between text-xs text-ink/60">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep(false);
                        setErrorMsg('');
                      }}
                      className="hover:text-ink"
                    >
                      Change email
                    </button>
                    <button
                      type="button"
                      disabled={resendTimer > 0}
                      onClick={handleResendOtp}
                      className="text-accent hover:text-ink disabled:opacity-50 font-semibold"
                    >
                      {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div>
                    <p className="text-xs font-bold text-accent">MatifHQ Access Control</p>
                    <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
                      {authMode === 'signup' ? 'Issue your verified pass' : 'Welcome back to HQ'}
                    </h1>
                    <p className="mt-2 text-sm text-ink/62 leading-relaxed">
                      {authMode === 'signup'
                        ? 'Watch your brand pass update live as you enter your details, then confirm to launch your showcase and invoices.'
                        : 'Sign in with your account email to access your brand storefront, customers, and receipts.'}
                    </p>
                  </div>

                  {/* Pill Segmented Switch matching reference */}
                  <div className="rounded-full bg-canvas p-1.5 grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signin');
                        setErrorMsg('');
                      }}
                      className={`py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                        authMode === 'signin'
                          ? 'bg-ink text-canvas'
                          : 'text-ink/65 hover:text-ink'
                      }`}
                    >
                      Log in
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setErrorMsg('');
                      }}
                      className={`py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors ${
                        authMode === 'signup'
                          ? 'bg-ink text-canvas'
                          : 'text-ink/65 hover:text-ink'
                      }`}
                    >
                      Create account
                    </button>
                  </div>

                  {errorMsg && (
                    <div className="rounded-xl bg-danger/10 p-3 text-xs text-danger">{errorMsg}</div>
                  )}

                  <form onSubmit={handleEmailAuth} className="space-y-4">
                    {authMode === 'signup' && (
                      <div>
                        <label
                          htmlFor="auth-fullname"
                          className="block text-xs font-bold text-ink/80 mb-1.5"
                        >
                          Full name
                        </label>
                        <input
                          id="auth-fullname"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="e.g. Amaka Okafor"
                          className="w-full px-4 py-3 rounded-xl bg-canvas text-sm text-ink placeholder:text-ink/38 focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="auth-email"
                        className="block text-xs font-bold text-ink/80 mb-1.5"
                      >
                        Email address
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@yourbrand.com"
                        className="w-full px-4 py-3 rounded-xl bg-canvas text-sm text-ink placeholder:text-ink/38 focus:outline-none"
                      />
                    </div>

                    <div className={authMode === 'signup' ? 'grid grid-cols-2 gap-3' : ''}>
                      <div>
                        <label
                          htmlFor="auth-password"
                          className="block text-xs font-bold text-ink/80 mb-1.5"
                        >
                          Passcode
                        </label>
                        <input
                          id="auth-password"
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-3 rounded-xl bg-canvas text-sm text-ink placeholder:text-ink/38 focus:outline-none"
                        />
                      </div>

                      {authMode === 'signup' && (
                        <div>
                          <label
                            htmlFor="auth-mode"
                            className="block text-xs font-bold text-ink/80 mb-1.5"
                          >
                            Business mode
                          </label>
                          <div className="relative">
                            <select
                              id="auth-mode"
                              value={businessMode}
                              onChange={(e) => setBusinessMode(e.target.value as BusinessMode)}
                              className="w-full appearance-none px-4 py-3 pr-9 rounded-xl bg-canvas text-sm text-ink focus:outline-none"
                            >
                              <option value="Hybrid Brand">Hybrid Brand</option>
                              <option value="Product Vendor">Product Vendor</option>
                              <option value="Service Provider">Service Provider</option>
                            </select>
                            <ChevronDown className="w-4 h-4 text-ink/50 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-full bg-ink hover:bg-ink/90 text-canvas font-bold text-sm transition-colors disabled:opacity-60"
                    >
                      {submitting
                        ? 'Please wait…'
                        : authMode === 'signup'
                          ? 'Create pass & enter'
                          : 'Sign in & enter HQ'}
                    </button>
                  </form>

                  <div className="pt-1 space-y-2.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleGoogleOAuth}
                      className="w-full py-3 rounded-full bg-elevated/75 hover:bg-elevated text-ink text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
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
                        className="py-2.5 rounded-full bg-violet hover:bg-violet-hover text-on-violet text-xs font-bold transition-colors"
                      >
                        Try Demo Workspace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          startPreviewSession(true, {
                            fullName: fullName.trim(),
                            email: email.trim(),
                            mode: businessMode,
                          });
                          navigate('/onboarding');
                        }}
                        className="py-2.5 rounded-full bg-canvas hover:bg-elevated text-ink text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1"
                      >
                        <span>Fresh Setup</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
