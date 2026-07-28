import { useEffect, useState } from 'react';
import { QrCode, PowerOff, RefreshCcw, Pause, User, MessageSquare, Mic, Keyboard } from 'lucide-react';
import { wuzapiService, type ConnectionStatus } from '../services/api';
import { toast } from 'sonner';
import TestMessageModal from './TestMessageModal';

interface SessionCardProps {
  status: ConnectionStatus | null;
  qrCode: string | null;
  actionLoading: boolean;
  setActionLoading: (loading: boolean) => void;
  fetchStatus: () => Promise<void>;
}

export default function SessionCard({
  status,
  qrCode,
  actionLoading,
  setActionLoading,
  fetchStatus
}: SessionCardProps) {
  const [qrProgress, setQrProgress] = useState(100);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [presenceState, setPresenceState] = useState<'composing' | 'recording' | null>(null);

  useEffect(() => {
    if (qrCode && !status?.loggedIn) {
      setQrProgress(100);
      const interval = setInterval(() => {
        setQrProgress((prev) => {
          if (prev <= 0) {
            clearInterval(interval);
            fetchStatus();
            return 100;
          }
          return prev - (100 / (20 * 10)); 
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [qrCode, status?.loggedIn, fetchStatus]);

  const handleConnect = async () => {
    setActionLoading(true);
    const success = await wuzapiService.connect();
    if (success) {
      toast.success('Solicitação de conexão enviada');
      await fetchStatus();
    } else {
      toast.error('Falha ao conectar');
    }
    setActionLoading(false);
  };

  const handleDisconnect = async () => {
    setActionLoading(true);
    const success = await wuzapiService.disconnect();
    if (success) {
      toast.success('Sessão pausada com sucesso');
      await fetchStatus();
    } else {
      toast.error('Falha ao pausar sessão');
    }
    setActionLoading(false);
  };

  const handleLogout = async () => {
    if (!confirm('Tem certeza que deseja desvincular o aparelho? Você precisará escanear o QR Code novamente.')) {
      return;
    }
    setActionLoading(true);
    const success = await wuzapiService.logout();
    if (success) {
      toast.success('Aparelho desvinculado com sucesso');
      await fetchStatus();
    } else {
      toast.error('Falha ao desvincular');
    }
    setActionLoading(false);
  };

  const togglePresence = async (state: 'composing' | 'recording') => {
    try {
      if (presenceState === state) {
        await wuzapiService.sendPresence('paused');
        setPresenceState(null);
      } else {
        await wuzapiService.sendPresence(state);
        setPresenceState(state);
      }
    } catch (e) {
      toast.error('Erro ao enviar presença');
    }
  };

  // Extrai número do JID (ex: 551199999999@s.whatsapp.net -> 551199999999)
  const phoneNumber = status?.jid ? status.jid.split('@')[0] : null;

  return (
    <div className="glass-card p-6 animate-slide-up h-full flex flex-col" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
        <QrCode className="w-5 h-5 text-blue-400" />
        <h2 className="text-lg font-semibold">Sessão do WhatsApp</h2>
      </div>
      
      <div className="flex flex-col items-center justify-center py-4 flex-1">
        {status?.loggedIn ? (
          <div className="text-center w-full">
            {/* Foto de Perfil ou Ícone Default */}
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/20 relative overflow-hidden bg-zinc-800">
              <div className="absolute inset-0 rounded-full bg-green-500/10 animate-pulse pointer-events-none"></div>
              {status.profilePic ? (
                <img src={status.profilePic} alt="Perfil" className="w-full h-full object-cover relative z-10" />
              ) : (
                <User className="w-10 h-10 text-green-500 relative z-10" />
              )}
            </div>
            
            <h3 className="text-xl font-medium text-white mb-1">
              {status.pushName || 'Sessão Ativa'}
            </h3>
            
            {phoneNumber && (
              <p className="text-zinc-400 text-sm font-mono mb-4">+{phoneNumber}</p>
            )}

            <p className="text-zinc-500 text-xs mb-6">O bot está conectado e pronto para uso.</p>
            
            <div className="flex items-center justify-center gap-2 mb-6">
              <button 
                onClick={() => togglePresence('composing')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${presenceState === 'composing' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' : 'bg-black/20 text-zinc-400 border-white/10 hover:border-white/20'}`}
              >
                <Keyboard className="w-3.5 h-3.5" /> Digitando...
              </button>
              <button 
                onClick={() => togglePresence('recording')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${presenceState === 'recording' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-black/20 text-zinc-400 border-white/10 hover:border-white/20'}`}
              >
                <Mic className="w-3.5 h-3.5" /> Gravando Áudio...
              </button>
            </div>

            <div className="flex flex-col gap-3 w-full max-w-xs mx-auto">
              <button 
                onClick={() => setIsModalOpen(true)} 
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4" /> Enviar Mensagem de Teste
              </button>

              <button 
                onClick={handleDisconnect} 
                disabled={actionLoading}
                className="btn-secondary w-full flex items-center justify-center gap-2"
                title="Pausa a sessão mantendo o vínculo"
              >
                <Pause className="w-4 h-4" /> Pausar Sessão
              </button>

              <button 
                onClick={handleLogout} 
                disabled={actionLoading}
                className="btn-danger w-full flex items-center justify-center gap-2 !bg-red-600 hover:!bg-red-700 !border-red-600 !text-white"
                title="Desvincula permanentemente o aparelho"
              >
                <PowerOff className="w-4 h-4" /> Desvincular Aparelho
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center w-full">
            {qrCode ? (
              <div className="flex flex-col items-center w-full">
                <div className="bg-white p-4 rounded-xl shadow-2xl mb-4 w-[232px] h-[232px] flex items-center justify-center relative overflow-hidden">
                  <img src={qrCode} alt="WhatsApp QR Code" className="w-[200px] h-[200px] relative z-10" />
                </div>
                
                <div className="w-[232px] h-1.5 bg-zinc-800 rounded-full mb-6 overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-100 ease-linear"
                    style={{ width: `${qrProgress}%` }}
                  />
                </div>

                <p className="text-zinc-400 text-sm mb-6">Escaneie o QR Code no seu WhatsApp.</p>
                <button 
                  onClick={fetchStatus}
                  className="btn-secondary flex items-center justify-center gap-2 mx-auto text-sm"
                >
                  <RefreshCcw className="w-4 h-4" /> Atualizar QR Code
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mb-6">
                  <QrCode className="w-8 h-8 text-zinc-500" />
                </div>
                <p className="text-zinc-400 text-sm mb-6">A sessão não está iniciada.</p>
                <button 
                  onClick={handleConnect}
                  disabled={actionLoading}
                  className="btn-primary w-full max-w-xs flex items-center justify-center gap-2 mx-auto"
                >
                  <RefreshCcw className="w-4 h-4" /> Iniciar / Gerar QR
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <TestMessageModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
