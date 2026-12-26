import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PortfolioProvider } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { OwnerLoginModal } from './components/OwnerLoginModal';
import { HomePage } from './pages/HomePage';
import { CertificatesPage } from './pages/CertificatesPage';
import { ResumePage } from './pages/ResumePage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <PortfolioProvider>
        <Navbar />
        <OwnerLoginModal />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </PortfolioProvider>
    </BrowserRouter>
  );
}
