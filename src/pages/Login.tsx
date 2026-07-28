import { useState } from 'react';
import { Lock, LogIn, Activity } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const setIsAuthenticated = useAppStore(state => state.setIsAuthenticated);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') { // In a real app, use proper auth
      setIsAuthenticated(true);
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card w-full max-w-md p-8 animate-fade-in relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-primary/20 blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col items-center mb-8 relative z-10">
          <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(59,130,246,0.3)]">
            <Activity className="text-primary w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            Wuzapi Control
          </h1>
          <p className="text-zinc-400 mt-2 text-sm">Painel Administrativo</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Senha de Acesso
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-zinc-500" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                className={`input-field pl-10 ${error ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                placeholder="••••••••"
                required
              />
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-400 animate-fade-in">
                Senha incorreta.
              </p>
            )}
          </div>

          <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 group">
            Entrar no Painel
            <LogIn className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
