import axios from 'axios';
import { useAppStore } from '../store/useAppStore';

export const api = axios.create();

// Interceptor para adicionar base URL, Token dinamicamente e logar requests
api.interceptors.request.use(
  (config) => {
    const { apiUrl, apiToken, activeInstanceToken, addLog } = useAppStore.getState();
    
    config.baseURL = apiUrl || '/api/wuzapi';
    
    // Se a rota for de admin, usa o apiToken (admin token). Caso contrário, usa a instância ativa ou fallback
    const isAdminRoute = config.url?.startsWith('/admin');
    const tokenToUse = isAdminRoute ? apiToken : (activeInstanceToken || apiToken);
    
    if (tokenToUse) {
      config.headers['Authorization'] = tokenToUse;
      config.headers['token'] = tokenToUse;
    }

    // Log the request
    addLog({
      method: config.method?.toUpperCase() || 'GET',
      url: config.url || '',
      type: 'request',
      data: config.data,
    });

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para logar responses e errors
api.interceptors.response.use(
  (response) => {
    const { addLog } = useAppStore.getState();
    
    addLog({
      method: response.config.method?.toUpperCase() || 'GET',
      url: response.config.url || '',
      status: response.status,
      statusText: response.statusText,
      type: 'response',
      data: response.data,
    });

    return response;
  },
  (error) => {
    const { addLog } = useAppStore.getState();
    
    addLog({
      method: error.config?.method?.toUpperCase() || 'UNKNOWN',
      url: error.config?.url || '',
      status: error.response?.status,
      statusText: error.response?.statusText || error.message,
      type: 'error',
      data: error.response?.data || error.message,
    });

    return Promise.reject(error);
  }
);

export interface ConnectionStatus {
  connected: boolean;
  loggedIn: boolean;
  pushName?: string;
  platform?: string;
  jid?: string;
  profilePic?: string;
}

export interface WuzapiStatusResponse {
  webhook?: string;
  jid?: string;
  events?: string;
  details?: string;
}

export interface QrResponse {
  QRCode: string;
}

export interface WuzapiUser {
  token: string;
}

export const adminService = {
  getUsers: async (): Promise<WuzapiUser[]> => {
    try {
      // Endpoint /admin/users deve retornar algo como a lista de tokens/instâncias
      const res = await api.get('/admin/users');
      // Supondo que retorne { data: [{ token: "..." }, ...] } ou um array direto
      const data = res.data?.data || res.data || [];
      if (Array.isArray(data)) return data;
      return [];
    } catch (e) {
      console.error('Erro ao buscar usuários:', e);
      return [];
    }
  }
};

export const wuzapiService = {
  checkStatus: async (): Promise<ConnectionStatus> => {
    try {
      const res = await api.get('/session/status');
      
      const data = res.data?.data || {};
      
      return { 
        connected: data.connected === true, 
        loggedIn: data.loggedIn === true,
        pushName: data.pushName,
        platform: data.platform,
        jid: data.jid || data.user,
        profilePic: data.profilePic || data.avatar
      };
    } catch (e: any) {
      const msg = e.response?.data?.error || e.message;
      if (msg?.includes('not connected')) return { connected: false, loggedIn: false };
      if (msg?.includes('not logged in')) return { connected: true, loggedIn: false };
      return { connected: false, loggedIn: false };
    }
  },

  getQrCode: async (): Promise<string | null> => {
    try {
      const res = await api.get('/session/qr');
      return res.data?.data?.QRCode || null;
    } catch (e) {
      return null;
    }
  },

  connect: async (): Promise<boolean> => {
    try {
      await api.post('/session/connect', { Subscribe: ["Message"], Immediate: false });
      return true;
    } catch (e) {
      return false;
    }
  },

  logout: async (): Promise<boolean> => {
    try {
      await api.post('/session/logout');
      return true;
    } catch (e) {
      return false;
    }
  },

  disconnect: async (): Promise<boolean> => {
    try {
      await api.post('/session/disconnect');
      return true;
    } catch (e) {
      return false;
    }
  },

  getWebhook: async () => {
    try {
      const res = await api.get('/webhook');
      return res.data;
    } catch (e) {
      return null;
    }
  },

  setWebhook: async (webhookUrl: string, events: string[]) => {
    try {
      const res = await api.post('/webhook', {
        webhookurl: webhookUrl,
        events: events
      });
      return res.data;
    } catch (e) {
      throw e;
    }
  },

  setHmac: async (hmacKey: string) => {
    try {
      const res = await api.post('/session/hmac/config', { hmac: hmacKey });
      return res.data;
    } catch (e) {
      throw e;
    }
  },

  sendMessage: async (phone: string, text: string) => {
    try {
      const res = await api.post('/chat/send/text', {
        phone: phone,
        text: text
      });
      return res.data;
    } catch (e) {
      throw e;
    }
  },

  sendPresence: async (presence: 'composing' | 'recording' | 'paused') => {
    try {
      const res = await api.post('/chat/presence', { state: presence });
      return res.data;
    } catch (e) {
      throw e;
    }
  }
};
