import React from 'react';
import { Leaf } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const Navbar = ({ onNavigate }) => {
  const { isAuthenticated, logout } = useAuthStore();

  return (
    <nav className="flex items-center justify-between px-6 py-4 md:px-12 sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
      <div 
        className="flex items-center gap-2 text-emerald-600 font-bold text-xl cursor-pointer"
        onClick={() => onNavigate('landing')}
      >
        <Leaf className="fill-current" />
        <span>AgroVision</span>
      </div>
      <div className="flex items-center gap-4">
        {isAuthenticated ? (
          <>
            <button onClick={() => onNavigate('dashboard')} className="text-slate-600 font-medium hover:text-emerald-600 transition-colors">Dashboard</button>
            <button onClick={logout} className="text-slate-600 font-medium hover:text-emerald-600 transition-colors">Logout</button>
          </>
        ) : (
          <>
            <button onClick={() => onNavigate('login')} className="text-slate-600 font-medium hover:text-emerald-600 transition-colors">Log In</button>
            <button onClick={() => onNavigate('register')} className="bg-emerald-600 text-white px-5 py-2 rounded-full font-medium hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
              Get Started
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
