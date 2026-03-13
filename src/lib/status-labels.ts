interface StatusInfo {
  label: string;
  icon: string;
  color: string;       // tailwind color name
  bgColor: string;     // tailwind bg class
  textColor: string;   // tailwind text class
}

const STATUS_MAP: Record<string, StatusInfo> = {
  pending:          { label: 'Wird vorbereitet',              icon: '📋', color: 'gray',   bgColor: 'bg-gray-100',    textColor: 'text-gray-700' },
  in_transit:       { label: 'Unterwegs',                     icon: '📦', color: 'orange', bgColor: 'bg-orange-50',   textColor: 'text-orange-700' },
  out_for_delivery: { label: 'In Zustellung',                 icon: '🚚', color: 'blue',   bgColor: 'bg-blue-50',     textColor: 'text-blue-700' },
  delivered:        { label: 'Zugestellt',                     icon: '✅', color: 'green',  bgColor: 'bg-green-50',    textColor: 'text-green-700' },
  awaiting_pickup:  { label: 'Bereit zur Abholung',           icon: '📬', color: 'blue',   bgColor: 'bg-blue-50',     textColor: 'text-blue-700' },
  failed_attempt:   { label: 'Zustellversuch fehlgeschlagen',  icon: '⚠️', color: 'red',    bgColor: 'bg-red-50',      textColor: 'text-red-700' },
  damaged:          { label: 'Beschaedigt',                    icon: '⚠️', color: 'red',    bgColor: 'bg-red-50',      textColor: 'text-red-700' },
  lost:             { label: 'Verloren',                       icon: '⚠️', color: 'red',    bgColor: 'bg-red-50',      textColor: 'text-red-700' },
  returned:         { label: 'Zurueckgesendet',                icon: '↩️', color: 'red',    bgColor: 'bg-red-50',      textColor: 'text-red-700' },
};

export function getStatus(status: string): StatusInfo {
  return STATUS_MAP[status] || { label: 'Unbekannt', icon: '❓', color: 'gray', bgColor: 'bg-gray-100', textColor: 'text-gray-700' };
}
