import { useEffect, useState, useCallback } from 'react';
import { wuzapiService, type ConnectionStatus } from '../services/api';
import SessionCard from '../components/SessionCard';
import WebhookCard from '../components/WebhookCard';
import ApiLogsPanel from '../components/ApiLogsPanel';

export default function Dashboard() {
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookEvents, setWebhookEvents] = useState<string[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const fetchStatus = useCallback(async () => {
    try {
      const currentStatus = await wuzapiService.checkStatus();
      setStatus(currentStatus);
      setLastUpdated(new Date());
      
      if (!currentStatus.connected || !currentStatus.loggedIn) {
        const qr = await wuzapiService.getQrCode();
        setQrCode(qr);
      } else {
        setQrCode(null);
      }

      const wh = await wuzapiService.getWebhook();
      if (wh && wh.webhook) {
        setWebhookUrl(wh.webhook);
        if (wh.subscribe) setWebhookEvents(wh.subscribe);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  if (loading && !status) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 h-full">
      {/* Indicador de Status Geral */}
      <div className="flex items-center justify-end mb-4 animate-fade-in px-2">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <div className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${status?.loggedIn ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`} />
            <span className="font-medium text-zinc-400">
              {status?.loggedIn ? 'Wuzapi Online' : 'Wuzapi Offline'}
            </span>
          </div>
          <span className="px-1.5">•</span>
          <span className="flex items-center gap-1" title={lastUpdated.toLocaleTimeString()}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-zinc-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-zinc-500"></span>
            </span>
            Atualizando em tempo real
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 flex-1 min-h-[400px]">
        <SessionCard 
          status={status}
          qrCode={qrCode}
          actionLoading={actionLoading}
          setActionLoading={setActionLoading}
          fetchStatus={fetchStatus}
        />

        <WebhookCard 
          initialUrl={webhookUrl}
          initialEvents={webhookEvents}
          actionLoading={actionLoading}
          setActionLoading={setActionLoading}
        />
      </div>

      {/* Logs Panel na parte inferior */}
      <ApiLogsPanel />
    </div>
  );
}
