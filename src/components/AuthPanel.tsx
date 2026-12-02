import { useState } from 'react';
import { CheckCircle2, Lock, Mail, RefreshCw, UserCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthPanelProps {
  purposeMessage?: string;
  onAuthComplete?: () => void;
}

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In to continue.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completion.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). You can enable it there or sign in immediately with Google below.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export function AuthPanel({ purposeMessage, onAuthComplete }: AuthPanelProps) {
  const {
    user,
    isVerified,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    resendVerificationEmail,
    refreshVerificationStatus,
    signOut,
  } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // If user is signed in via Email/Password but hasn't verified email yet
  if (user && !isVerified) {
    const handleRefresh = async () => {
      setSubmitting(true);
      setErrorMsg(null);
      setInfoMsg(null);
      try {
        const verified = await refreshVerificationStatus();
        if (verified) {
          onAuthComplete?.();
        } else {
          setInfoMsg('Email is not verified yet. Please click the link in your inbox first.');
        }
      } catch (err) {
        setErrorMsg(mapFirebaseAuthError(err));
      } finally {
        setSubmitting(false);
      }
    };

    const handleResend = async () => {
      setSubmitting(true);
      setErrorMsg(null);
      setInfoMsg(null);
      try {
        await resendVerificationEmail();
        setInfoMsg(`Verification link resent to ${user.email}.`);
      } catch (err) {
        setErrorMsg(mapFirebaseAuthError(err));
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="mx-auto max-w-md space-y-5 py-4">
        <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
            <Mail className="h-4 w-4" />
            <span>Verify Your Email Address</span>
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Confirm your email to activate booking
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            We sent a verification link to{' '}
            <span className="font-medium text-slate-900">{user.email}</span>. Click the link in
            your inbox, then press continue below.
          </p>
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {errorMsg}
          </p>
        )}
        {infoMsg && (
          <p className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-900">
            {infoMsg}
          </p>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={handleRefresh}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{submitting ? 'Checking Status...' : "I've Verified My Email — Continue"}</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={handleResend}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Resend Verification Email</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void signOut()}
            className="mt-1 text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer"
          >
            Sign out or use a different account
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setErrorMsg('Please enter your full name (at least 2 characters).');
        return;
      }
      if (phone.replace(/\D/g, '').length < 7) {
        setErrorMsg('Please enter a valid phone number (at least 7 digits).');
        return;
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        onAuthComplete?.();
      } else {
        await signUpWithEmail(fullName, phone, email, password);
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      onAuthComplete?.();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5 py-2">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs font-medium text-teal-800">
          <Lock className="h-3.5 w-3.5" />
          <span>WeCare Patient Account</span>
        </div>
        <h3 className="font-display text-xl font-bold text-slate-900">
          {mode === 'signin' ? 'Sign in to continue' : 'Create your patient account'}
        </h3>
        <p className="text-sm text-slate-600">
          {purposeMessage ||
            'Sign in or register so your medical profile and consultation bookings are securely saved.'}
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setErrorMsg(null);
          }}
          className={`rounded-md py-2 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'signin'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setErrorMsg(null);
          }}
          className={`rounded-md py-2 text-xs font-medium transition-colors cursor-pointer ${
            mode === 'signup'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Create Account
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 leading-relaxed">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {mode === 'signup' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="auth-fullname" className="block text-xs font-medium text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                id="auth-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Patel"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>
            <div>
              <label htmlFor="auth-phone" className="block text-xs font-medium text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(555) 234-5678"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1">
            Email Address *
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700 mb-1">
            Password *
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting
            ? 'Please wait...'
            : mode === 'signin'
            ? 'Sign In with Email'
            : 'Sign Up with Email'}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200" />
        <span className="mx-3 shrink-0 text-xs text-slate-400">or</span>
        <div className="flex-grow border-t border-slate-200" />
      </div>

      <button
        type="button"
        disabled={submitting}
        onClick={handleGoogleSignIn}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer"
      >
        <UserCheck className="h-4 w-4 text-teal-700" />
        <span>Continue with Google</span>
      </button>
    </div>
  );
}
