import React, { useState, useEffect, useRef } from 'react';
import { Carrier, CarrierStatus } from '../types';
import { Truck, Shield, ShieldAlert, Phone, Mail, Star, Map, FileCheck, Plus, X, Save, User, Settings, AlertTriangle, Ban, CheckCircle, Bell, XCircle, CheckCircle2, Calendar, Edit, StickyNote, FileText } from 'lucide-react';

interface CarriersProps {
  carriers: Carrier[];
  onAddCarrier: (carrier: Carrier) => void;
  onUpdateCarrier: (carrier: Carrier) => void;
}

interface Notification {
  id: number;
  message: string;
  type: 'success' | 'warning' | 'error';
}

const Carriers: React.FC<CarriersProps> = ({ carriers, onAddCarrier, onUpdateCarrier }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCarrier, setEditingCarrier] = useState<Carrier | null>(null);
  
  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Track if we've already checked insurance to prevent spam on re-renders
  const hasCheckedInsurance = useRef(false);

  // State for Add Form
  const [newCarrier, setNewCarrier] = useState<Partial<Carrier>>({
    name: '',
    vatNumber: '',
    email: '',
    phone: '',
    fleetSize: 1,
    paymentTerms: 45
  });

  // State for Edit Status Form
  const [statusUpdate, setStatusUpdate] = useState<{ status: CarrierStatus; notes: string }>({
    status: CarrierStatus.ACTIVE,
    notes: ''
  });

  // Notification Helper
  const addNotification = (message: string, type: 'success' | 'warning' | 'error') => {
    const id = Date.now() + Math.random();
    setNotifications(prev => [...prev, { id, message, type }]);
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const removeNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Check for Insurance Expiry on Mount (only once)
  useEffect(() => {
    if (hasCheckedInsurance.current || carriers.length === 0) return;

    const checkInsurance = () => {
      const today = new Date();
      // Reset time part for accurate date comparison
      today.setHours(0, 0, 0, 0);
      
      const warningDate = new Date();
      warningDate.setDate(today.getDate() + 30); // 30 days ahead

      let expiredCount = 0;
      let expiringCount = 0;

      carriers.forEach(c => {
        // Skip blocked carriers from checks if desired, but good to know
        const expiry = new Date(c.insuranceExpiry);
        if (expiry < today) {
          expiredCount++;
        } else if (expiry <= warningDate) {
          expiringCount++;
        }
      });

      if (expiredCount > 0) {
        addNotification(`Внимание: ${expiredCount} превозвач(а) с изтекла застраховка!`, 'error');
      }
      if (expiringCount > 0) {
        addNotification(`Предупреждение: ${expiringCount} превозвач(а) с изтичаща застраховка (<30 дни).`, 'warning');
      }
      
      hasCheckedInsurance.current = true;
    };

    // Small timeout to allow UI to render first
    const timer = setTimeout(checkInsurance, 1000);
    return () => clearTimeout(timer);
  }, [carriers]); 

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCarrier.name) {
      onAddCarrier({
        id: `cr${Date.now()}`,
        name: newCarrier.name || '',
        vatNumber: newCarrier.vatNumber || '',
        licenseNumber: newCarrier.licenseNumber || 'PENDING',
        insuranceExpiry: newCarrier.insuranceExpiry || new Date().toISOString().split('T')[0],
        dispatcherName: newCarrier.dispatcherName || 'Dispatch',
        email: newCarrier.email || '',
        phone: newCarrier.phone || '',
        truckTypes: ['Standard'],
        fleetSize: Number(newCarrier.fleetSize) || 1,
        rating: 3,
        paymentTerms: Number(newCarrier.paymentTerms) || 45,
        status: CarrierStatus.ACTIVE
      });
      addNotification(`Превозвач ${newCarrier.name} добавен успешно.`, 'success');
      setShowAddForm(false);
      setNewCarrier({});
    }
  };

  const openStatusModal = (carrier: Carrier) => {
    setEditingCarrier(carrier);
    setStatusUpdate({
      status: carrier.status,
      notes: carrier.notes || ''
    });
  };

  const handleUpdateStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCarrier) {
      onUpdateCarrier({
        ...editingCarrier,
        status: statusUpdate.status,
        notes: statusUpdate.notes
      });
      
      // Determine notification type based on status
      if (statusUpdate.status === CarrierStatus.BLOCKED || statusUpdate.status === CarrierStatus.EXPIRED) {
         addNotification(`Статусът на ${editingCarrier.name} променен на ${translateStatus(statusUpdate.status)}.`, 'warning');
      } else {
         addNotification(`Данните за ${editingCarrier.name} обновени успешно.`, 'success');
      }
      
      setEditingCarrier(null);
    }
  };

  const getStatusColor = (status: CarrierStatus) => {
    switch (status) {
      case CarrierStatus.ACTIVE: return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case CarrierStatus.PENDING: return 'bg-amber-50 text-amber-700 border-amber-200';
      case CarrierStatus.BLOCKED: return 'bg-red-50 text-red-700 border-red-200';
      case CarrierStatus.EXPIRED: return 'bg-rose-50 text-rose-700 border-rose-200';
      default: return 'bg-slate-50 text-slate-700';
    }
  };

  const translateStatus = (status: CarrierStatus) => {
    switch (status) {
      case CarrierStatus.ACTIVE: return 'Активен';
      case CarrierStatus.PENDING: return 'Чака Одобрение';
      case CarrierStatus.BLOCKED: return 'Блокиран';
      case CarrierStatus.EXPIRED: return 'Изтекла Застраховка';
      default: return status;
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            size={14} 
            className={`${star <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
          />
        ))}
      </div>
    );
  };

  const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all focus:bg-white";
  const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="p-6 md:p-10 animate-fade-in max-w-[1600px] mx-auto relative">
      
      {/* Notifications Container */}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 w-80 pointer-events-none">
        {notifications.map(notification => (
          <div 
            key={notification.id}
            className={`pointer-events-auto flex items-start p-4 rounded-xl shadow-lg border animate-fade-in-up backdrop-blur-sm ${
              notification.type === 'success' ? 'bg-emerald-50/95 border-emerald-200 text-emerald-800' :
              notification.type === 'warning' ? 'bg-amber-50/95 border-amber-200 text-amber-800' :
              'bg-red-50/95 border-red-200 text-red-800'
            }`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {notification.type === 'success' && <CheckCircle2 size={18} />}
              {notification.type === 'warning' && <AlertTriangle size={18} />}
              {notification.type === 'error' && <XCircle size={18} />}
            </div>
            <div className="ml-3 flex-1 text-sm font-medium">
              {notification.message}
            </div>
            <button 
              onClick={() => removeNotification(notification.id)}
              className="ml-2 flex-shrink-0 text-current opacity-60 hover:opacity-100"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* MANAGE CARRIER / STATUS MODAL */}
      {editingCarrier && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up border border-slate-100">
             <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <div>
                  <h3 className="font-bold text-lg text-slate-800">Управление на Превозвач</h3>
                  <p className="text-xs text-slate-500">{editingCarrier.name}</p>
               </div>
               <button onClick={() => setEditingCarrier(null)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleUpdateStatus} className="p-6 space-y-6">
              
              <div>
                <label className={labelClass}>Статус на Превозвача</label>
                <div className="grid grid-cols-1 gap-3">
                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${statusUpdate.status === CarrierStatus.ACTIVE ? 'bg-emerald-50 border-emerald-500 shadow-sm' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <input 
                      type="radio" 
                      name="status" 
                      className="hidden" 
                      checked={statusUpdate.status === CarrierStatus.ACTIVE} 
                      onChange={() => setStatusUpdate({...statusUpdate, status: CarrierStatus.ACTIVE})} 
                    />
                    <div className={`p-2 rounded-full ${statusUpdate.status === CarrierStatus.ACTIVE ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                      <CheckCircle size={16} />
                    </div>
                    <div>
                      <span className={`block text-sm font-bold ${statusUpdate.status === CarrierStatus.ACTIVE ? 'text-emerald-700' : 'text-slate-600'}`}>Активен</span>
                      <span className="text-xs text-slate-400">Одобрен за работа</span>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${statusUpdate.status === CarrierStatus.PENDING ? 'bg-amber-50 border-amber-500 shadow-sm' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <input 
                      type="radio" 
                      name="status" 
                      className="hidden" 
                      checked={statusUpdate.status === CarrierStatus.PENDING} 
                      onChange={() => setStatusUpdate({...statusUpdate, status: CarrierStatus.PENDING})} 
                    />
                    <div className={`p-2 rounded-full ${statusUpdate.status === CarrierStatus.PENDING ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                      <AlertTriangle size={16} />
                    </div>
                    <div>
                      <span className={`block text-sm font-bold ${statusUpdate.status === CarrierStatus.PENDING ? 'text-amber-700' : 'text-slate-600'}`}>Чака Одобрение</span>
                      <span className="text-xs text-slate-400">Нов или под проверка</span>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${statusUpdate.status === CarrierStatus.BLOCKED ? 'bg-red-50 border-red-500 shadow-sm' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <input 
                      type="radio" 
                      name="status" 
                      className="hidden" 
                      checked={statusUpdate.status === CarrierStatus.BLOCKED} 
                      onChange={() => setStatusUpdate({...statusUpdate, status: CarrierStatus.BLOCKED})} 
                    />
                    <div className={`p-2 rounded-full ${statusUpdate.status === CarrierStatus.BLOCKED ? 'bg-red-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                      <Ban size={16} />
                    </div>
                    <div>
                      <span className={`block text-sm font-bold ${statusUpdate.status === CarrierStatus.BLOCKED ? 'text-red-700' : 'text-slate-600'}`}>Блокиран</span>
                      <span className="text-xs text-slate-400">Спрян от работа</span>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className={labelClass}>Бележки & История</label>
                <div className="relative">
                  <textarea 
                    className={`${inputClass} min-h-[100px]`} 
                    rows={4} 
                    value={statusUpdate.notes}
                    onChange={(e) => setStatusUpdate({...statusUpdate, notes: e.target.value})}
                    placeholder="Въведете специални инструкции, история на курсове или други важни детайли..."
                  />
                  <StickyNote className="absolute right-3 top-3 text-slate-300" size={16} />
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5 ml-1">
                  * Тази информация ще бъде видима в картата на превозвача.
                </p>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                 <button type="button" onClick={() => setEditingCarrier(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium">Отказ</button>
                 <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 flex items-center gap-2 font-medium shadow-lg shadow-blue-500/20">
                    <Save size={16} /> Запази Промените
                 </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ADD CARRIER MODAL */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up border border-slate-100">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h3 className="font-bold text-lg text-slate-800">Нов Превозвач</h3>
               <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveNew} className="p-6 space-y-4">
               <div>
                  <label className={labelClass}>Име на фирма</label>
                  <input type="text" required className={inputClass} value={newCarrier.name} onChange={e => setNewCarrier({...newCarrier, name: e.target.value})} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className={labelClass}>Лиценз №</label>
                    <input type="text" className={inputClass} value={newCarrier.licenseNumber} onChange={e => setNewCarrier({...newCarrier, licenseNumber: e.target.value})} />
                 </div>
                 <div>
                    <label className={labelClass}>ДДС Номер</label>
                    <input type="text" required className={inputClass} value={newCarrier.vatNumber} onChange={e => setNewCarrier({...newCarrier, vatNumber: e.target.value})} />
                 </div>
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className={labelClass}>Диспечер</label>
                    <input type="text" className={inputClass} value={newCarrier.dispatcherName} onChange={e => setNewCarrier({...newCarrier, dispatcherName: e.target.value})} />
                 </div>
                 <div>
                    <label className={labelClass}>Застраховка до</label>
                    <input type="date" required className={inputClass} value={newCarrier.insuranceExpiry} onChange={e => setNewCarrier({...newCarrier, insuranceExpiry: e.target.value})} />
                 </div>
               </div>
                <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className={labelClass}>Email</label>
                    <input type="email" className={inputClass} value={newCarrier.email} onChange={e => setNewCarrier({...newCarrier, email: e.target.value})} />
                 </div>
                 <div>
                    <label className={labelClass}>Телефон</label>
                    <input type="text" className={inputClass} value={newCarrier.phone} onChange={e => setNewCarrier({...newCarrier, phone: e.target.value})} />
                 </div>
               </div>
               
               <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 mt-4">
                  <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium">Отказ</button>
                  <button type="submit" className="px-5 py-2 bg-slate-900 text-white rounded-lg text-sm hover:bg-slate-800 flex items-center gap-2 font-medium shadow-lg shadow-slate-900/10">
                     <Save size={16} /> Запази
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-8 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Управление на Превозвачи</h2>
          <p className="text-slate-500 mt-1">Следене на лицензи, застраховки и рейтинг</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-blue-600/20 transition-all flex items-center gap-2"
        >
          <Plus size={18} />
          Добави Превозвач
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {carriers.map(carrier => {
          const isInsuranceExpired = new Date(carrier.insuranceExpiry) < new Date();
          const warningDate = new Date();
          warningDate.setDate(new Date().getDate() + 30);
          const isInsuranceExpiringSoon = !isInsuranceExpired && new Date(carrier.insuranceExpiry) <= warningDate;
          
          return (
            <div key={carrier.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
              {/* Card Header */}
              <div className="p-6 border-b border-slate-50 bg-slate-50/30 flex justify-between items-start">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-105 transition-transform">
                    <Truck size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-800 tracking-tight">{carrier.name}</h3>
                    <div className="text-xs text-slate-400 font-mono mt-0.5">{carrier.vatNumber}</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                   {/* EDIT BUTTON */}
                   <button 
                    onClick={() => openStatusModal(carrier)}
                    className="text-slate-400 hover:text-blue-600 p-1 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Редактирай статус и бележки"
                   >
                     <Settings size={18} />
                   </button>
                   {renderStars(carrier.rating)}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 space-y-5">
                
                {/* Status Badges */}
                <div className="flex gap-2 flex-wrap items-center">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${getStatusColor(carrier.status)}`}>
                    {translateStatus(carrier.status)}
                  </span>
                  
                  {isInsuranceExpired || carrier.status === CarrierStatus.EXPIRED ? (
                     <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100">
                        <ShieldAlert size={12} /> Изтекла: {carrier.insuranceExpiry}
                     </span>
                  ) : isInsuranceExpiringSoon ? (
                     <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-600 border border-amber-100">
                        <Calendar size={12} /> Изтича скоро: {carrier.insuranceExpiry}
                     </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100">
                        <Shield size={12} /> Валидна: {carrier.insuranceExpiry}
                     </span>
                  )}
                </div>
                
                {/* Notes Section */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <FileText size={10} /> Бележки
                    </span>
                    {!carrier.notes && (
                      <button 
                        onClick={() => openStatusModal(carrier)}
                        className="text-[10px] text-blue-600 font-medium hover:underline flex items-center gap-0.5"
                      >
                        <Plus size={10} /> Добави
                      </button>
                    )}
                  </div>
                  
                  {carrier.notes ? (
                    <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-3 relative group/note transition-all hover:bg-amber-50 hover:shadow-sm">
                      <p className="text-xs text-slate-700 italic leading-relaxed break-words pr-4">"{carrier.notes}"</p>
                      <button
                        onClick={() => openStatusModal(carrier)}
                        className="absolute top-2 right-2 text-slate-400 hover:text-blue-600 opacity-0 group-hover/note:opacity-100 transition-opacity p-1 bg-white/60 rounded"
                        title="Редактирай бележка"
                      >
                        <Edit size={12} />
                      </button>
                    </div>
                  ) : (
                    <div 
                      onClick={() => openStatusModal(carrier)}
                      className="text-xs text-slate-400 italic bg-slate-50 border border-slate-100 border-dashed rounded-lg p-2 text-center cursor-pointer hover:bg-slate-100 hover:text-slate-500 transition-colors"
                    >
                      Няма въведени бележки
                    </div>
                  )}
                </div>

                {/* Contact Info */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-sm text-slate-600 group/item">
                    <div className="w-5 text-slate-400 group-hover/item:text-blue-500 transition-colors"><Map size={16} /></div>
                    <span className="text-slate-800 font-medium truncate">{carrier.licenseNumber}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600 group/item">
                    <div className="w-5 text-slate-400 group-hover/item:text-blue-500 transition-colors"><User size={16} /></div>
                    <span className="truncate">{carrier.dispatcherName}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600 group/item">
                    <div className="w-5 text-slate-400 group-hover/item:text-blue-500 transition-colors"><Phone size={16} /></div>
                    <a href={`tel:${carrier.phone}`} className="hover:text-blue-600 cursor-pointer transition-colors hover:underline">{carrier.phone}</a>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-600 group/item">
                    <div className="w-5 text-slate-400 group-hover/item:text-blue-500 transition-colors"><Mail size={16} /></div>
                    <a href={`mailto:${carrier.email}`} className="truncate hover:text-blue-600 cursor-pointer transition-colors hover:underline">{carrier.email}</a>
                  </div>
                </div>

                {/* Fleet Tags */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Флотилия</p>
                    <span className="text-[10px] text-slate-400 font-medium">{carrier.fleetSize} камиона</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {carrier.truckTypes.map((type, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-slate-50 text-slate-600 text-[11px] rounded-md border border-slate-200 font-medium">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                 <span className="text-xs text-slate-500 font-medium">Плащане: <span className="text-slate-700">{carrier.paymentTerms} дни</span></span>
                 <button className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 transition-colors">
                   Документи <FileCheck size={14} />
                 </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Carriers;