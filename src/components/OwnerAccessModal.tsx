import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { Fingerprint, KeyRound, LogOut, ShieldCheck, X } from 'lucide-react';
import { auth, googleProvider, OWNER_EMAIL } from '../firebase';
import {
  hasRegisteredFingerprint,
  hasRegisteredPin,
  isPlatformBiometricSupported,
  registerFingerprint,
  saveOwnerPin,
  verifyFingerprint,
  verifyOwnerPin,
} from '../utils/biometrics';
import { ensureAdminRecord } from '../services/catalogService';

interface OwnerAccessModalProps {
  open: boolean;
  user: User | null;
  isOwnerAccount: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}

export function OwnerAccessModal({
  open,
  user,
  isOwnerAccount,
  onClose,
  onUnlocked,
}: OwnerAccessModalProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [bioSupported, setBioSupported] = useState(false);
  const [hasFingerprint, setHasFingerprint] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [mode, setMode] = useState<'fingerprint' | 'pin'>('fingerprint');

  useEffect(() => {
    if (!open) return;
    setError(null);
    setInfo(null);
    setPinInput('');
    setNewPin('');
    const fp = hasRegisteredFingerprint();
    const pn = hasRegisteredPin();
    setHasFingerprint(fp);
    setHasPin(pn);
    setMode(fp ? 'fingerprint' : pn ? 'pin' : 'fingerprint');

    void isPlatformBiometricSupported().then((ok) => setBioSupported(ok));

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const isLockedConfigured = hasFingerprint || hasPin;

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (
        result.user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase() &&
        result.user.emailVerified
      ) {
        await ensureAdminRecord(result.user.uid, result.user.email);
        setInfo('Owner account verified. Set up or unlock with your fingerprint below.');
      } else {
        setError('This Google account is not authorized to edit the VANTICO catalog.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      if (msg.includes('popup-blocked')) {
        setError('Sign-in popup was blocked. Please allow popups for this site and try again.');
      } else if (!msg.includes('popup-closed-by-user')) {
        setError('Could not complete Google sign-in. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut(auth);
      setError(null);
      setInfo(null);
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterFingerprint = async () => {
    if (!user?.email) return;
    setBusy(true);
    setError(null);
    setInfo(null);
    const res = await registerFingerprint(user.email);
    setBusy(false);
    if (res.ok) {
      setHasFingerprint(true);
      setInfo('Fingerprint added on this device! Unlocking your Owner Studio…');
      window.setTimeout(() => onUnlocked(), 450);
    } else {
      setError(res.error || 'Could not register fingerprint.');
      setMode('pin');
    }
  };

  const handleUnlockFingerprint = async () => {
    setBusy(true);
    setError(null);
    setInfo(null);
    const res = await verifyFingerprint();
    setBusy(false);
    if (res.ok) {
      onUnlocked();
    } else {
      setError(res.error || 'Fingerprint verification failed.');
    }
  };

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newPin.trim();
    if (!/^\d{4,6}$/.test(clean)) {
      setError('Enter a 4 to 6 digit numeric PIN.');
      return;
    }
    setBusy(true);
    setError(null);
    await saveOwnerPin(clean);
    setBusy(false);
    setHasPin(true);
    setInfo('Owner PIN saved on this device! Unlocking…');
    window.setTimeout(() => onUnlocked(), 350);
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const ok = await verifyOwnerPin(pinInput.trim());
    setBusy(false);
    if (ok) {
      onUnlocked();
    } else {
      setError('Incorrect PIN. Please try again.');
      setPinInput('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/82 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-access-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#101010] border-t sm:border border-[#D4AF37]/30 overflow-hidden animate-sheet-up sm:animate-page-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/[0.08]">
          <div>
            <p className="text-[11px] tracking-[0.2em] text-[#D4AF37]">Private Access</p>
            <h2 id="owner-access-title" className="mt-1 font-display text-xl text-[#F5F2EB] tracking-[0.06em]">
              Owner Studio
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner access"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] -mr-2 text-[#B8B3A6] hover:text-[#F5F2EB] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-5 pb-safe">
          {error && (
            <div className="p-3.5 border border-red-400/35 bg-red-950/30 text-xs leading-relaxed text-red-200">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3.5 border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-xs leading-relaxed text-[#E8C96A]">
              {info}
            </div>
          )}

          {/* Case 1: Not signed in */}
          {!user && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[#B8B3A6]">
                Sign in with your verified VANTICO owner Google account to enable fingerprint lock and manage products or prices. Buyers never see editing controls.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-2.5 btn-gold min-h-[52px] px-6 text-sm font-semibold tracking-[0.06em] cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{busy ? 'Signing in…' : 'Sign in as Owner'}</span>
              </button>
            </div>
          )}

          {/* Case 2: Signed in with a buyer / non-owner account */}
          {user && !isOwnerAccount && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[#B8B3A6]">
                Signed in as <span className="text-[#F5F2EB]">{user.email}</span>. Only the verified VANTICO owner can access this studio.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 border border-white/[0.16] min-h-[48px] text-sm text-[#F5F2EB] hover:border-[#D4AF37]/60 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </div>
          )}

          {/* Case 3: Verified Owner — First-time Fingerprint / PIN setup */}
          {user && isOwnerAccount && !isLockedConfigured && (
            <div className="space-y-5">
              <p className="text-sm leading-relaxed text-[#B8B3A6]">
                Verified as <span className="text-[#E8C96A]">{user.email}</span>. Add your fingerprint or set a backup PIN to lock your private <span className="text-[#F5F2EB] font-semibold">+</span> button.
              </p>

              <div className="flex gap-1 p-1 bg-[#0B0B0B] border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setMode('fingerprint')}
                  className={`flex-1 py-2 text-xs font-medium cursor-pointer transition-colors min-h-[38px] ${
                    mode === 'fingerprint' ? 'bg-[#D4AF37] text-[#080808]' : 'text-[#B8B3A6] hover:text-[#F5F2EB]'
                  }`}
                >
                  Fingerprint
                </button>
                <button
                  type="button"
                  onClick={() => setMode('pin')}
                  className={`flex-1 py-2 text-xs font-medium cursor-pointer transition-colors min-h-[38px] ${
                    mode === 'pin' ? 'bg-[#D4AF37] text-[#080808]' : 'text-[#B8B3A6] hover:text-[#F5F2EB]'
                  }`}
                >
                  Backup PIN
                </button>
              </div>

              {mode === 'fingerprint' ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleRegisterFingerprint}
                    className="w-full inline-flex items-center justify-center gap-2.5 btn-gold min-h-[54px] px-5 text-sm font-semibold tracking-[0.06em] cursor-pointer disabled:opacity-60"
                  >
                    <Fingerprint className="w-5 h-5" />
                    <span>{busy ? 'Waiting for sensor…' : 'Add Fingerprint'}</span>
                  </button>
                  <p className="text-xs text-[#8A8579] leading-relaxed text-center">
                    {bioSupported
                      ? 'Uses your phone’s built-in fingerprint or screen lock.'
                      : 'If this browser cannot access a fingerprint sensor, switch to Backup PIN above.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSetPin} className="space-y-3">
                  <label htmlFor="owner-new-pin" className="block text-xs text-[#B8B3A6]">
                    Create a 4–6 digit Owner PIN
                  </label>
                  <input
                    id="owner-new-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full min-h-[50px] bg-[#161616] border border-white/[0.16] px-4 text-center text-lg tracking-[0.4em] text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="submit"
                    disabled={busy || newPin.length < 4}
                    className="w-full inline-flex items-center justify-center gap-2 btn-gold min-h-[50px] text-sm font-semibold tracking-[0.06em] cursor-pointer disabled:opacity-50"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Save PIN &amp; Unlock</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Case 4: Verified Owner — Unlock with registered Fingerprint or PIN */}
          {user && isOwnerAccount && isLockedConfigured && (
            <div className="space-y-5">
              {hasFingerprint && hasPin && (
                <div className="flex gap-1 p-1 bg-[#0B0B0B] border border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => setMode('fingerprint')}
                    className={`flex-1 py-2 text-xs font-medium cursor-pointer transition-colors min-h-[38px] ${
                      mode === 'fingerprint' ? 'bg-[#D4AF37] text-[#080808]' : 'text-[#B8B3A6] hover:text-[#F5F2EB]'
                    }`}
                  >
                    Fingerprint
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('pin')}
                    className={`flex-1 py-2 text-xs font-medium cursor-pointer transition-colors min-h-[38px] ${
                      mode === 'pin' ? 'bg-[#D4AF37] text-[#080808]' : 'text-[#B8B3A6] hover:text-[#F5F2EB]'
                    }`}
                  >
                    Owner PIN
                  </button>
                </div>
              )}

              {mode === 'fingerprint' && hasFingerprint ? (
                <div className="space-y-4 text-center">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleUnlockFingerprint}
                    className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#161616] text-[#E8C96A] hover:border-[#D4AF37] hover:bg-[#1D1B15] transition-colors cursor-pointer"
                    aria-label="Unlock with fingerprint"
                  >
                    <Fingerprint className="w-11 h-11" strokeWidth={1.5} />
                  </button>
                  <p className="text-sm text-[#B8B3A6]">
                    {busy ? 'Checking fingerprint…' : 'Touch fingerprint sensor to unlock your private + controls'}
                  </p>
                  {!hasPin && (
                    <button
                      type="button"
                      onClick={() => {
                        setHasPin(false);
                        setMode('pin');
                      }}
                      className="text-xs text-[#8A8579] hover:text-[#E8C96A] underline underline-offset-4 cursor-pointer"
                    >
                      Set up a backup PIN instead
                    </button>
                  )}
                </div>
              ) : hasPin ? (
                <form onSubmit={handleVerifyPin} className="space-y-3">
                  <label htmlFor="owner-pin-unlock" className="block text-xs text-[#B8B3A6]">
                    Enter your Owner PIN
                  </label>
                  <input
                    id="owner-pin-unlock"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full min-h-[50px] bg-[#161616] border border-white/[0.16] px-4 text-center text-lg tracking-[0.4em] text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="submit"
                    disabled={busy || pinInput.length < 4}
                    className="w-full inline-flex items-center justify-center gap-2 btn-gold min-h-[50px] text-sm font-semibold tracking-[0.06em] cursor-pointer disabled:opacity-50"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Unlock Owner Studio</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSetPin} className="space-y-3">
                  <label htmlFor="owner-backup-pin" className="block text-xs text-[#B8B3A6]">
                    Create a 4–6 digit backup PIN
                  </label>
                  <input
                    id="owner-backup-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="w-full min-h-[50px] bg-[#161616] border border-white/[0.16] px-4 text-center text-lg tracking-[0.4em] text-[#F5F2EB] focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="submit"
                    disabled={busy || newPin.length < 4}
                    className="w-full inline-flex items-center justify-center gap-2 btn-gold min-h-[50px] text-sm font-semibold tracking-[0.06em] cursor-pointer disabled:opacity-50"
                  >
                    <span>Save PIN &amp; Unlock</span>
                  </button>
                </form>
              )}

              <div className="pt-2 border-t border-white/[0.06] flex justify-end">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-xs text-[#8A8579] hover:text-[#F5F2EB] cursor-pointer py-1"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
