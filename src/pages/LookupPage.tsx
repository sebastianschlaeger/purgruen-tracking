import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

export default function LookupPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [zip, setZip] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (orderNumber.trim() && zip.trim()) {
      navigate(`/t?order=${encodeURIComponent(orderNumber.trim())}&zip=${encodeURIComponent(zip.trim())}`);
    }
  }

  return (
    <div className="max-w-[480px] mx-auto bg-white min-h-screen">
      <Header />
      <div className="px-6 py-12 text-center">
        <h1 className="text-xl font-bold mb-2">Wo ist mein Paket?</h1>
        <p className="text-sm text-gray-500 mb-6">
          Gib deine Bestellnummer und Postleitzahl ein, um den Status deiner Sendung zu sehen.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Bestellnummer (z.B. PG-12345)"
            value={orderNumber}
            onChange={e => setOrderNumber(e.target.value)}
            className="px-4 py-3.5 border border-gray-300 rounded-lg text-base outline-none focus:border-green-700 transition-colors"
          />
          <input
            type="text"
            placeholder="Postleitzahl"
            value={zip}
            onChange={e => setZip(e.target.value)}
            className="px-4 py-3.5 border border-gray-300 rounded-lg text-base outline-none focus:border-green-700 transition-colors"
          />
          <button
            type="submit"
            className="py-3.5 bg-green-800 text-white rounded-lg text-base font-semibold hover:bg-green-900 transition-colors"
          >
            Sendung verfolgen
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
}
