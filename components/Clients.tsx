import React, { useState } from 'react';
import { Client } from '../types';
import { Mail, Phone, Building2, MoreHorizontal, Plus, X, Save, CreditCard } from 'lucide-react';

interface ClientsProps {
  clients: Client[];
  onAddClient: (client: Client) => void;
}

const Clients: React.FC<ClientsProps> = ({ clients, onAddClient }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newClient, setNewClient] = useState<Partial<Client>>({
    name: '',
    vatNumber: '',
    contactPerson: '',
    email: '',
    paymentTerms: 30
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (newClient.name && newClient.vatNumber) {
      onAddClient({
        id: `c${Date.now()}`,
        name: newClient.name,
        vatNumber: newClient.vatNumber,
        contactPerson: newClient.contactPerson || '',
        email: newClient.email || '',
        paymentTerms: Number(newClient.paymentTerms) || 30,
        status: 'Active'
      });
      setShowAddForm(false);
      setNewClient({ name: '', vatNumber: '', contactPerson: '', email: '', paymentTerms: 30 });
    }
  };

  const translateStatus = (status: string) => {
      switch(status) {
          case 'Active': return 'Активен';
          case 'Prospect': return 'Потенциален';
          case 'Blocked': return 'Блокиран';
          default: return status;
      }
  };

  const inputClass = "w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all focus:bg-white";
  const labelClass = "block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="p-6 md:p-10 animate-fade-in max-w-[1600px] mx-auto">
      {/* Modal/Form Overlay */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up border border-slate-100">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <h3 className="font-bold text-lg text-slate-800">Нов Клиент</h3>
               <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
               <div>
                  <label className={labelClass}>Име на фирма</label>
                  <input type="text" required className={inputClass} value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className={labelClass}>ДДС Номер (VAT)</label>
                    <input type="text" required className={inputClass} value={newClient.vatNumber} onChange={e => setNewClient({...newClient, vatNumber: e.target.value})} />
                 </div>
                 <div>
                    <label className={labelClass}>Падеж (дни)</label>
                    <input type="number" required className={inputClass} value={newClient.paymentTerms} onChange={e => setNewClient({...newClient, paymentTerms: Number(e.target.value)})} />
                 </div>
               </div>
               <div>
                  <label className={labelClass}>Лице за контакт</label>
                  <input type="text" className={inputClass} value={newClient.contactPerson} onChange={e => setNewClient({...newClient, contactPerson: e.target.value})} />
               </div>
               <div>
                  <label className={labelClass}>Email</label>
                  <input type="email" className={inputClass} value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} />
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
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Управление на Клиенти</h2>
          <p className="text-slate-500 mt-1">Списък с настоящи и потенциални клиенти</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <Plus size={18} />
          Добави Клиент
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {clients.map(client => (
          <div key={client.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-blue-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
            <div className="flex justify-between items-start mb-5">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                <Building2 size={24} />
              </div>
              <button className="text-slate-300 hover:text-slate-600 transition-colors">
                <MoreHorizontal size={20} />
              </button>
            </div>
            
            <h3 className="text-xl font-bold text-slate-800 mb-1 tracking-tight">{client.name}</h3>
            <p className="text-sm text-slate-500 mb-6 font-medium">{client.contactPerson}</p>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3 text-sm text-slate-600 group/item">
                <div className="p-1.5 bg-slate-50 rounded text-slate-400 group-hover/item:text-blue-500 transition-colors">
                   <Mail size={14} />
                </div>
                <span className="truncate">{client.email || 'Няма имейл'}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                 <div className="p-1.5 bg-slate-50 rounded text-slate-400 font-mono text-[10px] font-bold">
                   VAT
                 </div>
                <span className="font-mono">{client.vatNumber}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-50">
               <span className={`text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wide ${
                 client.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
               }`}>
                 {translateStatus(client.status)}
               </span>
               <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                 <CreditCard size={12}/> {client.paymentTerms} дни
               </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Clients;