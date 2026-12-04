// Utilities for client-side Bring-Your-Own-Key (BYOK) for Google Gemini AI Vision

const STORAGE_KEY = 'vision_gemini_api_key';

export function getStoredGeminiKey(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || localStorage.getItem('carrier_lens_gemini_key') || '';
  } catch {
    return '';
  }
}

export function setStoredGeminiKey(key: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, key.trim());
  } catch (e) {
    console.error('Failed to store Gemini API key in LocalStorage', e);
  }
}

export function removeStoredGeminiKey(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('carrier_lens_gemini_key');
  } catch (e) {
    console.error('Failed to remove Gemini API key', e);
  }
}

export function getGeminiAuthHeaders(): Record<string, string> {
  const key = getStoredGeminiKey();
  if (key) {
    return { 'x-gemini-api-key': key };
  }
  return {};
}
