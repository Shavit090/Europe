
import React, { useState, useMemo } from 'react';
import { Order, Carrier } from '../types';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, AlertCircle, FileWarning, Wallet, Truck, PieChart as PieChartIcon, Filter, ChevronDown, Box } from 'lucide-react';

interface DashboardProps {
  orders: Order[];
  carriers: Carrier[];
}

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; colorClass: string; trend?: string }> = ({ title, value, icon, colorClass, trend }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300">
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3.5 rounded-2xl ${colorClass} text-white shadow-sm`}>
        {icon}
      </div>
      {trend && (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
          {trend}
        </span>
      )}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">{title}</p>
      <h3 className="text-2xl font-black text-slate-800 tracking-tight">{value}</h3>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ orders, carriers }) => {
  const [filterType, setFilterType] = useState('all');

  // KPI Calculations
  const totalRevenue = orders.reduce((acc, curr) => acc + curr.sellPrice, 0);
  const totalProfit = orders.reduce((acc, curr) => acc + curr.profit, 0);
  const pendingDocs = orders.filter(o => !o.documentsReceived && o.status === 'Completed').length;
  const pendingInvoices = orders.filter(o => !o.invoiceSent && o.status === 'Completed').length;
  const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : "0";

  // Data Preparation
  const revenueData = useMemo(() => {
    if (orders.length === 0) return [];
    const grouped: Record<string, any> = {};
    orders.forEach(order => {
      const key = order.date;
      if (!grouped[key]) grouped[key] = { date: key, revenue: 0, profit: 0 };
      grouped[key].revenue += order.sellPrice;
      grouped[key].profit += order.profit;
    });
    return Object.values(grouped).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [orders]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach(o => counts[o.status] = (counts[o.status] || 0) + 1);
    const translations: Record<string, string> = {
      'New': 'Нова', 'Planned': 'Планирана', 'In Transit': 'На път',
      'Completed': 'Завършена', 'Cancelled': 'Анулирана'
    };
    return Object.entries(counts).map(([key, value]) => ({ name: translations[key] || key, value, key }));
  }, [orders]);

  const STATUS_COLORS: Record<string, string> = {
    'New': '#3b82f6', 'Planned': '#a855f7', 'In Transit': '#f97316',
    'Completed': '#10b981', 'Cancelled': '#ef4444',
  };

  if (orders.length === 0) {
    return (
      <div className="p-10 max-w-[1600px] mx-auto animate-fade-in flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="bg-white p-8 rounded-full shadow-sm mb-6 border border-slate-100">
           <Box size={64} className="text-slate-300" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Добре дошли в ProTMS</h2>
        <p className="text-slate-500 max-w-md mb-8">Системата е готова за работа. Започнете като добавите първите си логистични заявки.</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl opacity-50 pointer-events-none filter blur-[1px]">
           <StatCard title="Пример" value="€0" icon={<TrendingUp/>} colorClass="bg-gray-400" />
           <StatCard title="Пример" value="€0" icon={<Wallet/>} colorClass="bg-gray-400" />
           <StatCard title="Пример" value="0" icon={<FileWarning/>} colorClass="bg-gray-400" />
           <StatCard title="Пример" value="0" icon={<AlertCircle/>} colorClass="bg-gray-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 space-y-8 animate-fade-in max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Табло за Анализ</h2>
          <p className="text-slate-500 mt-1 font-medium">Финансово състояние и оперативни метрики</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Общ Оборот" value={`€${totalRevenue.toLocaleString()}`} icon={<TrendingUp size={24} />} colorClass="bg-blue-600" />
        <StatCard title="Нетна Печалба" value={`€${totalProfit.toLocaleString()}`} icon={<Wallet size={24} />} colorClass="bg-emerald-500" trend={`${margin}% Марж`} />
        <StatCard title="Липсващи POD" value={pendingDocs.toString()} icon={<FileWarning size={24} />} colorClass="bg-amber-500" />
        <StatCard title="Неиздадени Фактури" value={pendingInvoices.toString()} icon={<AlertCircle size={24} />} colorClass="bg-rose-500" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 xl:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-500"/> Финансова Хронология
            </h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip contentStyle={{backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} />
                <Legend iconType="circle" verticalAlign="top" height={36}/>
                <Area type="monotone" dataKey="revenue" name="Приход" stroke="#2563eb" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                <Area type="monotone" dataKey="profit" name="Печалба" stroke="#10b981" fillOpacity={1} fill="url(#colorProf)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
             <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
               <PieChartIcon size={20} className="text-purple-500"/> Разпределение
             </h3>
             <div className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                     {statusData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.key] || '#94a3b8'} />
                     ))}
                   </Pie>
                   <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                   <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{fontSize: '12px'}} />
                 </PieChart>
               </ResponsiveContainer>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
