import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Terminal, Check, X, Loader2 } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';

export function RegisterPage() {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { addToast } = useToast();

  // Debounced username for check
  const debouncedUsername = useDebounce(username.trim().toLowerCase(), 500);

  // Live availability query
  const { data: checkData, isFetching: isChecking, isError: isCheckError } = useQuery({
    queryKey: ['checkUsername', debouncedUsername],
    queryFn: () => authApi.checkUsername(debouncedUsername),
    enabled: debouncedUsername.length >= 3,
    retry: false,
  });

  const isUsernameAvailable = checkData?.data?.available;

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (res: any) => {
      setAuth(res.data.user, res.data.token);
      addToast('Account created successfully!', 'success');
      navigate('/');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to register account';
      setErrorBanner(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorBanner(null);

    if (!displayName || !username || !email || !password) {
      setErrorBanner('All fields are required');
      return;
    }

    if (username.length < 3) {
      setErrorBanner('Username must be at least 3 characters');
      return;
    }

    if (!/^[a-z0-9_]+$/.test(username.toLowerCase())) {
      setErrorBanner('Username can only contain lowercase letters, numbers, and underscores');
      return;
    }

    if (debouncedUsername.length >= 3) {
      if (isCheckError) {
        setErrorBanner('Database connection error. Please verify your database server is running.');
        return;
      }
      if (!isUsernameAvailable) {
        setErrorBanner('Username is already taken');
        return;
      }
    }

    if (password.length < 8) {
      setErrorBanner('Password must be at least 8 characters');
      return;
    }

    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorBanner('Password must contain at least one uppercase letter and one number');
      return;
    }

    registerMutation.mutate({
      displayName,
      username: username.toLowerCase().trim(),
      email: email.trim(),
      password,
    });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 select-none bg-white">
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
            Built by developers, for developers trying to build the future.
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
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-2 mb-2">
              <div className="bg-accent text-white p-1.5 rounded-lg">
                <Terminal className="h-5 w-5" />
              </div>
              <span className="font-bold text-lg text-ink">DevConnect</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              Create an account
            </h2>
            <p className="text-sm text-ink-muted">
              Get started with the developer networking platform.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <Input
              label="Display Name"
              type="text"
              placeholder="Erlich Bachman"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              disabled={registerMutation.isPending}
            />

            {/* Username with live status check */}
            <div className="relative w-full">
              <Input
                label="Username"
                type="text"
                placeholder="erlich_bachman"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, '').toLowerCase())}
                disabled={registerMutation.isPending}
                hint="Lowercase letters, numbers, underscores only"
              />
              <div className="absolute right-3 top-9 flex items-center">
                {username.trim().length >= 3 && (
                  <>
                    {isChecking ? (
                      <Loader2 className="h-4 w-4 animate-spin text-ink-muted" />
                    ) : isCheckError ? (
                      <span className="text-[10px] font-bold text-danger bg-red-50 border border-red-100 px-1.5 py-0.5 rounded select-none shadow-sm">
                        DB Offline
                      </span>
                    ) : isUsernameAvailable ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <X className="h-4 w-4 text-danger" />
                    )}
                  </>
                )}
              </div>
            </div>

            <Input
              label="Email address"
              type="email"
              placeholder="you@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={registerMutation.isPending}
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={registerMutation.isPending}
              hint="Must be at least 8 characters, with 1 uppercase letter and 1 number"
            />

            {errorBanner && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-semibold text-danger">
                {errorBanner}
              </div>
            )}

            <Button
              type="submit"
              className="w-full text-sm font-bold h-11"
              loading={registerMutation.isPending}
            >
              Sign Up
            </Button>
          </form>

          <p className="text-center text-sm text-ink-muted select-none">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
