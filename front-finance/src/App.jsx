import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ComiteCredito from './pages/ComiteCredito';
import BaseFinanciamentos from './pages/BaseFinanciamentos';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ComiteCredito />} />
        <Route path="/comite" element={<ComiteCredito />} />
        <Route path="/base" element={<BaseFinanciamentos />} />
        <Route path="/base-financiamentos" element={<BaseFinanciamentos />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Router>
  );
}
