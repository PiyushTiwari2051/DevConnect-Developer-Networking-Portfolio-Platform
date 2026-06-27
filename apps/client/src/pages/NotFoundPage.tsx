import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Terminal } from 'lucide-react';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 select-none">
      <div className="space-y-6 text-center max-w-md">
        <div className="flex justify-center">
          <div className="bg-accent text-white p-3 rounded-2xl animate-bounce">
            <Terminal className="h-8 w-8" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">404 — Lost in Space</h1>
          <p className="text-sm text-slate-400">
            The workspace page you are trying to access does not exist or has been relocated.
          </p>
        </div>

        <Button
          onClick={() => navigate('/')}
          className="w-full font-bold h-11 text-sm bg-accent hover:bg-accent-hover"
        >
          Return to Dashboard
        </Button>
      </div>
    </div>
  );
}
