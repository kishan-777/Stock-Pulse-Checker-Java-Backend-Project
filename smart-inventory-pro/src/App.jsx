import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginPage from './components/LoginPage';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import StockInOut from './pages/StockInOut';
import SalesRegister from './pages/SalesRegister';
import DemandPredictor from './pages/DemandPredictor';
import Deliveries from './pages/Deliveries';
import { api } from './services/api';
import './App.css';

const ACTIVE_USER_KEY = 'spc_v1_active_user';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_USER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.email) {
          api.setActiveUser(parsed);
          return parsed;
        }
      }
    } catch {}
    return null;
  });

  // Pull cloud state on mount / login and periodically when tab is active
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const runSync = async (forceRefreshView = false) => {
      setSyncing(true);
      const res = await api.syncFromCloud(user);
      if (!cancelled) {
        setSyncing(false);
        if (res.ok && res.synced && forceRefreshView) {
          setSyncVersion((v) => v + 1);
        }
      }
    };

    runSync(true);

    const onFocus = () => runSync(false);
    window.addEventListener('focus', onFocus);
    const interval = setInterval(() => runSync(false), 20000);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      clearInterval(interval);
    };
  }, [user]);

  const handleLoginSuccess = (profile) => {
    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(profile));
    api.setActiveUser(profile);
    setUser(profile);
    toast.success(`Welcome, ${profile.name}! Cloud sync active.`);
  };

  const handleLogout = () => {
    localStorage.removeItem(ACTIVE_USER_KEY);
    api.setActiveUser(null);
    setUser(null);
    setMobileMenuOpen(false);
  };

  const handleManualSync = async () => {
    if (!user || syncing) return;
    setSyncing(true);
    const res = await api.syncFromCloud(user);
    setSyncing(false);
    if (res.ok && res.synced) {
      setSyncVersion((v) => v + 1);
      toast.success('Synced latest data across devices!');
    } else {
      await api.pushToCloud();
      toast.info('Saved locally. Configure MYSQL_URL on Vercel for cloud sync.');
    }
  };

  if (!user) {
    return (
      <>
        <LoginPage onLoginSuccess={handleLoginSuccess} />
        <ToastContainer position="bottom-right" autoClose={3500} theme="dark" />
      </>
    );
  }

  return (
    <Router>
      <div className="app-layout">
        {/* Mobile Drawer Backdrop */}
        {mobileMenuOpen && (
          <div
            className="sidebar-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Left Hand Side Navigation Panel */}
        <Sidebar
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          user={user}
          onLogout={handleLogout}
        />

        {/* Right Hand Side Main Content Area */}
        <div className="app-main-viewport">
          <Header
            onMenuToggle={() => setMobileMenuOpen((prev) => !prev)}
            syncing={syncing}
            onSyncNow={handleManualSync}
            user={user}
            onLogout={handleLogout}
          />
          <main className="content-scroll-area" key={syncVersion}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/stock" element={<StockInOut />} />
              <Route path="/sales" element={<SalesRegister />} />
              <Route path="/deliveries" element={<Deliveries />} />
              <Route path="/cod" element={<Deliveries />} />
              <Route path="/demand-predictor" element={<DemandPredictor />} />
            </Routes>
          </main>
        </div>

        {/* Global Toast Notifications */}
        <ToastContainer
          position="bottom-right"
          autoClose={3500}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
      </div>
    </Router>
  );
}
