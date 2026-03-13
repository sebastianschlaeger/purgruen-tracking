import { useState } from 'react';
import type { TrackingEvent } from '../types/tracking';

interface Props {
  events: TrackingEvent[];
}

export default function Timeline({ events }: Props) {
  const [expanded, setExpanded] = useState(false);
  if (events.length === 0) return null;

  const visibleEvents = expanded ? events : [events[0]];

  return (
    <div className="px-6 mb-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-base font-bold text-gray-800">Sendungsverlauf</h2>
        {events.length > 1 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-green-700 text-[13px] font-semibold"
          >
            {expanded ? 'Weniger anzeigen ▴' : 'Alle anzeigen ▾'}
          </button>
        )}
      </div>
      <div className="relative pl-7">
        {visibleEvents.length > 1 && (
          <div className="absolute left-2 top-2 bottom-2 w-0.5 bg-gray-200" />
        )}
        {visibleEvents.map((event, i) => (
          <div key={i} className="relative pb-4 last:pb-0">
            <div className={`absolute -left-5 top-1 w-3 h-3 rounded-full border-2 border-white ${
              i === 0 ? 'bg-orange-500 shadow-[0_0_0_2px_theme(colors.orange.500)]' : 'bg-green-700 shadow-[0_0_0_2px_theme(colors.green.700)]'
            }`} />
            <p className="text-xs text-gray-400">
              {new Date(event.timestamp).toLocaleString('de-DE', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit',
              })} Uhr{event.location ? ` · ${event.location}` : ''}
            </p>
            <p className="text-sm font-medium mt-0.5">{event.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
