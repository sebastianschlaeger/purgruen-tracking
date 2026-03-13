import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LookupPage from './pages/LookupPage';

function TrackingPlaceholder() {
  return <div className="p-8 text-center">Tracking (coming next)</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LookupPage />} />
        <Route path="/t" element={<TrackingPlaceholder />} />
      </Routes>
    </BrowserRouter>
  );
}
