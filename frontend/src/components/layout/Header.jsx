import React from 'react';
import { Leaf, Search } from 'lucide-react';

const Header = ({ user }) => (
  <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-4 md:px-8 sticky top-0 z-20">
    <div className="flex items-center gap-4">
      <div className="md:hidden text-emerald-600 font-bold flex gap-2">
        <Leaf /> AgroVision
      </div>
    </div>

    <div className="flex items-center gap-4 md:gap-6">
      <div className="relative hidden md:block group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-emerald-500 transition-colors" />
        <input type="text" placeholder="Search..." className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-emerald-100 outline-none transition-all" />
      </div>
      
      <div className="flex items-center gap-3 pl-4 border-l border-slate-100">
        <div className="text-right hidden md:block">
          <p className="text-sm font-bold text-slate-700">{user?.username || 'User'}</p>
          <p className="text-xs text-slate-400">{user?.email}</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold border-2 border-white shadow-sm">
          {user?.username?.[0].toUpperCase() || 'U'}
        </div>
      </div>
    </div>
  </header>
);

export default Header;