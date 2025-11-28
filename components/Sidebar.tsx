
import React from 'react';
import { LayoutDashboard, Truck, Users, FileText, Settings, Box } from 'lucide-react';
import { NavItem } from '../types';

interface SidebarProps {
  activeView: string;
  onChangeView: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onChangeView }) => {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Табло', icon: <LayoutDashboard size={22} /> },
    { id: 'orders', label: 'Заявки', icon: <FileText size={22} /> },
    { id: 'clients', label: 'Клиенти', icon: <Users size={22} /> },
    { id: 'carriers', label: 'Превозвачи', icon: <Truck size={22} /> },
  ];

  return (
    <div className="w-72 bg-[#0f172a] text-white h-screen fixed left-0 top-0 flex flex-col z-40 hidden md:flex shadow-2xl font-sans">
      <div className="p-8 pb-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/50">
            <Box className="text-white" size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white">ProTMS</h1>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">Logistics OS</p>
          </div>
        </div>
        <div className="h-px bg-slate-800/50 w-full" />
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        <ul>
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onChangeView(item.id)}
                className={`w-full flex items-center gap-4 px-5 py-4 text-sm font-bold rounded-2xl transition-all duration-300 group ${
                  activeView === item.id
                    ? 'bg-blue-600 text-white shadow-xl shadow-blue-900/40 translate-x-1'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white hover:translate-x-1'
                }`}
              >
                <span className={`transition-colors duration-200 ${activeView === item.id ? 'text-white' : 'text-slate-500 group-hover:text-blue-400'}`}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 m-4 bg-slate-800/40 rounded-3xl border border-slate-700/30 backdrop-blur-sm">
        <button className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-slate-800 transition-colors group">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-lg">
            AD
          </div>
          <div className="text-left flex-1">
            <p className="text-sm font-bold text-white">Admin</p>
            <p className="text-[10px] text-slate-400 font-medium">Pro Plan Active</p>
          </div>
          <Settings size={18} className="text-slate-500 group-hover:text-white transition-colors" />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
