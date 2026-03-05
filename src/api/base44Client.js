import { createClient } from '@base44/sdk';
import { appParams } from '@/lib/app-params';
import { localEntities, localIntegrations } from './localEntities';

const { appId, token, functionsVersion, appBaseUrl } = appParams;

const isLocalMode = !appBaseUrl;

// When VITE_BASE44_APP_BASE_URL is not set, use localStorage for all data
export const base44 = isLocalMode
  ? {
      entities: localEntities,
      integrations: localIntegrations,
      auth: { me: async () => ({ name: 'Local', email: 'local@localhost' }) },
    }
  : createClient({
      appId,
      token,
      functionsVersion,
      serverUrl: '',
      requiresAuth: false,
      appBaseUrl,
    });
