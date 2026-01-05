
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import PuestaMarcha from './components/PuestaMarcha';
import Cotizaciones from './components/Cotizaciones';
import Garantias from './components/Garantias';
import Administracion from './components/Administracion';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/" element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/puesta-en-marcha" element={
          <ProtectedRoute>
            <Layout>
              <PuestaMarcha />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/cotizaciones" element={
          <ProtectedRoute>
            <Layout>
              <Cotizaciones />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/garantias" element={
          <ProtectedRoute>
            <Layout>
              <Garantias />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/administracion" element={
          <ProtectedRoute>
            <Layout>
              <Administracion />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;