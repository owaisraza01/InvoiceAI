import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { supabase } from './lib/supabase';

import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import CreateInvoice from './pages/CreateInvoice';
import CreateProposal from './pages/CreateProposal';
import Settings from './pages/Settings';
import Pricing from './pages/Pricing';
import TeamManagement from './pages/TeamManagement';
import ApiKeys from './pages/ApiKeys';
import Support from './pages/Support';

function ProtectedRoute({ children, user }) {
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function PublicRoute({ children, user }) {
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        if (session?.user) loadProfile(session.user.id);
      })
      .catch((err) => {
        console.warn('Failed to get session:', err);
      })
      .finally(() => {
        setLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId) => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-950 bg-mesh">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
            <div className="absolute inset-0 w-12 h-12 border-2 border-neon-violet/20 border-b-neon-violet rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
          </div>
          <p className="text-sm text-gray-500 font-medium tracking-wider uppercase">Loading</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            background: '#161637',
            color: '#e2e8f0',
            fontSize: '14px',
            border: '1px solid rgba(42, 42, 90, 0.5)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            backdropFilter: 'blur(12px)',
          },
        }}
      />

      <Routes>
        {/* Public routes (no navbar) */}
        <Route
          path="/login"
          element={
            <PublicRoute user={user}>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicRoute user={user}>
              <Signup />
            </PublicRoute>
          }
        />

        {/* Landing page */}
        <Route
          path="/"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <>
                <Navbar user={null} />
                <Landing />
              </>
            )
          }
        />

        {/* Public pricing (with navbar) */}
        <Route
          path="/pricing"
          element={
            <>
              <Navbar user={user} profile={profile} />
              <Pricing userPlan={profile?.plan || 'free'} />
            </>
          }
        />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Navbar user={user} profile={profile} />
              <Dashboard userPlan={profile?.plan || 'free'} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-invoice"
          element={
            <ProtectedRoute user={user}>
              <Navbar user={user} profile={profile} />
              <CreateInvoice userPlan={profile?.plan || 'free'} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-proposal"
          element={
            <ProtectedRoute user={user}>
              <Navbar user={user} profile={profile} />
              <CreateProposal userPlan={profile?.plan || 'free'} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute user={user}>
              <Navbar user={user} profile={profile} />
              <Settings userPlan={profile?.plan || 'free'} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/team"
          element={
            <ProtectedRoute user={user}>
              <Navbar user={user} profile={profile} />
              <TeamManagement userPlan={profile?.plan || 'free'} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/api-keys"
          element={
            <ProtectedRoute user={user}>
              <Navbar user={user} profile={profile} />
              <ApiKeys userPlan={profile?.plan || 'free'} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/support"
          element={
            <ProtectedRoute user={user}>
              <Navbar user={user} profile={profile} />
              <Support userPlan={profile?.plan || 'free'} />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
