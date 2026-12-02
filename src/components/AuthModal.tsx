import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, LogOut, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { AuthPanel } from './AuthPanel';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAppointments: () => void;
  onOpenAdmin?: () => void;
  appointmentCount: number;
}

export function AuthModal({
  isOpen,
  onClose,
  onOpenAppointments,
  onOpenAdmin,
  appointmentCount,
}: AuthModalProps) {
  const { user, userProfile, isVerified, isAdmin, updateUserProfile, signOut } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFullName(userProfile?.fullName || user?.displayName || '');
    setPhone(userProfile?.phone || '');
    setSavedNotice(false);
    setErrorMsg(null);
  }, [isOpen, userProfile, user]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedNotice(false);
    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (phone.trim().length > 0 && phone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Enter a valid phone number or leave blank.');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(fullName, phone);
      setSavedNotice(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 id="account-modal-title" className="font-display text-lg font-semibold text-slate-900">
            {user && isVerified ? 'Patient Account' : 'Sign In or Register'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pt-5">
          {!user || !isVerified ? (
            <AuthPanel onAuthComplete={onClose} />
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-700 text-white shrink-0">
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-slate-900 truncate">
                    {userProfile?.fullName || user.displayName || 'WeCare Patient'}
                  </p>
                  <p className="text-xs text-slate-600 truncate">{user.email}</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label htmlFor="profile-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                </div>
                <div>
                  <label htmlFor="profile-phone" className="block text-xs font-medium text-slate-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 234-5678"
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                </div>

                {errorMsg && <p className="text-xs text-rose-700">{errorMsg}</p>}
                {savedNotice && (
                  <p className="flex items-center gap-1.5 text-xs text-teal-800">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Profile saved to your WeCare account.</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {saving ? 'Saving...' : 'Save Contact Details'}
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAppointments();
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 hover:text-teal-950 cursor-pointer"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>My Scheduled Visits ({appointmentCount})</span>
                  </button>

                  {isAdmin && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdmin();
                      }}
                      className="text-sm font-medium text-slate-900 underline underline-offset-4 hover:text-teal-800 cursor-pointer"
                    >
                      Open Admin Portal
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await signOut();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
