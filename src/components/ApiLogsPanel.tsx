import { useState, useMemo } from 'react';
import { Terminal, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function ApiLogsPanel() {
  const { logs, clearLogs } = useAppStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'Todos' | 'Sucesso' | 'Erros' | 'Webhooks'>('Todos');

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (activeFilter === 'Todos') return true;
      if (activeFilter === 'Sucesso') return log.status && log.status >= 200 && log.status < 400;
      if (activeFilter === 'Erros') return log.type === 'error' || (log.status && log.status >= 400);
      if (activeFilter === 'Webhooks') return log.url.includes('/webhook');
      return true;
    });
  }, [logs, activeFilter]);

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'text-blue-400';
      case 'POST': return 'text-green-400';
      case 'DELETE': return 'text-red-400';
      case 'PUT': return 'text-yellow-400';
      default: return 'text-purple-400';
    }
  };

  const getStatusColor = (status?: number) => {
    if (!status) return 'text-zinc-500';
    if (status >= 200 && status < 300) return 'text-green-500';
    if (status >= 400 && status < 500) return 'text-yellow-500';
    if (status >= 500) return 'text-red-500';
    return 'text-zinc-400';
  };

  return (
    <div className={`glass-card mt-6 flex flex-col transition-all duration-300 ${isExpanded ? 'h-[400px]' : 'h-[200px]'}`}>
      <div className="flex items-center justify-between p-4 border-b border-white/5 bg-black/20 rounded-t-xl shrink-0">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-zinc-400" />
          <h2 className="text-sm font-semibold text-zinc-200">API Logs</h2>
          <span className="text-xs bg-black/40 px-2 py-0.5 rounded-full text-zinc-500 border border-white/5">
            {filteredLogs.length}
          </span>
        </div>
        
        {isExpanded && (
          <div className="hidden sm:flex items-center gap-2 bg-black/30 p-1 rounded-lg border border-white/5 mx-4">
            {['Todos', 'Sucesso', 'Erros', 'Webhooks'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter as any)}
                className={`px-3 py-1 text-xs rounded-md transition-all ${
                  activeFilter === filter 
                    ? 'bg-white/10 text-white shadow-sm' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <button 
            onClick={clearLogs}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-zinc-500 hover:text-red-400"
            title="Limpar Logs"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-zinc-500 hover:text-white"
          >
            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 font-mono text-xs space-y-2 bg-[#0a0a0a]/50 rounded-b-xl custom-scrollbar">
        {filteredLogs.length === 0 ? (
          <div className="text-zinc-600 h-full flex items-center justify-center italic">
            {logs.length === 0 ? 'Nenhuma atividade registrada ainda.' : 'Nenhum log encontrado para este filtro.'}
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex flex-col py-1.5 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors px-2 rounded">
              <div className="flex items-center gap-3">
                <span className="text-zinc-600 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' })}
                </span>
                
                <span className="shrink-0 flex items-center gap-1">
                  {log.type === 'request' ? (
                    <span className="text-blue-500/70">→</span>
                  ) : log.type === 'response' ? (
                    <span className="text-green-500/70">←</span>
                  ) : (
                    <span className="text-red-500/70">✕</span>
                  )}
                </span>
                
                <span className={`font-semibold shrink-0 ${getMethodColor(log.method)}`}>
                  {log.method}
                </span>
                
                <span className="text-zinc-300 truncate">
                  {log.url.replace('/api/wuzapi', '')}
                </span>
                
                {(log.status || log.statusText) && (
                  <span className={`ml-auto shrink-0 ${getStatusColor(log.status)}`}>
                    {log.status} {log.statusText}
                  </span>
                )}
              </div>
              
              {/* Optional: Show payload/data for errors or specific requests */}
              {log.type === 'error' && log.data && (
                <div className="mt-1 pl-16 text-red-400/80 break-all text-[10px]">
                  {typeof log.data === 'string' ? log.data : JSON.stringify(log.data)}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
