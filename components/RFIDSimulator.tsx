
import React, { useState } from 'react';
import { Scan, PlayCircle, StopCircle, UserPlus } from 'lucide-react';

interface RFIDSimulatorProps {
  onScan: (data: { type: 'rfid' | 'button', value: string }) => void;
}

export const RFIDSimulator: React.FC<RFIDSimulatorProps> = ({ onScan }) => {
  const [customRfid, setCustomRfid] = useState('');

  const handleCustomScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (customRfid.trim()) {
      onScan({ type: 'rfid', value: customRfid.trim() });
      setCustomRfid('');
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white p-5 rounded-2xl shadow-2xl border border-gray-200 w-80 z-50 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold border-b pb-3">
        <Scan size={20} className="text-blue-600" />
        <span className="uppercase tracking-widest text-xs">Symulator Hardware</span>
      </div>
      
      {/* Sekcja Przycisków */}
      <div className="mb-6">
        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Przyciski Terminala</div>
        <div className="flex gap-3">
          <button 
            onClick={() => onScan({ type: 'button', value: 'BTN_GREEN' })}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl flex flex-col items-center gap-1 shadow-md transition-all active:scale-95"
          >
            <PlayCircle size={20} />
            <span className="text-[10px] font-black uppercase">START</span>
          </button>
          <button 
            onClick={() => onScan({ type: 'button', value: 'BTN_RED' })}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl flex flex-col items-center gap-1 shadow-md transition-all active:scale-95"
          >
            <StopCircle size={20} />
            <span className="text-[10px] font-black uppercase">STOP</span>
          </button>
        </div>
      </div>

      {/* Wpisywanie Własnego RFID */}
      <div className="mb-6">
        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Symuluj dowolne UID</div>
        <form onSubmit={handleCustomScan} className="flex gap-2">
          <input 
            type="text" 
            value={customRfid}
            onChange={(e) => setCustomRfid(e.target.value)}
            placeholder="Wpisz UID karty..."
            className="flex-1 px-3 py-2 bg-slate-100 border rounded-lg text-sm font-mono outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button type="submit" className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
            <UserPlus size={18} />
          </button>
        </form>
      </div>

      <div className="space-y-2">
        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Szybkie Wybieranie (MOCK)</div>
        <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
            <button
                onClick={() => onScan({ type: 'rfid', value: 'RFID-001' })}
                className="w-full text-left px-3 py-2 text-xs bg-slate-50 hover:bg-blue-50 rounded-lg flex justify-between items-center transition-colors group"
            >
                <span className="font-bold text-gray-700">Jan Kowalski</span>
                <span className="text-[9px] font-mono text-gray-400 group-hover:text-blue-500">RFID-001</span>
            </button>
            <button
                onClick={() => onScan({ type: 'rfid', value: 'RFID-002' })}
                className="w-full text-left px-3 py-2 text-xs bg-slate-50 hover:bg-blue-50 rounded-lg flex justify-between items-center transition-colors group"
            >
                <span className="font-bold text-gray-700">Anna Nowak</span>
                <span className="text-[9px] font-mono text-gray-400 group-hover:text-blue-500">RFID-002</span>
            </button>
        </div>
      </div>

      <p className="text-[9px] text-gray-400 mt-4 leading-relaxed italic text-center">
        Wpisz UID, które masz w MariaDB, aby przetestować prawdziwe dane.
      </p>
    </div>
  );
};
