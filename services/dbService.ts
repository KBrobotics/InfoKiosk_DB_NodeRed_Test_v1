
import { Employee, Notification, WorkStatus } from '../types';

// Pobieranie bazy URL z ustawień zapisanych w przeglądarce. 
// Domyślnie próbujemy użyć adresu serwera, na którym jest przeglądarka.
const getApiBaseUrl = () => {
  const saved = localStorage.getItem('api_base_url');
  if (saved) return saved;
  const host = window.location.hostname;
  return `http://${host}:1880/api`;
};

const COLORS = ['#2563eb', '#dc2626', '#d97706', '#059669', '#7c3aed', '#db2777'];

export const dbService = {
  getAllEmployees: async (): Promise<Employee[]> => {
    const baseUrl = getApiBaseUrl();
    const res = await fetch(`${baseUrl}/employees`);
    if (!res.ok) throw new Error("Błąd pobierania danych");
    const data = await res.json();
    
    return data.map((item: any) => ({
      id: item.uid.toString(),
      rfidTag: item.uid.toString(),
      firstName: item.name1 || "Pracownik",
      lastName: item.name2 || item.uid,
      position: item.parent === -1 ? "Główny" : "Podrzędny",
      department: `Index: ${item.idx}`,
      color: COLORS[Math.abs(item.uid.length) % COLORS.length] || COLORS[0],
      workStatus: item.flag === 1 ? 'active' : 'inactive',
      parent: item.parent,
      flag: item.flag,
      idx: item.idx
    }));
  },

  getEmployeeByRFID: async (rfidTag: string): Promise<Employee | null> => {
    const baseUrl = getApiBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/employees/rfid/${rfidTag}`);
      if (res.status === 404) return null;
      const item = await res.json();
      
      return {
        id: item.uid.toString(),
        rfidTag: item.uid.toString(),
        firstName: item.name1 || "Pracownik",
        lastName: item.name2 || item.uid,
        position: item.parent === -1 ? "Główny" : "Podrzędny",
        department: `Index: ${item.idx}`,
        color: COLORS[0],
        workStatus: item.flag === 1 ? 'active' : 'inactive',
        parent: item.parent,
        flag: item.flag,
        idx: item.idx
      };
    } catch {
      return null;
    }
  },

  getNotificationsForEmployee: async (employeeId: string): Promise<Notification[]> => {
    const baseUrl = getApiBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/notifications/${employeeId}`);
      if (!res.ok) return [];
      return await res.json();
    } catch { return []; }
  },

  addNotification: async (notification: Notification): Promise<void> => {
    const baseUrl = getApiBaseUrl();
    await fetch(`${baseUrl}/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(notification)
    });
  },

  deleteNotification: async (notificationId: string): Promise<void> => {
    const baseUrl = getApiBaseUrl();
    await fetch(`${baseUrl}/notifications/${notificationId}`, { method: 'DELETE' });
  },

  registerWorkLog: async (employeeId: string, status: WorkStatus): Promise<void> => {
    const baseUrl = getApiBaseUrl();
    await fetch(`${baseUrl}/worklogs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employeeId, status, timestamp: new Date().toISOString() })
    });
  }
};
