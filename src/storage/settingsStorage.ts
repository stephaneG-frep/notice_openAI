import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = 'notice_ia_settings_v1';

export type AppSettings = {
  backendUrl: string;
  openaiApiKey: string;
  openaiModel: string;
  authToken: string;
  userEmail: string;
};

function sanitizeUrl(value: string): string {
  return value.trim().replace(/\/+$/, '');
}

export const DEFAULT_SETTINGS: AppSettings = {
  backendUrl: sanitizeUrl(process.env.EXPO_PUBLIC_BACKEND_URL ?? 'http://localhost:8787'),
  openaiApiKey: '',
  openaiModel: process.env.EXPO_PUBLIC_OPENAI_MODEL ?? 'gpt-4o-mini',
  authToken: '',
  userEmail: '',
};

export async function getStoredSettings(): Promise<AppSettings | null> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      backendUrl:
        typeof parsed.backendUrl === 'string' && parsed.backendUrl.trim().length > 0
          ? sanitizeUrl(parsed.backendUrl)
          : DEFAULT_SETTINGS.backendUrl,
      openaiApiKey: typeof parsed.openaiApiKey === 'string' ? parsed.openaiApiKey.trim() : '',
      openaiModel:
        typeof parsed.openaiModel === 'string' && parsed.openaiModel.trim().length > 0
          ? parsed.openaiModel.trim()
          : DEFAULT_SETTINGS.openaiModel,
      authToken: typeof parsed.authToken === 'string' ? parsed.authToken.trim() : '',
      userEmail: typeof parsed.userEmail === 'string' ? parsed.userEmail.trim().toLowerCase() : '',
    };
  } catch {
    return null;
  }
}

export async function saveStoredSettings(settings: AppSettings): Promise<void> {
  const normalized: AppSettings = {
    backendUrl: sanitizeUrl(settings.backendUrl) || DEFAULT_SETTINGS.backendUrl,
    openaiApiKey: settings.openaiApiKey.trim(),
    openaiModel: settings.openaiModel.trim() || DEFAULT_SETTINGS.openaiModel,
    authToken: settings.authToken.trim(),
    userEmail: settings.userEmail.trim().toLowerCase(),
  };
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(normalized));
}
