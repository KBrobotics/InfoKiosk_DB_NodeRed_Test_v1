
import React, { useState, useEffect } from 'react';
import { KioskView } from './components/KioskView';
import { AdminView } from './components/AdminView';
import { RFIDSimulator } from './components/RFIDSimulator';
import { nodeRedSocket } from './services/nodeRedSocket';
import { dbService } from './services/dbService';
import { Settings, Wifi, WifiOff, Database } from 'lucide-react';

function App() {
  const [currentView, setCurrentView] = useState<'KIOSK' | 'ADMIN'>('KIOSK');
  const [scannedRfid, setScannedRfid] = useState<string | null>(null);
  const [lastButtonAction, setLastButtonAction] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [dbOnline, setDbOnline] = useState(false);
  const [showSimulator, setShowSimulator] = useState(true);

  useEffect(() => {
    const savedSim = localStorage.getItem('kiosk_show_simulator');
    setShowSimulator(savedSim === null ? true : savedSim === 'true');

    dbService.getAllEmployees().catch(() => setDbOnline(false));

    nodeRedSocket.connect();

    const unsubscribeScan = nodeRedSocket.subscribe((data) => {
      if (data.type === 'rfid') setScannedRfid(data.value);
      else if (data.type === 'button') setLastButtonAction(`${data.value}|${Date.now()}`);
      else if (data.type === 'db_status') setDbOnline(data.value === 'online');
    });

    const unsubscribeStatus = nodeRedSocket.onStatusChange((isConnected) => {
      setWsConnected(isConnected);
    });

    return () => {
      unsubscribeScan();
      unsubscribeStatus();
    };
  }, []);

  const handleLogout = () => {
    setScannedRfid(null);
    setLastButtonAction(null);
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-100 relative">
      
      {currentView === 'KIOSK' ? (
        <KioskView 
          currentRfid={scannedRfid} 
          lastButtonAction={lastButtonAction}
          onLogout={handleLogout} 
        />
      ) : (
        <AdminView onBack={() => setCurrentView('KIOSK')} />
      )}

      {showSimulator && (
        <RFIDSimulator onScan={(data) => {
          if (data.type === 'rfid') setScannedRfid(data.value);
          if (data.type === 'button') setLastButtonAction(`${data.value}|${Date.now()}`);
        }} />
      )}

      <div className="fixed top-4 right-4 flex items-center gap-2 z-50">
        {/* Status Bazy Danych (z Node-RED) */}
        <div className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm border transition-colors ${dbOnline ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-amber-50 text-amber-500 border-amber-100'}`}>
          <Database size={12} />
          <span>DB: {dbOnline ? 'ONLINE' : 'OFFLINE'}</span>
        </div>

        {/* Status WebSocket Node-RED */}
        <div className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm border transition-colors ${wsConnected ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-50 text-red-400 border-red-100'}`}>
          {wsConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span>GATEWAY: {wsConnected ? 'LIVE' : 'DOWN'}</span>
        </div>

        {currentView === 'KIOSK' && !scannedRfid && (
          <button 
            onClick={() => setCurrentView('ADMIN')}
            className="p-2 bg-white/90 hover:bg-white rounded-xl text-slate-400 hover:text-slate-900 transition shadow-lg border border-slate-100"
          >
            <Settings size={20} />
          </button>
        )}
      </div>
    </div>
  );
}

export default App;
