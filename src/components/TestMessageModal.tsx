import { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { wuzapiService } from '../services/api';
import { toast } from 'sonner';

interface TestMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TestMessageModal({ isOpen, onClose }: TestMessageModalProps) {
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('Olá! Mensagem de teste da Wuzapi.');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !message) return;

    setLoading(true);
    try {
      await wuzapiService.sendMessage(phone, message);
      toast.success('Mensagem enviada com sucesso!');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.error || 'Erro ao enviar mensagem');
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-md p-6 relative animate-slide-up shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <MessageSquare className="w-5 h-5 text-green-400" />
          <h2 className="text-lg font-semibold">Mensagem de Teste</h2>
        </div>

        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Número (com código de país)
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="Ex: 5511999999999"
              className="input-field font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-2">
              Mensagem
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="input-field min-h-[100px] resize-none"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Send className="w-4 h-4" /> Enviar Teste
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
