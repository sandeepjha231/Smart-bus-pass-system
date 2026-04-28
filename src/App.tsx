/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Auth } from './components/Auth';
import { Home } from './components/Home';
import { ApplyPass } from './components/ApplyPass';
import { PassDetail } from './components/PassDetail';
import { History } from './components/History';
import { Verification } from './components/Verification';
import { AdminDashboard } from './components/AdminDashboard';
import { Loader2 } from 'lucide-react';

const ProtectedRoute: React.FC<{ children: React.ReactNode; conductorOnly?: boolean; adminOnly?: boolean }> = ({ 
  children, 
  conductorOnly,
  adminOnly
}) => {
  const { user, loading, isConductor, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 font-black text-blue-500 uppercase tracking-widest text-[10px]">
        <Loader2 className="w-10 h-10 animate-spin mr-3" />
        Syncing Biometrics...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (conductorOnly && !isConductor) {
    return <Navigate to="/" />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />

          {/* Protected App Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route index element={<Home />} />
                    <Route path="apply" element={<ApplyPass />} />
                    <Route path="pass/:id" element={<PassDetail />} />
                    <Route path="history" element={<History />} />
                    <Route 
                      path="verify" 
                      element={
                        <ProtectedRoute conductorOnly>
                          <Verification />
                        </ProtectedRoute>
                      } 
                    />
                    <Route 
                      path="admin" 
                      element={
                        <ProtectedRoute adminOnly>
                          <AdminDashboard />
                        </ProtectedRoute>
                      } 
                    />
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
