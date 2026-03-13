import { BrowserRouter, Routes, Route } from 'react-router-dom'

function Placeholder({ name }: { name: string }) {
  return <div className="p-8 text-center">{name}</div>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Placeholder name="Lookup" />} />
        <Route path="/t" element={<Placeholder name="Tracking" />} />
      </Routes>
    </BrowserRouter>
  )
}
