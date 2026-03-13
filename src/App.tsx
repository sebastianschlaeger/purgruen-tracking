import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LookupPage from './pages/LookupPage';
import TrackingPage from './pages/TrackingPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LookupPage />} />
        <Route path="/t" element={<TrackingPage />} />
      </Routes>
    </BrowserRouter>
  );
}
