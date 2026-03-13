import type { TrackingData } from '../types/tracking';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://lmawtksfwtnshxhfiory.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export async function getTrackingData(orderNumber: string, zip: string): Promise<TrackingData[]> {
  const url = `${SUPABASE_URL}/functions/v1/get-tracking-data?order=${encodeURIComponent(orderNumber)}&zip=${encodeURIComponent(zip)}`;

  const res = await fetch(url, {
    headers: {
      'apikey': SUPABASE_ANON_KEY,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'Unbekannter Fehler' }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  const data = await res.json();
  // API returns single object for one shipment, array for multiple
  return Array.isArray(data) ? data : [data];
}
