export type UserRole = 'admin' | 'teacher';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName: 'home' | 'lockOpen' | 'chart' | 'school' | 'sliders' | 'file' | 'checkSq' | 'send' | 'bell' | 'activity' | 'history';
  badge?: number;
  match: string[];
}

export interface UserProfile {
  name: string;
  role: UserRole;
  schoolName: string;
  appName: string;
}
