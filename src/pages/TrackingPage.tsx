import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { TrackingData } from '../types/tracking';
import { getTrackingData } from '../lib/api';
import Header from '../components/Header';
import Footer from '../components/Footer';
import StatusSection from '../components/StatusSection';
import DeliveryEstimate from '../components/DeliveryEstimate';
import Timeline from '../components/Timeline';
import ProductGrid from '../components/ProductGrid';
import OrderDetails from '../components/OrderDetails';
import ErrorState from '../components/ErrorState';
import LoadingState from '../components/LoadingState';

export default function TrackingPage() {
  const [params] = useSearchParams();
  const orderNumber = params.get('order') || '';
  const zip = params.get('zip') || '';

  const [shipments, setShipments] = useState<TrackingData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber || !zip) {
      setError('Bestellnummer und Postleitzahl werden benoetigt.');
      setLoading(false);
      return;
    }

    getTrackingData(orderNumber, zip)
      .then(setShipments)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [orderNumber, zip]);

  return (
    <div className="max-w-[480px] mx-auto bg-white min-h-screen">
      <Header />
      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}
      {shipments.map((data, i) => (
        <div key={data.tracking_number || i}>
          {shipments.length > 1 && (
            <p className="px-6 pt-4 text-xs font-semibold text-gray-500 uppercase">
              Paket {i + 1} von {shipments.length}
            </p>
          )}
          <StatusSection status={data.status} trackingNumber={data.tracking_number} />
          <DeliveryEstimate status={data.status} />
          <Timeline events={data.timeline} />
        </div>
      ))}
      {shipments.length > 0 && (
        <>
          <ProductGrid />
          <OrderDetails
            orderNumber={shipments[0].order_number}
            items={shipments[0].items}
            shippingAddress={shipments[0].shipping_address}
          />
        </>
      )}
      <Footer />
    </div>
  );
}
