import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white pt-32 pb-24 flex items-center justify-center px-5">
      <div className="max-w-lg mx-auto text-center space-y-5">
        <p className="label-uppercase text-stone">Error 404</p>
        <h1 className="font-display text-5xl sm:text-6xl font-medium text-obsidian">
          Page Not Found
        </h1>
        <p className="text-sm text-stone leading-relaxed">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Go Back
          </button>
          <Link to="/" className="btn-primary">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
