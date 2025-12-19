
import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';
import { nodeRedSocket } from '../services/nodeRedSocket';
import { Employee, Notification, NotificationType } from '../types';
import { 
  ArrowLeft, 
  Search, 
  Settings, 
  RefreshCw, 
  Database, 
  Bell, 
  Server, 
  Timer, 
  CheckCircle2, 
  Save, 
  Trash2,
  Network
} from 'lucide-react';
import { NotificationCard } from './NotificationCard';

interface AdminViewProps {
  onBack: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({ onBack }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Notifications
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeNotifications, setEmployeeNotifications] = useState<Notification[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteMsg, setNoteMsg] = useState('');
  const [sendingNote, setSendingNote] = useState(false);

  // Connection Settings
  const [apiUrl, setApiUrl] = useState(localStorage.getItem('api_base_url') || "http://localhost:1880/api");
  const [wsUrl, setWsUrl] = useState(nodeRedSocket.getUrl());
  const [logoutTime, setLogoutTime] = useState(parseInt(localStorage.getItem('kiosk_logout_time') || '15', 10));
  const [savedSettings, setSavedSettings] = useState(false);

  useEffect(() => {
    handleSync();
  }, []);

  useEffect(() => {
    if (selectedEmpId) {
      const emp = employees.find(e => e.id === selectedEmpId);
      if (emp) {
        setEditingEmployee(emp);
        dbService.getNotificationsForEmployee(selectedEmpId).then(setEmployeeNotifications);
      }
    } else {
      setEditingEmployee(null);
    }
  }, [selectedEmpId, employees]);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const data = await dbService.getAllEmployees();
      setEmployees(data);
    } catch (err) {
      console.error(err);
      alert("Błąd połączenia z Node-RED. Sprawdź adres IP w ustawieniach.");
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('api_base_url', apiUrl);
    nodeRedSocket.setUrl(wsUrl);
    localStorage.setItem('kiosk_logout_time', logoutTime.toString());
    setSavedSettings(true);
    setTimeout(() => setSavedSettings(false), 2000);
  };

  const handleAddNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmpId || !noteTitle || !noteMsg) return;
    setSendingNote(true);
    const newNote: Notification = {
      id: `not-${Date.now()}`,
      employeeId: selectedEmpId,
      type: NotificationType.INFO,
      title: noteTitle,
      description: noteMsg,
      createdAt: new Date().toISOString(),
      isRead: false
    };
    await dbService.addNotification(newNote);
    const notes = await dbService.getNotificationsForEmployee(selectedEmpId);
    setEmployeeNotifications(notes);
    setNoteTitle('');
    setNoteMsg('');
    setSendingNote(false);
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm("Usunąć powiadomienie?")) return;
    await dbService.deleteNotification(id);
    if (selectedEmpId) {
      const notes = await dbService.getNotificationsForEmployee(selectedEmpId);
      setEmployeeNotifications(notes);
    }
  };

  const filteredEmployees = employees.filter(e => 
    `${e.firstName} ${e.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.rfidTag.includes(searchTerm)
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      <div className="bg-white shadow-sm border-b px-6 py-4 flex justify-between items-center z-20">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full transition text-gray-600">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">System InfoPoint &bull; Panel Sterowania</h1>
        </div>
        <button 
          onClick={handleSync}
          disabled={syncing}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-black shadow-lg transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCw size={18} className={syncing ? "animate-spin" : ""} />
          SYNCHRONIZUJ DANE
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar z listą pracowników pobranych przez Node-RED */}
        <div className="w-1/3 max-w-sm bg-white border-r flex flex-col shadow-xl z-10">
          <div className="p-4 border-b bg-slate-50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Szukaj pracownika..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <button 
                onClick={() => setSelectedEmpId(null)}
                className={`w-full text-left p-5 border-b flex items-center gap-4 ${selectedEmpId === null ? 'bg-slate-100 border-l-4 border-l-slate-800' : 'hover:bg-slate-50'}`}
            >
                <div className="bg-slate-800 p-2.5 rounded-xl text-white">
                    <Settings size={22} />
                </div>
                <div>
                    <div className="font-black text-gray-800 text-sm uppercase">Ustawienia Systemu</div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Gateway Config</div>
                </div>
            </button>
            <div className="bg-gray-100 px-5 py-2.5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Baza Pracowników (MariaDB)</div>
            {filteredEmployees.map(emp => (
              <button
                key={emp.id}
                onClick={() => setSelectedEmpId(emp.id)}
                className={`w-full text-left p-4 border-b flex items-center gap-4 transition-all ${selectedEmpId === emp.id ? 'bg-blue-50 border-l-4 border-l-blue-600 pl-5' : 'hover:bg-gray-50'}`}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-xs shadow-md shrink-0" style={{ backgroundColor: emp.color }}>
                  {emp.firstName[0]}{emp.lastName[0]}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="font-bold text-gray-800 truncate">{emp.firstName} {emp.lastName}</div>
                  <div className="text-[10px] text-gray-400 font-mono font-bold uppercase">UID: {emp.rfidTag}</div>
                </div>
              </button>
            ))}
            {filteredEmployees.length === 0 && (
                <div className="p-8 text-center text-gray-400 text-sm italic">Brak wyników wyszukiwania</div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 lg:p-12 bg-gray-50 custom-scrollbar">
          {!selectedEmpId ? (
            <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10">
                <h2 className="text-3xl font-black text-gray-900 mb-8 flex items-center gap-3">
                  <Network size={32} className="text-blue-600" />
                  Konfiguracja Node-RED
                </h2>
                
                <form onSubmit={handleSaveSettings} className="space-y-6">
                  <div className="grid grid-cols-1 gap-6">
                    <div className="p-8 bg-blue-50 rounded-2xl border border-blue-100 space-y-4">
                        <label className="text-xs font-black text-blue-800 uppercase flex items-center gap-2">
                            <Server size={14}/> Adres Bramy API (HTTP)
                        </label>
                        <input 
                            type="text" 
                            value={apiUrl}
                            onChange={(e) => setApiUrl(e.target.value)}
                            className="w-full px-5 py-4 border rounded-xl text-sm font-mono shadow-sm focus:ring-4 focus:ring-blue-200 outline-none"
                            placeholder="http://192.168.1.XX:1880/api"
                        />
                        <p className="text-[10px] text-blue-400 font-bold uppercase">To stąd aplikacja pobiera dane z Twojej bazy MariaDB</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                            <h3 className="font-black text-slate-800 mb-4 flex items-center gap-2 text-xs uppercase tracking-widest">
                                <Database size={16} /> WebSocket (Hardware)
                            </h3>
                            <input 
                                type="text" 
                                value={wsUrl}
                                onChange={(e) => setWsUrl(e.target.value)}
                                className="w-full px-4 py-3 border rounded-xl text-sm font-mono shadow-sm focus:ring-2 focus:ring-slate-300 outline-none"
                                placeholder="ws://localhost:1880/ws/rfid"
                            />
                        </div>
                        <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                            <h3 className="font-black text-slate-800 mb-4 flex items-center gap-2 text-xs uppercase tracking-widest">
                                <Timer size={16} /> Automatyczny Wylog (s)
                            </h3>
                            <input 
                                type="number" 
                                value={logoutTime} 
                                onChange={(e) => setLogoutTime(parseInt(e.target.value))} 
                                className="w-full p-3 border rounded-xl text-center font-black focus:ring-2 focus:ring-slate-300 outline-none" 
                            />
                        </div>
                    </div>
                  </div>

                  <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-black shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-3">
                    {savedSettings ? <CheckCircle2 size={18}/> : <Save size={18} />} Zastosuj Ustawienia Bramy
                  </button>
                </form>
              </div>

              <div className="bg-indigo-600 rounded-3xl p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10"><Database size={140} /></div>
                <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">Middleware: Node-RED</h3>
                <p className="text-indigo-100 leading-relaxed font-medium mb-6">
                  System wykorzystuje architekturę Middleware. Node-RED działa jako "tłumacz" między aplikacją webową a Twoją bazą danych MariaDB.
                  Wszystkie zapytania SQL są wykonywane na serwerze, co zapewnia maksymalne bezpieczeństwo.
                </p>
                <div className="flex gap-4">
                    <div className="px-4 py-2 bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/20">SQL Protection Active</div>
                    <div className="px-4 py-2 bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/20">Real-time WebSocket</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
                    <div 
                        className="w-32 h-32 rounded-3xl flex items-center justify-center text-white text-4xl font-black shadow-2xl shrink-0" 
                        style={{ backgroundColor: editingEmployee?.color }}
                    >
                        {editingEmployee?.firstName[0]}{editingEmployee?.lastName[0]}
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h2 className="text-4xl font-black text-gray-900 mb-2">{editingEmployee?.firstName} {editingEmployee?.lastName}</h2>
                        <div className="flex flex-wrap justify-center md:justify-start gap-3">
                            <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-500 uppercase">UID: {editingEmployee?.rfidTag}</span>
                            <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-500 uppercase">IDX: {editingEmployee?.idx}</span>
                            <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${editingEmployee?.flag === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {editingEmployee?.flag === 1 ? 'Aktywny' : 'Zablokowany'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden p-8">
                    <h3 className="font-black uppercase tracking-[0.2em] text-xs flex items-center gap-2 mb-8 text-gray-500">
                        <Bell size={18} className="text-orange-400" /> Wiadomości personalne
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <form onSubmit={handleAddNotification} className="space-y-4">
                            <input 
                                type="text" 
                                placeholder="Temat powiadomienia..." 
                                value={noteTitle} 
                                onChange={(e) => setNoteTitle(e.target.value)} 
                                className="w-full px-5 py-4 bg-slate-50 border rounded-xl text-sm font-bold shadow-inner outline-none focus:ring-2 focus:ring-blue-500" 
                                required 
                            />
                            <textarea 
                                placeholder="Treść komunikatu dla pracownika..." 
                                rows={4} 
                                value={noteMsg} 
                                onChange={(e) => setNoteMsg(e.target.value)} 
                                className="w-full px-5 py-4 bg-slate-50 border rounded-xl text-sm shadow-inner outline-none focus:ring-2 focus:ring-blue-500" 
                                required 
                            />
                            <button type="submit" disabled={sendingNote} className="w-full bg-blue-600 text-white py-4 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all hover:bg-blue-700 disabled:opacity-50">
                                {sendingNote ? 'Przesyłanie...' : 'Wyślij wiadomość'}
                            </button>
                        </form>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {employeeNotifications.length === 0 ? (
                                <div className="text-center py-10 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 text-sm italic">Brak aktywnych powiadomień.</div>
                            ) : (
                                employeeNotifications.map(note => (
                                    <div key={note.id} className="relative group">
                                        <NotificationCard notification={note} />
                                        <button 
                                            onClick={() => handleDeleteNote(note.id)} 
                                            className="absolute top-4 right-4 p-2 bg-white text-red-500 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all border border-red-100 hover:bg-red-50"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
