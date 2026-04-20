import React from 'react';
import { LayoutDashboard, Camera, Sprout, History, LogOut, Leaf, MessageCircle } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { id: 'disease', icon: <Camera size={20} />, label: 'Disease Detect' },
    { id: 'crop', icon: <Sprout size={20} />, label: 'Crop Guide' },
    { id: 'chatbot', icon: <MessageCircle size={20} />, label: 'Chatbot' },
    { id: 'history', icon: <History size={20} />, label: 'History' },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-100 h-full flex-shrink-0 transition-all">
      <div className="h-20 flex items-center px-8 border-b border-slate-50">
        <div className="flex items-center gap-2 text-emerald-600 font-bold text-xl">
          <Leaf className="fill-current" />
          <span>AgroVision</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'
                : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-50">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl text-sm font-medium transition-colors"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;