
export enum UserRole {
  MARKETING = 'MARKETING',
  SUPER_ADMIN = 'SUPER_ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export interface Activity {
  id: string;
  type: string;
  time: string;
  status: string;
  location: string;
  statusType: 'success' | 'warning' | 'info';
}

export interface AppSettings {
  googleSheetLink: string;
  isConnected: boolean;
}
