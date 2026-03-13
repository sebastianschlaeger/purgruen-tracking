interface Props {
  status: string;
}

export default function DeliveryEstimate({ status }: Props) {
  // Only show for in_transit or out_for_delivery
  if (status !== 'in_transit' && status !== 'out_for_delivery') return null;

  const text = status === 'out_for_delivery'
    ? 'Zustellung heute'
    : 'Voraussichtliche Lieferung in 1-2 Werktagen';

  return (
    <div className="mx-6 mb-4 px-4 py-3 bg-green-50 rounded-xl text-center border border-green-200 flex items-center justify-center gap-2">
      <span className="text-xs text-gray-500">🚚</span>
      <span className="text-sm font-bold text-green-800">{text}</span>
    </div>
  );
}
