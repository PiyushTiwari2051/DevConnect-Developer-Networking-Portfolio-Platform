import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Terminal, Github } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { addToast } = useToast();

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (res: any) => {
      setAuth(res.data.user, res.data.token);
      addToast('Logged in successfully', 'success');
      navigate('/');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Invalid email or password';
      setErrorBanner(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);
    if (!email || !password) {
      setErrorBanner('All fields are required');
      return;
    }
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 select-none">
      {/* Left panel: Dark thematic quote */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 p-16 text-white border-r border-slate-900">
        <div className="flex items-center gap-3">
          <div className="bg-accent text-white p-2 rounded-xl">
            <Terminal className="h-6 w-6" />
          </div>
          <span className="font-bold text-xl tracking-tight">DevConnect</span>
        </div>
        
        <div className="space-y-4">
          <p className="text-3xl font-extrabold leading-tight tracking-tight max-w-md">
            Where developers find the people worth building with.
          </p>
          <div className="w-16 h-1 bg-accent rounded-full"></div>
        </div>

        <div className="text-sm text-slate-500 font-mono">
          © 2026 DevConnect. Internship Submission Build.
        </div>
      </div>

      {/* Right panel: Form input */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-16 lg:px-20 bg-white">
        <div className="mx-auto w-full max-w-md space-y-8">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-2">
            {/* Mobile-only logo */}
            <div className="lg:hidden flex items-center gap-2 mb-2">
              <div className="bg-accent text-white p-1.5 rounded-lg">
                <Terminal className="h-5 w-5" />
              </div>
              <span className="font-bold text-lg text-ink">DevConnect</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              Welcome back
            </h2>
            <p className="text-sm text-ink-muted">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Email address"
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loginMutation.isPending}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loginMutation.isPending}
            />

            {errorBanner && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-semibold text-danger">
                {errorBanner}
              </div>
            )}

            <Button
              type="submit"
              className="w-full text-sm font-bold h-11"
              loading={loginMutation.isPending}
            >
              Sign In
            </Button>
          </form>

          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase select-none">
                <span className="bg-white px-2 text-ink-muted font-medium">Or continue with</span>
              </div>
            </div>

            <Button
              type="button"
              variant="secondary"
              className="w-full text-xs font-bold h-11 flex items-center justify-center gap-2"
              onClick={() => {
                addToast('GitHub OAuth is not active in internship local build.', 'info');
              }}
            >
              <Github className="h-4 w-4" />
              Continue with GitHub
            </Button>

            <p className="text-center text-sm text-ink-muted">
              New to DevConnect?{' '}
              <Link to="/register" className="font-bold text-accent hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
