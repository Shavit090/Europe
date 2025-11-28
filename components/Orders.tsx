
import React, { useState } from 'react';
import { Order, OrderStatus, Client, Carrier, CargoType } from '../types';
import { Plus, Search, MapPin, ArrowRight, FileCheck, AlertTriangle, Banknote, Clock, Scale, Box, X, Save, Calculator, ChevronDown, Map as MapIcon, Calendar, Truck, User, Edit } from 'lucide-react';
import { generateLogisticsInsight } from '../services/geminiService';

interface OrdersProps {
  orders: Order[];
  clients: Client[];
  carriers: Carrier[];
  onAddOrder: (order: Order) => void;
  onUpdateOrder: (order: Order) => void;
}

const Orders: React.FC<OrdersProps> = ({ orders, clients, carriers, onAddOrder, onUpdateOrder }) => {
  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  
  // State for expanding rows
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Form State
  const [newOrder, setNewOrder] = useState<Partial<Order>>({
    loadingAddress: '',
    unloadingAddress: '',
    sellPrice: 0,
    buyPrice: 0,
    distanceKm: 0,
    weightKg: 0,
    goodsDescription: '',
    cargoType: CargoType.GENERAL,
    incoterms: 'DAP'
  });

  const getClientName = (id: string) => clients.find(c => c.id === id)?.name || 'Unknown';
  const getCarrierName = (id: string) => carriers.find(c => c.id === id)?.name || 'Unknown';

  const toggleExpand = (id: string) => {
    setExpandedOrderId(prev => prev === id ? null : id);
  };

  const openEditModal = (order: Order, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent toggling expand
    setNewOrder({ ...order });
    setShowAddForm(true);
  };

  const handleStatusChange = (order: Order, newStatus: string, e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation();
    onUpdateOrder({
        ...order,
        status: newStatus as OrderStatus
    });
  };

  const calculateDistance = async () => {
    if (!newOrder.loadingAddress || !newOrder.unloadingAddress) return;
    setIsCalculating(true);
    try {
      const query = `Calculate the road distance in kilometers between "${newOrder.loadingAddress}" and "${newOrder.unloadingAddress}". Return ONLY the number (e.g., 450). Do not write text.`;
      const response = await generateLogisticsInsight([], [], [], query);
      const distance = parseInt(response.text.replace(/[^0-9]/g, ''));
      if (!isNaN(distance) && distance > 0) {
        setNewOrder(prev => ({ ...prev, distanceKm: distance }));
      }
    } catch (error) {
      console.error("Calculation error", error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSaveOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrder.clientId || !newOrder.carrierId) {
      alert("Моля изберете Клиент и Превозвач");
      return;
    }

    const isEdit = !!newOrder.id;

    const orderPayload: Order = {
      id: newOrder.id || `o${Date.now()}`,
      orderNumber: newOrder.orderNumber || `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      clientRef: newOrder.clientRef || 'N/A',
      status: newOrder.status || OrderStatus.NEW,
      date: newOrder.date || new Date().toISOString().split('T')[0],
      clientId: newOrder.clientId,
      carrierId: newOrder.carrierId,
      loadingAddress: newOrder.loadingAddress || '',
      unloadingAddress: newOrder.unloadingAddress || '',
      deliveryDate: newOrder.deliveryDate || '',
      distanceKm: Number(newOrder.distanceKm) || 0,
      weightKg: Number(newOrder.weightKg) || 0,
      loadingMeters: Number(newOrder.loadingMeters) || 0,
      goodsDescription: newOrder.goodsDescription || 'General Cargo',
      cargoType: newOrder.cargoType || CargoType.GENERAL,
      incoterms: newOrder.incoterms || 'DAP',
      sellPrice: Number(newOrder.sellPrice) || 0,
      buyPrice: Number(newOrder.buyPrice) || 0,
      profit: (Number(newOrder.sellPrice) || 0) - (Number(newOrder.buyPrice) || 0),
      currency: 'EUR',
      documentsReceived: newOrder.documentsReceived || false,
      invoiceSent: newOrder.invoiceSent || false,
      truckPlate: newOrder.truckPlate,
      driverName: newOrder.driverName
    };

    if (isEdit) {
        onUpdateOrder(orderPayload);
    } else {
        onAddOrder(orderPayload);
    }

    setShowAddForm(false);
    setNewOrder({ cargoType: CargoType.GENERAL, incoterms: 'DAP' });
  };

  const filteredOrders = orders.filter(order => {
    const matchesStatus = filter === 'All' || order.status === filter;
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getClientName(order.clientId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.loadingAddress.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const translateStatus = (status: string) => {
    const map: Record<string, string> = {
      'All': 'Всички', 'New': 'Нова', 'Planned': 'Планирана', 'In Transit': 'На път',
      'Completed': 'Завършена', 'Cancelled': 'Анулирана'
    };
    return map[status] || status;
  };

  const getStatusStyle = (status: OrderStatus) => {
      switch (status) {
          case OrderStatus.NEW: return 'bg-blue-100 text-blue-700 border-blue-200';
          case OrderStatus.PLANNED: return 'bg-purple-100 text-purple-700 border-purple-200';
          case OrderStatus.IN_TRANSIT: return 'bg-orange-100 text-orange-700 border-orange-200';
          case OrderStatus.COMPLETED: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
          case OrderStatus.CANCELLED: return 'bg-red-100 text-red-700 border-red-200';
          default: return 'bg-slate-100 text-slate-700 border-slate-200';
      }
  };

  const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all focus:bg-white";
  const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="p-6 md:p-10 h-full flex flex-col relative max-w-[1600px] mx-auto animate-fade-in font-sans">
      
      {/* ADD/EDIT ORDER MODAL */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl h-[85vh] overflow-hidden animate-fade-in-up border border-slate-100 flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                    {newOrder.id ? 'Редактиране на Заявка' : 'Нова Логистична Заявка'}
                </h3>
                <p className="text-sm text-slate-500">
                    {newOrder.id ? `Промяна на детайли за ${newOrder.orderNumber}` : 'Въведете детайли за транспорта'}
                </p>
              </div>
              <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 p-2 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col md:flex-row bg-slate-50/50">
              {/* Form Side */}
              <div className="w-full md:w-3/5 p-0 flex flex-col border-r border-slate-200 h-full overflow-y-auto bg-white">
                <form onSubmit={handleSaveOrder} className="p-8 space-y-8">
                  {/* Client & Carrier Selection */}
                  <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-4">
                         <label className={labelClass}>Клиент</label>
                         <select className={inputClass} value={newOrder.clientId || ''} onChange={(e) => setNewOrder({...newOrder, clientId: e.target.value})} required>
                            <option value="">Избери Клиент...</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                         </select>
                         <input type="text" placeholder="Реф. Номер" value={newOrder.clientRef || ''} className={inputClass} onChange={(e) => setNewOrder({...newOrder, clientRef: e.target.value})} />
                      </div>
                      <div className="space-y-4">
                         <label className={labelClass}>Превозвач</label>
                         <select className={inputClass} value={newOrder.carrierId || ''} onChange={(e) => setNewOrder({...newOrder, carrierId: e.target.value})} required>
                            <option value="">Избери Превозвач...</option>
                            {carriers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                         </select>
                         <div className="flex gap-2">
                             <input type="text" placeholder="Камион" value={newOrder.truckPlate || ''} className={inputClass} onChange={(e) => setNewOrder({...newOrder, truckPlate: e.target.value})} />
                             <input type="text" placeholder="Шофьор" value={newOrder.driverName || ''} className={inputClass} onChange={(e) => setNewOrder({...newOrder, driverName: e.target.value})} />
                         </div>
                      </div>
                  </div>

                  {/* Locations */}
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-5">
                    <div className="relative pl-8">
                        <div className="absolute left-2 top-3 bottom-3 w-0.5 bg-slate-200"></div>
                        <div className="space-y-5">
                            <div>
                                <label className={labelClass}>Товарен Адрес</label>
                                <div className="relative">
                                    <div className="absolute left-[-26px] top-2.5 w-4 h-4 rounded-full border-2 border-emerald-500 bg-white"></div>
                                    <input type="text" className={inputClass} placeholder="Град, Държава" 
                                        value={newOrder.loadingAddress}
                                        onChange={(e) => setNewOrder({...newOrder, loadingAddress: e.target.value})}
                                        onBlur={calculateDistance}
                                        required
                                    />
                                    <input type="date" value={newOrder.date || ''} className="mt-2 w-full text-sm text-slate-500 bg-transparent border-none p-0 focus:ring-0" onChange={(e) => setNewOrder({...newOrder, date: e.target.value})} />
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Разтоварен Адрес</label>
                                <div className="relative">
                                    <div className="absolute left-[-26px] top-2.5 w-4 h-4 rounded-full border-2 border-blue-500 bg-white"></div>
                                    <input type="text" className={inputClass} placeholder="Град, Държава"
                                        value={newOrder.unloadingAddress}
                                        onChange={(e) => setNewOrder({...newOrder, unloadingAddress: e.target.value})}
                                        onBlur={calculateDistance}
                                        required
                                    />
                                    <input type="date" value={newOrder.deliveryDate || ''} className="mt-2 w-full text-sm text-slate-500 bg-transparent border-none p-0 focus:ring-0" onChange={(e) => setNewOrder({...newOrder, deliveryDate: e.target.value})} required />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                         <div className="flex-1">
                            <label className={labelClass}>КМ</label>
                            <input type="number" className={inputClass} value={newOrder.distanceKm || ''} onChange={(e) => setNewOrder({...newOrder, distanceKm: Number(e.target.value)})} />
                         </div>
                         <button type="button" onClick={calculateDistance} disabled={isCalculating} className="mt-6 bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium">
                            {isCalculating ? '...' : 'Авто КМ'}
                         </button>
                    </div>
                  </div>

                  {/* Finances */}
                  <div className="grid grid-cols-2 gap-6">
                      <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                          <label className="text-blue-800 text-xs font-bold uppercase mb-2 block">Продажна Цена</label>
                          <div className="flex items-baseline gap-1">
                              <span className="text-lg text-blue-600 font-bold">€</span>
                              <input type="number" value={newOrder.sellPrice || ''} className="bg-transparent border-b border-blue-300 text-2xl font-bold text-blue-900 w-full focus:outline-none focus:border-blue-600" placeholder="0.00" onChange={(e) => setNewOrder({...newOrder, sellPrice: Number(e.target.value)})} required />
                          </div>
                      </div>
                      <div className="p-4 rounded-xl bg-rose-50 border border-rose-100">
                          <label className="text-rose-800 text-xs font-bold uppercase mb-2 block">Покупна Цена</label>
                          <div className="flex items-baseline gap-1">
                              <span className="text-lg text-rose-600 font-bold">€</span>
                              <input type="number" value={newOrder.buyPrice || ''} className="bg-transparent border-b border-rose-300 text-2xl font-bold text-rose-900 w-full focus:outline-none focus:border-rose-600" placeholder="0.00" onChange={(e) => setNewOrder({...newOrder, buyPrice: Number(e.target.value)})} required />
                          </div>
                      </div>
                  </div>

                  <div className="pt-6 flex justify-end gap-4">
                     <button type="button" onClick={() => setShowAddForm(false)} className="px-6 py-3 text-slate-500 font-medium hover:text-slate-800 transition-colors">Отказ</button>
                     <button type="submit" className="px-8 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 shadow-xl shadow-slate-900/10 font-bold flex items-center gap-2">
                        <Save size={18} /> {newOrder.id ? 'Запази Промените' : 'Създай Заявка'}
                     </button>
                  </div>
                </form>
              </div>

              {/* Map Preview Side */}
              <div className="hidden md:flex w-2/5 flex-col relative bg-slate-100">
                 {newOrder.loadingAddress && newOrder.unloadingAddress && process.env.API_KEY ? (
                    <iframe
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      loading="lazy"
                      src={`https://www.google.com/maps/embed/v1/directions?key=${process.env.API_KEY}&origin=${encodeURIComponent(newOrder.loadingAddress)}&destination=${encodeURIComponent(newOrder.unloadingAddress)}&mode=driving`}
                    />
                 ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                        <MapIcon size={64} className="mb-4 text-slate-300"/>
                        <p className="text-lg font-medium text-slate-500">Визуализация на Маршрут</p>
                        <p className="text-sm">Въведете адреси, за да видите картата</p>
                    </div>
                 )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAGE HEADER */}
      <div className="flex justify-between items-end mb-8 pb-6 border-b border-slate-200">
         <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Оперативен Център</h2>
            <p className="text-slate-500 mt-2 font-medium">Списък и управление на активни товари</p>
         </div>
         <button onClick={() => { setNewOrder({ cargoType: CargoType.GENERAL, incoterms: 'DAP' }); setShowAddForm(true); }} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-600/20 flex items-center gap-2 transition-transform hover:-translate-y-1">
            <Plus size={20} /> Нова Заявка
         </button>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6 sticky top-0 z-10 bg-slate-50 py-2">
         <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            {['All', 'New', 'Planned', 'In Transit', 'Completed'].map(status => (
               <button 
                 key={status}
                 onClick={() => setFilter(status)}
                 className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filter === status ? 'bg-slate-900 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}
               >
                 {translateStatus(status)}
               </button>
            ))}
         </div>
         <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
            <input 
              type="text" 
              placeholder="Търсене..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm font-medium"
            />
         </div>
      </div>

      {/* ORDERS LIST (Custom Cards Layout) */}
      <div className="space-y-4 pb-20">
         {filteredOrders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
               <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <Box size={32} />
               </div>
               <h3 className="text-xl font-bold text-slate-700">Няма намерени заявки</h3>
               <p className="text-slate-500">Започнете като добавите нова заявка.</p>
            </div>
         ) : (
            filteredOrders.map(order => (
               <div 
                 key={order.id} 
                 className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${expandedOrderId === order.id ? 'shadow-xl border-blue-200 ring-1 ring-blue-500/10' : 'shadow-sm border-slate-200 hover:shadow-md hover:border-blue-300'}`}
               >
                  {/* Card Header Row */}
                  <div 
                    onClick={() => toggleExpand(order.id)}
                    className="p-5 flex flex-col lg:flex-row items-start lg:items-center gap-6 cursor-pointer"
                  >
                     {/* Status & ID */}
                     <div className="flex items-center gap-4 min-w-[200px]">
                        <div className={`p-2 rounded-xl ${expandedOrderId === order.id ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-400'}`}>
                           <Truck size={24} />
                        </div>
                        <div>
                           <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">{order.orderNumber}</div>
                           
                           {/* Quick Status Dropdown */}
                           <div onClick={(e) => e.stopPropagation()}>
                               <select 
                                value={order.status}
                                onChange={(e) => handleStatusChange(order, e.target.value, e)}
                                className={`inline-block px-2 py-1 rounded-md text-xs font-bold border cursor-pointer focus:outline-none appearance-none ${getStatusStyle(order.status)}`}
                               >
                                   <option value={OrderStatus.NEW}>Нова</option>
                                   <option value={OrderStatus.PLANNED}>Планирана</option>
                                   <option value={OrderStatus.IN_TRANSIT}>На път</option>
                                   <option value={OrderStatus.COMPLETED}>Завършена</option>
                                   <option value={OrderStatus.CANCELLED}>Анулирана</option>
                               </select>
                           </div>
                        </div>
                     </div>

                     {/* Route */}
                     <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-50"></div>
                           <div>
                              <div className="text-sm font-bold text-slate-800">{order.loadingAddress}</div>
                              <div className="text-xs text-slate-500 font-medium flex items-center gap-1"><Calendar size={10}/> {order.date}</div>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 rounded-full bg-blue-500 ring-4 ring-blue-50"></div>
                           <div>
                              <div className="text-sm font-bold text-slate-800">{order.unloadingAddress}</div>
                              <div className="text-xs text-slate-500 font-medium flex items-center gap-1"><Calendar size={10}/> {order.deliveryDate}</div>
                           </div>
                        </div>
                     </div>

                     {/* Client/Carrier Mini Info */}
                     <div className="hidden xl:flex flex-col gap-1 min-w-[180px]">
                        <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><User size={12}/> {getClientName(order.clientId)}</div>
                        <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5"><Truck size={12}/> {getCarrierName(order.carrierId)}</div>
                     </div>

                     {/* Financial Summary */}
                     <div className="text-right min-w-[120px]">
                        <div className="text-sm text-slate-400 font-medium uppercase text-[10px]">Печалба</div>
                        <div className={`text-lg font-extrabold ${order.profit > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>
                           €{order.profit.toLocaleString()}
                        </div>
                     </div>

                     {/* Actions: Edit & Expand */}
                     <div className="flex items-center gap-2">
                         <button 
                            onClick={(e) => openEditModal(order, e)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Редактирай"
                         >
                             <Edit size={18} />
                         </button>
                         <div className={`p-2 rounded-full transition-transform duration-300 ${expandedOrderId === order.id ? 'rotate-180 bg-slate-100 text-slate-600' : 'text-slate-300'}`}>
                            <ChevronDown size={20} />
                         </div>
                     </div>
                  </div>

                  {/* EXPANDED DETAILS */}
                  {expandedOrderId === order.id && (
                     <div className="border-t border-slate-100 bg-slate-50/50 p-6 animate-fade-in flex flex-col xl:flex-row gap-6">
                        
                        {/* Map Visualization (Dominant) */}
                        <div className="flex-1 h-80 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm relative group">
                           {process.env.API_KEY ? (
                              <iframe
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                loading="lazy"
                                src={`https://www.google.com/maps/embed/v1/directions?key=${process.env.API_KEY}&origin=${encodeURIComponent(order.loadingAddress)}&destination=${encodeURIComponent(order.unloadingAddress)}&mode=driving`}
                                className="w-full h-full grayscale group-hover:grayscale-0 transition-all duration-700"
                              />
                           ) : (
                              <div className="flex items-center justify-center h-full text-slate-400 bg-slate-100">No Map Key</div>
                           )}
                           <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-100 shadow-sm text-xs font-bold text-slate-700 flex items-center gap-2">
                              <MapIcon size={14} className="text-blue-500"/>
                              Маршрут: {order.distanceKm} км
                           </div>
                        </div>

                        {/* Order Metrics & Key Data */}
                        <div className="w-full xl:w-96 flex flex-col gap-4">
                           {/* Key Metric: Price Per KM */}
                           <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                              <div>
                                 <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Средна Цена / КМ</div>
                                 <div className="text-2xl font-black text-slate-800 flex items-baseline gap-1">
                                    €{order.distanceKm > 0 ? (order.sellPrice / order.distanceKm).toFixed(2) : "0.00"}
                                    <span className="text-sm font-medium text-slate-400">/км</span>
                                 </div>
                              </div>
                              <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                 <Calculator size={24} />
                              </div>
                           </div>

                           {/* Financial Breakdown */}
                           <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                              <div className="flex justify-between items-center text-sm">
                                 <span className="text-slate-500 font-medium">Приход (Клиент)</span>
                                 <span className="font-bold text-slate-800">€{order.sellPrice.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between items-center text-sm">
                                 <span className="text-slate-500 font-medium">Разход (Превозвач)</span>
                                 <span className="font-bold text-rose-600">- €{order.buyPrice.toLocaleString()}</span>
                              </div>
                              <div className="h-px bg-slate-100 my-2"></div>
                              <div className="flex justify-between items-center">
                                 <span className="text-sm font-bold text-slate-700">Нетна Печалба</span>
                                 <span className="font-black text-emerald-600 text-lg">€{order.profit.toLocaleString()}</span>
                              </div>
                           </div>

                           {/* Status Badges */}
                           <div className="grid grid-cols-2 gap-3">
                              <div className={`p-3 rounded-xl border text-center ${order.documentsReceived ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-white border-slate-200 text-slate-400'}`}>
                                 <FileCheck size={20} className="mx-auto mb-1" />
                                 <span className="text-[10px] font-bold uppercase">Документи</span>
                              </div>
                              <div className={`p-3 rounded-xl border text-center ${order.invoiceSent ? 'bg-blue-50 border-blue-100 text-blue-700' : 'bg-white border-slate-200 text-slate-400'}`}>
                                 <Banknote size={20} className="mx-auto mb-1" />
                                 <span className="text-[10px] font-bold uppercase">Фактура</span>
                              </div>
                           </div>
                        </div>
                     </div>
                  )}
               </div>
            ))
         )}
      </div>
    </div>
  );
};

export default Orders;
