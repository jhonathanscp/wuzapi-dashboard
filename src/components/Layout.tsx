import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Activity, Settings, LogOut, Server } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { adminService, type WuzapiUser } from '../services/api';

export default function Layout() {
  const location = useLocation();
  const { setIsAuthenticated, activeInstanceToken, setActiveInstanceToken } = useAppStore();
  const [instances, setInstances] = useState<WuzapiUser[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      const users = await adminService.getUsers();
      setInstances(users);
      // Se não houver instância ativa, seleciona a primeira (opcional)
      if (users.length > 0 && !activeInstanceToken) {
        setActiveInstanceToken(users[0].token);
      }
    };
    fetchUsers();
  }, [activeInstanceToken, setActiveInstanceToken]);

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto animate-fade-in flex flex-col">
      <header className="flex items-center justify-between mb-8 glass-panel p-4 md:px-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            <Activity className="text-primary w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">Wuzapi Control</h1>
            <p className="text-xs text-zinc-400">Dashboard de Gerenciamento</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          
          {/* Instâncias Dropdown */}
          <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-white/5">
            <Server className="w-4 h-4 text-zinc-400" />
            <select 
              className="bg-transparent text-sm text-zinc-300 outline-none cursor-pointer pr-1"
              value={activeInstanceToken || ''}
              onChange={(e) => setActiveInstanceToken(e.target.value)}
              title="Instância Ativa"
            >
              <option value="" disabled className="bg-zinc-900 text-zinc-400">Selecione uma Instância</option>
              {instances.map(instance => (
                <option key={instance.token} value={instance.token} className="bg-zinc-900 text-white">
                  Instância: {instance.token.substring(0,8)}...
                </option>
              ))}
            </select>
          </div>

          <nav className="flex items-center gap-1 ml-2 mr-2 bg-black/40 p-1 rounded-lg border border-white/5">
            <Link 
              to="/" 
              className={`px-3 py-1.5 text-sm rounded-md transition-all ${location.pathname === '/' ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
            >
              Dashboard
            </Link>
            <Link 
              to="/settings" 
              className={`px-3 py-1.5 text-sm rounded-md flex items-center gap-1.5 transition-all ${location.pathname === '/settings' ? 'bg-white/10 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
            >
              <Settings className="w-3.5 h-3.5" /> Configurações
            </Link>
          </nav>
          
          <button 
            onClick={handleLogout} 
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-zinc-400 hover:text-red-400" 
            title="Sair"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
}
