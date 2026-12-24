import { useState, FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    const { error: signInError } = await signIn(email, password);

    if (signInError) {
      setError('Invalid email or password.');
      setLoading(false);
      return;
    }

    setLoading(false);
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-soft flex items-center justify-center px-5 pt-28 pb-20">
      <div className="max-w-md w-full bg-white border border-obsidian/10 p-8 sm:p-10">
        <div className="mb-8">
          <p className="label-uppercase text-stone mb-2">Administration</p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-obsidian">
            Admin Sign In
          </h1>
          <p className="text-sm text-stone mt-2">
            Sign in to manage products, orders, gallery, and journal content.
          </p>
        </div>

        {error && (
          <div role="alert" className="mb-6 p-3.5 bg-red-50/70 border border-red-300 flex items-start gap-2.5 text-red-900">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
            <p className="text-xs">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-obsidian mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-editorial"
              placeholder="admin@example.com"
              disabled={loading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-obsidian mb-1.5">
              Password
            </label>
            <input
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-editorial"
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
