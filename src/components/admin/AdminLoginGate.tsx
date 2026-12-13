import { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  MailCheck,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';

interface AdminLoginGateProps {
  onBackToSite: () => void;
}

type AuthTab = 'signin' | 'register';

export function AdminLoginGate({ onBackToSite }: AdminLoginGateProps) {
  const {
    authReady,
    user,
    checkingAccess,
    authError,
    authNotice,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resendVerificationEmail,
    signOutUser,
    recheckAccess,
    clearAuthMessages,
  } = useAuth();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [busy, setBusy] = useState(false);

  // Access request form for newly registered verified users
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqRole, setReqRole] = useState<'owner' | 'manager'>('owner');
  const [reqStatus, setReqStatus] = useState<'none' | 'pending' | 'approved' | 'declined'>('none');
  const [submittingReq, setSubmittingReq] = useState(false);

  useEffect(() => {
    if (!user || !user.emailVerified) {
      setReqStatus('none');
      return;
    }

    setReqName((prev) => prev || user.displayName || '');

    let cancelled = false;
    const checkRequest = async () => {
      try {
        const snap = await getDoc(doc(db, 'accessRequests', user.uid));
        if (!cancelled && snap.exists()) {
          const status = snap.data().status;
          if (status === 'pending' || status === 'approved' || status === 'declined') {
            setReqStatus(status);
          }
        }
      } catch {
        // Ignore if not readable
      }
    };
    void checkRequest();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleTabSwitch = (nextTab: AuthTab) => {
    setTab(nextTab);
    setLocalError('');
    clearAuthMessages();
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');

    if (!email.trim() || !password) {
      setLocalError('Please enter your email and password.');
      return;
    }

    if (tab === 'register') {
      if (!fullName.trim()) {
        setLocalError('Please enter your full name to register.');
        return;
      }
      if (password.length < 6) {
        setLocalError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match.');
        return;
      }
      setBusy(true);
      try {
        await registerWithEmail(fullName, email, password);
      } finally {
        setBusy(false);
      }
    } else {
      setBusy(true);
      try {
        await signInWithEmail(email, password);
      } finally {
        setBusy(false);
      }
    }
  };

  const handleSubmitAccessRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    setLocalError('');

    if (!reqName.trim()) {
      setLocalError('Enter your full name for the owner handover request.');
      return;
    }

    setSubmittingReq(true);
    try {
      const now = serverTimestamp();
      const payload: Record<string, unknown> = {
        uid: user.uid,
        email: user.email.toLowerCase(),
        fullName: reqName.trim().slice(0, 100),
        requestedRole: reqRole,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      };
      if (reqPhone.trim()) {
        payload.phone = reqPhone.trim().slice(0, 30);
      }
      await setDoc(doc(db, 'accessRequests', user.uid), payload);
      setReqStatus('pending');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `accessRequests/${user.uid}`);
    } finally {
      setSubmittingReq(false);
    }
  };

  if (!authReady || checkingAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-600">
            Verifying Red Square Villas portal access...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto w-full max-w-7xl">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to Guest Website</span>
        </button>
      </div>

      <div className="mx-auto my-8 w-full max-w-md rounded-xl border border-slate-200 bg-white p-8">
        <div className="flex items-center gap-2.5 text-[#991B1B]">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wide">
            Red Square Villas · Owner Portal
          </span>
        </div>

        {!user ? (
          <>
            <div className="mt-4 flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => handleTabSwitch('signin')}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                  tab === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch('register')}
                className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                  tab === 'register'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Register
              </button>
            </div>

            <h1 className="mt-5 font-display text-2xl font-semibold text-slate-900">
              {tab === 'signin' ? 'Sign In to Owner Portal' : 'Register Owner or Staff Account'}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {tab === 'signin'
                ? 'Access reservations, menu updates, room rates, and handover controls.'
                : 'Create your account to receive owner handover or staff management access.'}
            </p>

            {(localError || authError) && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-800"
              >
                {localError || authError}
              </div>
            )}

            {authNotice && (
              <div
                role="status"
                className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-900"
              >
                {authNotice}
              </div>
            )}

            <form onSubmit={handleEmailAuthSubmit} className="mt-5 space-y-3.5">
              {tab === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Samuel Mwangi"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="auth-pass" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <input
                  id="auth-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
                />
              </div>

              {tab === 'register' && (
                <div>
                  <label
                    htmlFor="auth-confirm"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#991B1B] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#7F1D1D] disabled:opacity-60"
              >
                {busy
                  ? 'Please wait...'
                  : tab === 'signin'
                    ? 'Sign In with Email'
                    : 'Register Account'}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50"
            >
              <span>
                {tab === 'signin' ? 'Continue with Google' : 'Register with Google'}
              </span>
            </button>
          </>
        ) : !user.emailVerified ? (
          <>
            <div className="mt-4 flex items-center gap-2 text-amber-700">
              <MailCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-xl font-semibold text-slate-900">
                Verify Your Email Address
              </h1>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Your account for <strong className="text-slate-900">{user.email}</strong> was
              registered. Please open the verification link sent to your email inbox, then tap{' '}
              <strong className="text-slate-900">I&apos;ve Verified — Continue</strong>.
            </p>

            {authNotice && (
              <div
                role="status"
                className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900"
              >
                {authNotice}
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                {authError}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => void recheckAccess()}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white hover:bg-[#7F1D1D]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>I&apos;ve Verified — Continue</span>
              </button>

              <button
                type="button"
                onClick={() => void resendVerificationEmail()}
                className="flex min-h-[42px] w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                Resend Verification Email
              </button>

              <button
                type="button"
                onClick={() => void signOutUser()}
                className="py-2 text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Sign Out / Switch Account
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mt-4 flex items-center gap-2 text-amber-700">
              <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-xl font-semibold text-slate-900">
                Complete Registration &amp; Handover
              </h1>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Signed in as <strong className="font-semibold text-slate-900">{user.email}</strong>.
            </p>

            {reqStatus === 'pending' ? (
              <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-emerald-950">
                      Registration Request Submitted
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                      The current Red Square Villas owner can now approve your account in 1 click
                      under <strong>Owner Handover</strong>. Once approved, tap Re-check Access
                      below.
                    </p>
                  </div>
                </div>
              </div>
            ) : reqStatus === 'declined' ? (
              <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-800">
                Your previous registration request was declined. Please contact the venue owner
                directly at 0745 230 209.
              </div>
            ) : (
              <form onSubmit={handleSubmitAccessRequest} className="mt-5 space-y-3.5">
                <p className="text-xs leading-relaxed text-slate-600">
                  Submit your details so the current site owner can approve your handover or staff
                  access right inside the Admin Portal:
                </p>

                {localError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                    {localError}
                  </div>
                )}

                <div>
                  <label htmlFor="req-name" className="block text-xs font-semibold text-slate-700">
                    Your Full Name
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    required
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    placeholder="e.g. Red Square Owner"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="req-phone" className="block text-xs font-semibold text-slate-700">
                    Phone Number (Optional)
                  </label>
                  <input
                    id="req-phone"
                    type="tel"
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    placeholder="e.g. 0745 230 209"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="req-role" className="block text-xs font-semibold text-slate-700">
                    Requested Role
                  </label>
                  <select
                    id="req-role"
                    value={reqRole}
                    onChange={(e) =>
                      setReqRole(e.target.value === 'manager' ? 'manager' : 'owner')
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="owner">Owner (Full Website Handover)</option>
                    <option value="manager">Manager / Reception Staff</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={submittingReq}
                  className="flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[#991B1B] px-4 py-2 text-sm font-medium text-white hover:bg-[#7F1D1D] disabled:opacity-60"
                >
                  {submittingReq ? 'Sending Request...' : 'Request Owner / Staff Access'}
                </button>
              </form>
            )}

            <div className="mt-5 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => void recheckAccess()}
                className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Re-check Access</span>
              </button>

              <button
                type="button"
                onClick={() => void signOutUser()}
                className="py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Sign Out / Switch Account
              </button>
            </div>
          </>
        )}
      </div>

      <div className="mx-auto w-full max-w-7xl text-center text-xs text-slate-500">
        Red Square Villas Ltd · Kangundo Road, Nairobi
      </div>
    </div>
  );
}
