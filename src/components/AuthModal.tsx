import { useState, useEffect, FormEvent } from 'react';
import { X, AlertCircle, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialMode?: 'login' | 'signup';
}

export default function AuthModal({ isOpen, onClose, onSuccess, initialMode = 'login' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setError('');
    setSuccess('');
    setLoading(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!email.trim() || !password) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    if (mode === 'login') {
      const { error: signInError } = await signIn(email.trim(), password);
      if (signInError) {
        setError('Invalid email or password.');
        setLoading(false);
        return;
      }
      setSuccess('Signed in successfully.');
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 600);
    } else {
      const { error: signUpError } = await signUp(email.trim(), password, fullName.trim());
      if (signUpError) {
        setError(signUpError.message || 'Failed to create account. Please try again.');
        setLoading(false);
        return;
      }
      setSuccess('Account created successfully.');
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 700);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-4"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'login' ? 'Sign in' : 'Create account'}
    >
      <div
        className="absolute inset-0 bg-obsidian/60 backdrop-blur-[2px]"
        onClick={handleClose}
      />

      <div className="relative bg-white border border-obsidian/15 p-7 sm:p-10 w-full max-w-md max-h-[90vh] overflow-y-auto animate-fadeIn">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 text-stone hover:text-obsidian transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>

        <div className="mb-8">
          <p className="label-uppercase text-stone mb-2">Account</p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-obsidian">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h2>
          <p className="text-sm text-stone mt-2">
            {mode === 'login'
              ? 'Access your saved bag and order history.'
              : 'Save your bag and track your orders with Cardinal Premiums.'}
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-5 p-3.5 bg-red-50/70 border border-red-300 flex items-start gap-2.5 text-red-900">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            <p className="text-xs">{error}</p>
          </div>
        )}

        {success && (
          <div role="status" className="mb-5 p-3.5 bg-soft border border-espresso/40 flex items-start gap-2.5 text-obsidian">
            <Check className="w-4 h-4 flex-shrink-0 mt-0.5 text-espresso" strokeWidth={1.75} />
            <p className="text-xs">{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-fullName" className="block text-xs font-medium text-obsidian mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                id="auth-fullName"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-editorial"
                placeholder="Your full name"
                disabled={loading}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-obsidian mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              id="auth-email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-editorial"
              placeholder="you@example.com"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-obsidian mb-1.5">
              Password *
            </label>
            <input
              type="password"
              id="auth-password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-editorial"
              placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'}
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5"
          >
            {loading
              ? mode === 'login'
                ? 'Signing In...'
                : 'Creating Account...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-ivory text-center">
          <p className="text-xs text-stone">
            {mode === 'login' ? 'New to Cardinal Premiums? ' : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError('');
                setSuccess('');
              }}
              className="font-medium text-obsidian underline underline-offset-4 hover:text-espresso transition-colors"
              disabled={loading}
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
