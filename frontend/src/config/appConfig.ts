import { Base64FilePayload, PublicSettings } from '../types';

export const FRONTEND_CONFIG = {
  APP_NAME: 'Local Demand Gap Finder',
  API_URL: (import.meta.env.VITE_APPS_SCRIPT_URL || '').trim(),
  SESSION_STORAGE_KEY: 'ldgf_session_v1',
  ATTRIBUTION_STORAGE_KEY: 'ldgf_attribution_v1',
  REQUEST_TIMEOUT_MS: 25000,
  MAX_UPLOAD_BYTES: 3 * 1024 * 1024,
  ALLOWED_UPLOAD_MIMES: ['application/pdf', 'image/jpeg', 'image/png']
};

export const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  PLATFORM_NAME: 'Local Demand Gap Finder',
  CURRENCY_CODE: 'USD',
  CURRENCY_SYMBOL: '$',
  DEFAULT_COMMISSION_PCT: 12,
  PAYMENT_INSTRUCTIONS:
    'Transfer using the instructions provided by the platform administrator and enter your payment reference below.',
  SUPPORT_EMAIL: '',
  SOCIAL_LINKEDIN: '',
  SOCIAL_X: '',
  SOCIAL_FACEBOOK: '',
  SOCIAL_INSTAGRAM: ''
};

export function isBackendConfigured(): boolean {
  return Boolean(FRONTEND_CONFIG.API_URL);
}

export function formatCurrency(amount: number | string | undefined, symbol = '$'): string {
  const num = Number(amount || 0);
  if (!Number.isFinite(num)) {
    return `${symbol}0.00`;
  }
  return `${symbol}${num.toFixed(2)}`;
}

export function formatDateTime(iso: string | undefined): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatDateOnly(iso: string | undefined): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Validates file type/size and converts browser File to Base64 payload for Apps Script Drive upload.
 */
export function readFileAsBase64(file: File): Promise<Base64FilePayload> {
  return new Promise((resolve, reject) => {
    if (!FRONTEND_CONFIG.ALLOWED_UPLOAD_MIMES.includes(file.type)) {
      reject(new Error('Only PDF, JPG, and PNG files are allowed.'));
      return;
    }
    if (file.size > FRONTEND_CONFIG.MAX_UPLOAD_BYTES) {
      reject(new Error('File size exceeds the 3 MB maximum limit.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const base64Data = result.includes(',') ? result.split(',')[1] : result;
      resolve({
        fileName: file.name,
        mimeType: file.type,
        base64Data
      });
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export interface AttributionData {
  ref?: string;
  utmSource?: string;
  utmCampaign?: string;
}

/**
 * Captures ?ref=, ?utm_source=, and ?utm_campaign= from both search and hash query strings.
 */
export function captureUrlAttribution(): AttributionData {
  const params = new URLSearchParams(window.location.search);
  const hashParts = window.location.hash.split('?');
  const hashParams = new URLSearchParams(hashParts[1] || '');

  const ref = (params.get('ref') || hashParams.get('ref') || '').trim().toUpperCase();
  const utmSource = (params.get('utm_source') || hashParams.get('utm_source') || '').trim();
  const utmCampaign = (params.get('utm_campaign') || hashParams.get('utm_campaign') || '').trim();

  const existing = getStoredAttribution();
  const merged: AttributionData = {
    ref: ref || existing.ref || '',
    utmSource: utmSource || existing.utmSource || '',
    utmCampaign: utmCampaign || existing.utmCampaign || ''
  };

  try {
    if (merged.ref || merged.utmSource || merged.utmCampaign) {
      sessionStorage.setItem(FRONTEND_CONFIG.ATTRIBUTION_STORAGE_KEY, JSON.stringify(merged));
    }
  } catch {
    // Ignore storage restriction
  }
  return merged;
}

export function getStoredAttribution(): AttributionData {
  try {
    const raw = sessionStorage.getItem(FRONTEND_CONFIG.ATTRIBUTION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AttributionData) : {};
  } catch {
    return {};
  }
}
