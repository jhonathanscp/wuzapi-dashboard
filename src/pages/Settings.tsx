import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Info } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { toast } from 'sonner';

export default function Settings() {
  const { apiUrl, apiToken, setApiSettings } = useAppStore();
  
  const [url, setUrl] = useState(apiUrl);
  const [token, setToken] = useState(apiToken);

  useEffect(() => {
    setUrl(apiUrl);
    setToken(apiToken);
  }, [apiUrl, apiToken]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setApiSettings(url, token);
    toast.success('Configurações salvas com sucesso!');
  };

  return (
    <div className="flex-1 max-w-2xl mx-auto w-full">
      <div className="glass-card p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
          <SettingsIcon className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold">Configurações da API</h2>
        </div>
        
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4 mb-6 flex gap-3 text-sm text-blue-200">
          <Info className="w-5 h-5 shrink-0 text-blue-400" />
          <p>
            Estas configurações substituem as variáveis de ambiente e ficam salvas no seu navegador. 
            Elas definem onde este dashboard tentará se conectar.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              URL da API Wuzapi
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Ex: http://localhost:8080 ou /api/wuzapi"
              className="input-field"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Token de Autenticação (Admin)
            </label>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Cole aqui o WUZAPI_ADMIN_TOKEN"
              className="input-field font-mono"
            />
          </div>

          <div className="pt-4 border-t border-white/5">
            <button 
              type="submit" 
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Salvar Configurações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
