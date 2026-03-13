import type { OrderItem } from '../types/tracking';

interface Props {
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: string;
}

export default function OrderDetails({ orderNumber, items, shippingAddress }: Props) {
  return (
    <div className="px-6 mb-4">
      <h2 className="text-base font-bold text-gray-800 mb-3">Deine Bestellung</h2>
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
        <p className="text-[13px] text-gray-500 mb-3">Bestellung {orderNumber}</p>
        {items.map((item, i) => (
          <div key={i} className="flex gap-3 items-center mb-3 last:mb-0">
            <div className="w-14 h-14 rounded-lg bg-green-50 flex items-center justify-center text-2xl shrink-0">
              🌿
            </div>
            <div>
              <p className="text-sm font-medium">{item.title}</p>
              <p className="text-xs text-gray-500">Menge: {item.quantity}</p>
            </div>
          </div>
        ))}
        {shippingAddress && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Lieferadresse</p>
            <p className="text-sm text-gray-700 leading-relaxed">
              {shippingAddress.split(', ').map((line, i) => (
                <span key={i}>{line}<br /></span>
              ))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
