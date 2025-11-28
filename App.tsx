
import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Orders from './components/Orders';
import Clients from './components/Clients';
import Carriers from './components/Carriers';
import GeminiAssistant from './components/GeminiAssistant';
import { MOCK_ORDERS, MOCK_CLIENTS, MOCK_CARRIERS } from './constants';
import { Order, Client, Carrier } from './types';
import { Menu, X, LayoutDashboard, FileText, Users, Truck, Box } from 'lucide-react';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // App State with LocalStorage Persistence
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('protms_orders');
    return saved ? JSON.parse(saved) : MOCK_ORDERS;
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const saved = localStorage.getItem('protms_clients');
    return saved ? JSON.parse(saved) : MOCK_CLIENTS;
  });

  const [carriers, setCarriers] = useState<Carrier[]>(() => {
    const saved = localStorage.getItem('protms_carriers');
    return saved ? JSON.parse(saved) : MOCK_CARRIERS;
  });

  // Effects to save data whenever it changes
  useEffect(() => {
    localStorage.setItem('protms_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('protms_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('protms_carriers', JSON.stringify(carriers));
  }, [carriers]);

  const handleAddOrder = (newOrder: Order) => {
    setOrders([newOrder, ...orders]);
  };

  const handleUpdateOrder = (updatedOrder: Order) => {
    setOrders(orders.map(o => o.id === updatedOrder.id ? updatedOrder : o));
  };

  const handleAddClient = (newClient: Client) => {
    setClients([newClient, ...clients]);
  };

  const handleAddCarrier = (newCarrier: Carrier) => {
    setCarriers([newCarrier, ...carriers]);
  };

  const handleUpdateCarrier = (updatedCarrier: Carrier) => {
    setCarriers(carriers.map(c => c.id === updatedCarrier.id ? updatedCarrier : c));
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard orders={orders} carriers={carriers} />;
      case 'orders':
        return <Orders orders={orders} clients={clients} carriers={carriers} onAddOrder={handleAddOrder} onUpdateOrder={handleUpdateOrder} />;
      case 'clients':
        return <Clients clients={clients} onAddClient={handleAddClient} />;
      case 'carriers':
        return <Carriers carriers={carriers} onAddCarrier={handleAddCarrier} onUpdateCarrier={handleUpdateCarrier} />;
      default:
        return <Dashboard orders={orders} carriers={carriers} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Табло', icon: LayoutDashboard },
    { id: 'orders', label: 'Заявки', icon: FileText },
    { id: 'clients', label: 'Клиенти', icon: Users },
    { id: 'carriers', label: 'Превозвачи', icon: Truck },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans flex-col">
      
      {/* Top Navigation Bar */}
      <div className="fixed top-0 w-full bg-[#0f172a] text-white z-40 px-4 md:px-6 py-3 flex justify-between items-center shadow-lg border-b border-slate-800">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
              <Box className="text-white" size={22} />
           </div>
           <div>
              <h1 className="font-black text-xl tracking-tight leading-tight">ProTMS</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest hidden sm:block">Logistics OS</p>
           </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center bg-slate-800/50 p-1.5 rounded-xl border border-slate-700/50">
             {navItems.map(item => (
               <button 
                 key={item.id}
                 onClick={() => setActiveView(item.id)}
                 className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-200 ${
                    activeView === item.id 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-700'
                 }`}
               >
                 <item.icon size={18} />
                 {item.label}
               </button>
             ))}
        </nav>

        {/* User / Mobile Toggle */}
        <div className="flex items-center gap-4">
             {/* Admin Badge */}
             <div className="hidden md:flex items-center gap-3 pl-4 border-l border-slate-700">
                <div className="text-right hidden lg:block">
                    <p className="text-xs font-bold text-white">Admin</p>
                    <p className="text-[10px] text-slate-400">Pro Plan</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-inner border border-white/10">
                    AD
                </div>
             </div>

             {/* Mobile Menu Button */}
             <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-slate-300 hover:text-white bg-slate-800 rounded-lg">
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
             </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 pt-20 bg-slate-900/95 backdrop-blur-sm md:hidden animate-fade-in">
           <nav className="p-4 space-y-2">
             {navItems.map(item => (
               <button 
                 key={item.id}
                 onClick={() => { setActiveView(item.id); setMobileMenuOpen(false); }}
                 className={`w-full flex items-center gap-4 p-4 rounded-xl font-bold text-lg transition-all ${
                    activeView === item.id 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:bg-slate-800'
                 }`}
               >
                 <item.icon size={24} />
                 {item.label}
               </button>
             ))}
           </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 pt-20 transition-all duration-300 w-full max-w-[1920px] mx-auto">
        {renderContent()}
      </main>

      {/* AI Assistant */}
      <GeminiAssistant orders={orders} clients={clients} carriers={carriers} />
    </div>
  );
};

export default App;
