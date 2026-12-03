import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Tag,
  User,
  Wrench
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { captureUrlAttribution } from '../../config/appConfig';
import { BootstrapData } from '../../types';
import { AlertBanner, Button, Card, Modal } from '../../components/ui/CommonUI';

interface AuthPageProps {
  bootstrap: BootstrapData | null;
  onNavigate: (path: string) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

// --- LOGIN PAGE WITH INTERACTIVE FORGOT PASSWORD MODAL ---
export const LoginPage: React.FC<AuthPageProps> = ({ onNavigate, onToast }) => {
  const { login, isAuthenticated, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Forgot password flow state
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'otp'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.Role === 'Admin') onNavigate('/dashboard/admin');
      else if (user.Role === 'Provider') onNavigate('/dashboard/provider');
      else onNavigate('/dashboard/customer');
    }
  }, [isAuthenticated, user, onNavigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email.trim() || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const session = await login(email.trim(), password);
      onToast('success', `Welcome back, ${session.user.Full_Name}!`);
      if (session.user.Role === 'Admin') onNavigate('/dashboard/admin');
      else if (session.user.Role === 'Provider') onNavigate('/dashboard/provider');
      else onNavigate('/dashboard/customer');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid credentials.';
      setErrorMessage(msg);
      onToast('error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      onToast('error', 'Please enter your registered email address.');
      return;
    }
    setIsForgotSubmitting(true);
    try {
      // Direct call using the generic api client
      const res = await fetch(
        (import.meta.env.VITE_APPS_SCRIPT_URL || '').trim(),
        {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'requestPasswordReset',
            payload: { email: forgotEmail.trim() }
          })
        }
      );
      const json = await res.json();
      if (!json.ok) throw new Error(json.error?.message || 'Failed to send OTP.');
      onToast('success', '6-digit verification code sent to your email.');
      setForgotStep('otp');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp.trim() || !newPassword.trim()) {
      onToast('error', 'Please enter both the OTP and a new password.');
      return;
    }
    if (newPassword.length < 8) {
      onToast('error', 'Password must be at least 8 characters.');
      return;
    }
    setIsForgotSubmitting(true);
    try {
      const res = await fetch(
        (import.meta.env.VITE_APPS_SCRIPT_URL || '').trim(),
        {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'confirmPasswordReset',
            payload: {
              email: forgotEmail.trim(),
              otp: forgotOtp.trim(),
              newPassword: newPassword.trim()
            }
          })
        }
      );
      const json = await res.json();
      if (!json.ok) throw new Error(json.error?.message || 'Password reset failed.');
      onToast('success', 'Password successfully updated! Please log in.');
      setIsForgotModalOpen(false);
      setForgotStep('email');
      setForgotOtp('');
      setNewPassword('');
      setEmail(forgotEmail);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8 space-y-6 shadow-md border-slate-200">
        <div className="text-center space-y-2">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Sign in to your account</h1>
          <p className="text-xs text-slate-500">
            Access your service requests, watchlist, or provider dashboard
          </p>
        </div>

        {errorMessage && (
          <AlertBanner
            variant="error"
            message={errorMessage}
            onDismiss={() => setErrorMessage('')}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotStep('email');
                  setIsForgotModalOpen(true);
                }}
                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" isLoading={isLoading} className="w-full justify-center">
            Sign In
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Don&apos;t have an account yet?{' '}
          <button
            type="button"
            onClick={() => onNavigate('/register')}
            className="font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            Create an account
          </button>
        </div>
      </Card>

      {/* FORGOT PASSWORD MODAL */}
      <Modal
        isOpen={isForgotModalOpen}
        onClose={() => setIsForgotModalOpen(false)}
        title="Reset Account Password"
        maxWidthClass="max-w-md"
      >
        {forgotStep === 'email' ? (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your registered email address. We will send a secure 6-digit verification code
              via email to reset your password.
            </p>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Your Email Address
              </label>
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setIsForgotModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isForgotSubmitting}>
                Send Verification Code
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleConfirmReset} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              A 6-digit code was sent to <strong>{forgotEmail}</strong>. Enter the code and your
              new password below.
            </p>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                6-Digit Verification Code *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={forgotOtp}
                onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full px-3 py-2 text-center text-lg font-bold tracking-widest rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                New Password * (min 8 characters)
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => setForgotStep('email')}
                className="text-xs text-slate-500 hover:text-slate-800 underline cursor-pointer"
              >
                &larr; Resend code
              </button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsForgotModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={isForgotSubmitting}>
                  Update Password
                </Button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};

