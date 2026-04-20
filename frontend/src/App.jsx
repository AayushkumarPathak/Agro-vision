import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Navbar from './components/layout/Navbar';
import useAuthStore from './store/useAuthStore';

const App = () => {
  const [currentView, setCurrentView] = useState('landing');
  const { isAuthenticated, logout } = useAuthStore();

  const handleNavigate = (view) => {
    if ((view === 'dashboard' || view === 'disease' || view === 'crop' || view === 'chatbot' || view === 'history') && !isAuthenticated) {
      setCurrentView('login');
    } else {
      setCurrentView(view);
    }
  };

  useEffect(() => {
    if (isAuthenticated && currentView === 'landing') {
      // Potentially auto-redirect to dashboard
    }
  }, [isAuthenticated]);

  return (
    <div className="font-sans text-slate-800 antialiased">
      {currentView !== 'dashboard' && <Navbar onNavigate={handleNavigate} />}
      
      <main>
        {currentView === 'landing' && <LandingPage onNavigate={handleNavigate} />}
        
        {currentView === 'login' && (
          <AuthPage 
            type="login" 
            onSuccess={() => setCurrentView('dashboard')} 
            onNavigate={handleNavigate} 
          />
        )}
        
        {currentView === 'register' && (
          <AuthPage 
            type="register" 
            onSuccess={() => setCurrentView('login')} 
            onNavigate={handleNavigate} 
          />
        )}
        
        {currentView === 'dashboard' && (
          <Dashboard 
            onLogout={() => {
              logout();
              setCurrentView('landing');
            }} 
          />
        )}
      </main>
    </div>
  );
};

export default App;
