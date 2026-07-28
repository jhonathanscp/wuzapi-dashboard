import { useState, useEffect } from 'react';
import { Webhook } from 'lucide-react';
import { wuzapiService } from '../services/api';
import { toast } from 'sonner';

const AVAILABLE_EVENTS = [
  'Message',
  'ReadReceipt',
  'Presence',
  'HistorySync',
  'ChatPresence',
];

interface WebhookCardProps {
  initialUrl: string;
  initialEvents: string[];
  actionLoading: boolean;
  setActionLoading: (loading: boolean) => void;
}

export default function WebhookCard({ initialUrl, initialEvents, actionLoading, setActionLoading }: WebhookCardProps) {
  const [webhookUrl, setWebhookUrl] = useState(initialUrl);
  const [selectedEvents, setSelectedEvents] = useState<string[]>(initialEvents);
  const [hmac, setHmac] = useState('');

  useEffect(() => {
    setWebhookUrl(initialUrl);
    setSelectedEvents(initialEvents.length > 0 ? initialEvents : ['Message']);
  }, [initialUrl, initialEvents]);

  const handleToggleEvent = (event: string) => {
    setSelectedEvents(prev => {
      if (prev.includes(event)) {
        return prev.filter(e => e !== event);
      } else {
        return [...prev, event];
      }
    });
  };

  const handleUpdateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedEvents.length === 0) {
      toast.error('Selecione pelo menos um evento (Message é recomendado)');
      return;
    }

    setActionLoading(true);
    try {
      await wuzapiService.setWebhook(webhookUrl, selectedEvents);
      if (hmac) {
        await wuzapiService.setHmac(hmac);
      }
      toast.success('Webhook atualizado com sucesso');
    } catch (e: any) {
      toast.error(e?.response?.data?.error || 'Erro ao atualizar webhook');
    }
    setActionLoading(false);
  };

  return (
    <div className="glass-card p-6 animate-slide-up h-full flex flex-col" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
        <Webhook className="w-5 h-5 text-purple-400" />
        <h2 className="text-lg font-semibold">Configuração de Webhook</h2>
      </div>
      
      <form onSubmit={handleUpdateWebhook} className="space-y-6 flex-1 flex flex-col">
        <div>
          <label className="block text-sm font-medium text-zinc-400 mb-2">
            URL do Webhook
          </label>
          <input
            type="url"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="http://bot-app:8080/api/webhook"
            className="input-field"
            required
          />
          <p className="text-xs text-zinc-500 mt-2">
            Endereço onde a Wuzapi enviará os eventos.
          </p>
        </div>
        
        <div className="flex-1">
          <label className="block text-sm font-medium text-zinc-400 mb-3">
            Eventos Inscritos
          </label>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {AVAILABLE_EVENTS.map(event => (
              <label key={event} className="flex items-center gap-2 cursor-pointer group" onClick={() => handleToggleEvent(event)}>
                <input type="checkbox" className="hidden" checked={selectedEvents.includes(event)} readOnly />
                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedEvents.includes(event) ? 'bg-primary border-primary' : 'bg-black/20 border-white/10 group-hover:border-white/30'}`}>
                  {selectedEvents.includes(event) && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-sm text-zinc-300">{event}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Chave HMAC (Opcional)
            </label>
            <input
              type="text"
              value={hmac}
              onChange={(e) => setHmac(e.target.value)}
              placeholder="Sua chave secreta HMAC"
              className="input-field font-mono"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 mt-auto">
          <button 
            type="submit" 
            disabled={actionLoading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {actionLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              'Salvar Configurações'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