// --- REGISTER PAGE ---
export const RegisterPage: React.FC<AuthPageProps> = ({ bootstrap, onNavigate, onToast }) => {
  const { register, isAuthenticated, user } = useAuth();
  const [role, setRole] = useState<'Customer' | 'Provider'>('Customer');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [localityId, setLocalityId] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [utmSource, setUtmSource] = useState('');
  const [utmCampaign, setUtmCampaign] = useState('');

  // Provider specific
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const attr = captureUrlAttribution();
    if (attr.ref) setReferralCode(attr.ref);
    if (attr.utmSource) setUtmSource(attr.utmSource);
    if (attr.utmCampaign) setUtmCampaign(attr.utmCampaign);
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.Role === 'Admin') onNavigate('/dashboard/admin');
      else if (user.Role === 'Provider') onNavigate('/dashboard/provider');
      else onNavigate('/dashboard/customer');
    }
  }, [isAuthenticated, user, onNavigate]);

  const toggleCategory = (catId: string) => {
    if (selectedCategories.includes(catId)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== catId));
    } else {
      setSelectedCategories([...selectedCategories, catId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMessage('Please fill in all required account fields.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (role === 'Provider' && (!businessName.trim() || selectedCategories.length === 0)) {
      setErrorMessage('Providers must enter a business name and select at least one category.');
      return;
    }

    setIsLoading(true);
    try {
      const session = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        role,
        localityId: localityId || undefined,
        referredBy: referralCode.trim() || undefined,
        utmSource: utmSource || undefined,
        utmCampaign: utmCampaign || undefined,
        businessName: role === 'Provider' ? businessName.trim() : undefined,
        bio: role === 'Provider' ? bio.trim() : undefined,
        categoryIds: role === 'Provider' ? selectedCategories : undefined,
        localityIds: role === 'Provider' && localityId ? [localityId] : undefined
      });

      onToast('success', `Account created! Welcome, ${session.user.Full_Name}.`);
      if (session.user.Role === 'Provider') onNavigate('/dashboard/provider');
      else onNavigate('/dashboard/customer');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed.';
      setErrorMessage(msg);
      onToast('error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const categories = bootstrap?.categories || [];
  const localities = bootstrap?.localities || [];

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
      <Card className="w-full max-w-lg p-6 sm:p-8 space-y-6 shadow-md border-slate-200">
        <div className="text-center space-y-2">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <User className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create an Account</h1>
          <p className="text-xs text-slate-500">
            Join our hyperlocal service network as a customer or service provider
          </p>
        </div>

        {/* ROLE SELECTION TABS */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setRole('Customer')}
            className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
              role === 'Customer'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Service Seeker (Resident)
          </button>
          <button
            type="button"
            onClick={() => setRole('Provider')}
            className={`py-2 text-xs sm:text-sm font-bold rounded-lg transition-all cursor-pointer ${
              role === 'Provider'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Verified Service Provider
          </button>
        </div>

        {errorMessage && (
          <AlertBanner
            variant="error"
            message={errorMessage}
            onDismiss={() => setErrorMessage('')}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Alex Morgan"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555-0199"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Password * (min 8)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 pr-9 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Primary Locality
              </label>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Select Neighbourhood</option>
                {localities.map((l) => (
                  <option key={l.Locality_ID} value={l.Locality_ID}>
                    {l.Name} ({l.Postal_Code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* PROVIDER-SPECIFIC SECTION */}
          {role === 'Provider' && (
            <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                <Wrench className="h-4 w-4" />
                Provider Business Information
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Business / Trading Name *
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Apex EV & Solar Solutions"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Service Categories You Provide * (Select at least one)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-1 bg-white border border-slate-200 rounded-lg">
                  {categories.map((c) => (
                    <label
                      key={c.Category_ID}
                      className="flex items-center gap-2 text-xs text-slate-700 p-1.5 hover:bg-slate-50 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(c.Category_ID)}
                        onChange={() => toggleCategory(c.Category_ID)}
                        className="rounded text-emerald-600"
                      />
                      <span className="truncate">{c.Name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Experience &amp; Certifications Bio
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Brief summary of certifications, years in business, and equipment..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-emerald-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {referralCode && (
            <div className="flex items-center gap-2 p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900">
              <Tag className="h-3.5 w-3.5 text-blue-600 shrink-0" />
              <span>
                Referred by Partner Code: <strong>{referralCode}</strong>
              </span>
            </div>
          )}

          <Button
            type="submit"
            variant={role === 'Provider' ? 'secondary' : 'primary'}
            isLoading={isLoading}
            className="w-full justify-center"
          >
            Create {role} Account
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
          Already registered?{' '}
          <button
            type="button"
            onClick={() => onNavigate('/login')}
            className="font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </Card>
    </div>
  );
};
