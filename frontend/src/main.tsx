import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

function Home() {
  return (
    <div>
      <h1>Code Translation Dashboard</h1>
      <nav>
        <Link to="/">Home</Link> | <Link to="/monitoring">Monitoring</Link>
      </nav>
      <p>Welcome.</p>
    </div>
  );
}

function Monitoring() {
  return <div>Monitoring overview (HPC-friendly, no Prometheus).</div>;
}

const root = createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/monitoring" element={<Monitoring />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
