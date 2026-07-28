import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ApiLog {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  status?: number;
  statusText?: string;
  type: 'request' | 'response' | 'error';
  data?: any;
}

interface AppState {
  isAuthenticated: boolean;
  apiUrl: string;
  apiToken: string;
  activeInstanceToken: string | null;
  logs: ApiLog[];
  setIsAuthenticated: (auth: boolean) => void;
  setApiSettings: (url: string, token: string) => void;
  setActiveInstanceToken: (token: string | null) => void;
  addLog: (log: Omit<ApiLog, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
}


const defaultApiUrl = import.meta.env.VITE_API_URL || '/api/wuzapi';
const defaultToken = import.meta.env.VITE_WUZAPI_TOKEN || '';

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      apiUrl: defaultApiUrl,
      apiToken: defaultToken,
      activeInstanceToken: null,
      logs: [],
      
      setIsAuthenticated: (auth) => set({ isAuthenticated: auth }),
      
      setApiSettings: (url, token) => set({ apiUrl: url, apiToken: token }),

      setActiveInstanceToken: (token) => set({ activeInstanceToken: token }),
      
      addLog: (log) => set((state) => {
        const newLog: ApiLog = {
          ...log,
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toISOString(),
        };
        // Mantém apenas os últimos 100 logs
        const newLogs = [newLog, ...state.logs].slice(0, 100);
        return { logs: newLogs };
      }),
      
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'wuzapi-storage',
      partialize: (state) => ({ 
        isAuthenticated: state.isAuthenticated,
        apiUrl: state.apiUrl,
        apiToken: state.apiToken,
        activeInstanceToken: state.activeInstanceToken
      }),
    }
  )
);
