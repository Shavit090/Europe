import React, { useState, useEffect } from 'react';
import { Order, Client, Carrier } from '../types';
import { Printer } from 'lucide-react';

interface CMRPreviewProps {
  orders: Order[];
  clients: Client[];
  carriers: Carrier[];
  initialOrderId?: string;
  embedded?: boolean;
}

const CMRPreview: React.FC<CMRPreviewProps> = ({ orders, clients, carriers, initialOrderId, embedded = false }) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string>(initialOrderId || orders[0]?.id || '');
  
  useEffect(() => {
    if (initialOrderId) {
        setSelectedOrderId(initialOrderId);
    }
  }, [initialOrderId]);

  const selectedOrder = orders.find(o => o.id === selectedOrderId);
  const client = clients.find(c => c.id === selectedOrder?.clientId);
  const carrier = carriers.find(c => c.id === selectedOrder?.carrierId);

  const handlePrint = () => {
    window.print();
  };

  if (!selectedOrder) return <div className="p-8 text-center text-slate-500">Няма избрана заявка за печат.</div>;

  return (
    <div className={`h-full flex flex-col md:flex-row gap-8 ${embedded ? 'p-0' : 'p-6 md:p-8'}`}>
      {/* Sidebar Selector - Only show if NOT embedded */}
      {!embedded && (
        <div className="w-full md:w-1/4 bg-white rounded-xl shadow-sm border border-slate-100 p-4 h-fit print:hidden">
          <h3 className="font-semibold text-slate-800 mb-4">Избери Заявка</h3>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {orders.map(order => (
              <button
                key={order.id}
                onClick={() => setSelectedOrderId(order.id)}
                className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${
                  selectedOrderId === order.id 
                    ? 'bg-blue-50 text-blue-700 border border-blue-100' 
                    : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="font-medium">{order.orderNumber}</div>
                <div className="text-xs opacity-75 truncate">{order.unloadingAddress}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* CMR Document Preview */}
      <div className="flex-1 overflow-auto">
        <div className="flex justify-between items-center mb-4 print:hidden">
           <h2 className="text-xl md:text-2xl font-bold text-slate-800">CMR Преглед</h2>
           <button 
             onClick={handlePrint}
             className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10"
           >
             <Printer size={18} /> Печат CMR
           </button>
        </div>

        {/* The actual CMR Paper UI */}
        <div className="bg-white shadow-lg p-6 md:p-8 mx-auto max-w-4xl border border-slate-200 print:shadow-none print:border-none print:w-full print:max-w-none print:p-0">
          <div className="border-4 border-slate-800 p-1 min-h-[800px] text-xs font-serif leading-tight">
            <div className="border border-slate-800 h-full p-2">
              
              {/* Header */}
              <div className="flex justify-between mb-4 border-b border-slate-800 pb-2">
                <div className="font-bold text-xl">CMR</div>
                <div className="text-right">INTERNATIONAL CONSIGNMENT NOTE</div>
              </div>

              <div className="grid grid-cols-2 gap-0 border-b border-slate-800">
                {/* Box 1: Sender */}
                <div className="border-r border-slate-800 p-2 min-h-[100px]">
                  <div className="font-bold text-slate-500 mb-1">1. Sender (name, address, country)</div>
                  <div className="text-sm font-bold">{client?.name || '---'}</div>
                  <div>{client?.contactPerson}</div>
                  <div>{client?.email}</div>
                  <div>VAT: {client?.vatNumber}</div>
                </div>

                {/* Box 2: Consignee */}
                <div className="p-2 min-h-[100px]">
                   <div className="font-bold text-slate-500 mb-1">2. Consignee (name, address, country)</div>
                   <div className="text-sm font-bold">{selectedOrder.unloadingAddress}</div>
                   {/* Simplified for demo - normally Consignee is separate entity */}
                   <div className="italic text-slate-400 mt-2">(Same as Delivery Address)</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-0 border-b border-slate-800">
                 {/* Box 3: Place of delivery */}
                 <div className="border-r border-slate-800 p-2 min-h-[60px]">
                    <div className="font-bold text-slate-500 mb-1">3. Place of delivery of goods</div>
                    <div className="text-lg">{selectedOrder.unloadingAddress.split(',')[0]}</div>
                    <div>{selectedOrder.deliveryDate}</div>
                 </div>
                  {/* Box 4: Place of taking over */}
                 <div className="p-2 min-h-[60px]">
                    <div className="font-bold text-slate-500 mb-1">4. Place and date of taking over</div>
                    <div className="text-lg">{selectedOrder.loadingAddress.split(',')[0]}</div>
                    <div>{selectedOrder.date}</div>
                 </div>
              </div>

              {/* Box 16: Carrier */}
              <div className="border-b border-slate-800 p-2 min-h-[80px]">
                 <div className="font-bold text-slate-500 mb-1">16. Carrier (name, address, country)</div>
                 <div className="text-sm font-bold">{carrier?.name || '---'}</div>
                 <div>Lic: {carrier?.licenseNumber}</div>
                 <div>Truck: {selectedOrder.truckPlate || 'TBA'}</div>
                 <div>Driver: {selectedOrder.driverName || 'TBA'}</div>
              </div>

               {/* Goods Description */}
              <div className="border-b border-slate-800 p-2 min-h-[200px]">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-400">
                      <th className="font-bold text-slate-500 pb-1">6. Marks & Nos</th>
                      <th className="font-bold text-slate-500 pb-1">7. Number of packages</th>
                      <th className="font-bold text-slate-500 pb-1">8. Method of packing</th>
                      <th className="font-bold text-slate-500 pb-1">9. Nature of the goods</th>
                      <th className="font-bold text-slate-500 pb-1 text-right">11. Gross weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="py-2">Ref: {selectedOrder.clientRef}</td>
                      <td>--</td>
                      <td>Pallets</td>
                      <td>{selectedOrder.goodsDescription}</td>
                      <td className="text-right">{selectedOrder.weightKg} kg</td>
                    </tr>
                    <tr>
                        <td colSpan={5} className="py-1">
                            <span className="font-bold">Incoterms:</span> {selectedOrder.incoterms}
                        </td>
                    </tr>
                    <tr>
                        <td colSpan={5} className="py-1">
                            <span className="font-bold">LDM:</span> {selectedOrder.loadingMeters}m
                        </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-3 gap-0 mt-4 min-h-[100px]">
                 <div className="border border-slate-800 p-2">
                    <div className="font-bold text-slate-500">22. Sender's signature</div>
                 </div>
                 <div className="border-t border-b border-r border-slate-800 p-2">
                    <div className="font-bold text-slate-500">23. Carrier's signature</div>
                    <div className="mt-8 text-center font-mono text-slate-400 text-[10px]">
                       Digitally generated by ProTMS
                       <br/>
                       {new Date().toLocaleString('bg-BG')}
                    </div>
                 </div>
                 <div className="border-t border-b border-r border-slate-800 p-2">
                    <div className="font-bold text-slate-500">24. Consignee's signature</div>
                 </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CMRPreview;