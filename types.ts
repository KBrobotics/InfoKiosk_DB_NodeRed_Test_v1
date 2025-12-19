
export enum NotificationType {
  MEDICAL = 'MEDICAL',
  TRAINING = 'TRAINING',
  INFO = 'INFO',
  URGENT = 'URGENT'
}

export interface Notification {
  id: string;
  employeeId: string;
  type: NotificationType;
  title: string;
  description: string;
  createdAt: string;
  dueDate?: string;
  isRead: boolean;
}

export type WorkStatus = 'active' | 'inactive';

export interface Employee {
  id: string;      // Mapowane z uid
  rfidTag: string; // Mapowane z uid
  firstName: string; // Mapowane z name1
  lastName: string;  // Mapowane z name2
  position: string;  // Domyślne lub z bazy jeśli dostępne
  department: string; // Domyślne lub z bazy jeśli dostępne
  color: string;
  workStatus: WorkStatus;
  lastWorkAction?: string;
  // Pola specyficzne dla Twojej bazy MariaDB
  parent?: number;
  flag?: number;
  idx?: number;
}

export interface AppState {
  view: 'KIOSK' | 'ADMIN';
  currentUser: Employee | null;
  notifications: Notification[];
}
