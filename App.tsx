
import React, { useState, useEffect } from 'react';
import { User, UserRole, AppSettings, Activity } from './types';
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import SlikFormView from './views/SlikFormView';
import AdminSettingsView from './views/AdminSettingsView';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'login' | 'dashboard' | 'slik-form' | 'admin-settings'>('login');
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('xcodera_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Clean up old github data if it exists
      return {
        googleSheetLink: parsed.googleSheetLink || '',
        isConnected: parsed.isConnected || false
      };
    }
    return {
      googleSheetLink: '',
      isConnected: false
    };
  });

  const [activities, setActivities] = useState<Activity[]>(() => {
    const saved = localStorage.getItem('xcodera_activities');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist settings & activities
  useEffect(() => {
    localStorage.setItem('xcodera_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('xcodera_activities', JSON.stringify(activities));
  }, [activities]);

  const addActivity = (type: string, status: string, statusType: 'success' | 'warning' | 'info', location: string = 'Otomatis') => {
    const newActivity: Activity = {
      id: Date.now().toString(),
      type,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'),
      status,
      statusType,
      location
    };
    setActivities(prev => [newActivity, ...prev].slice(0, 10)); // Keep last 10
  };

  const handleLogin = (role: UserRole) => {
    const mockUser: User = {
      id: '123',
      name: role === UserRole.SUPER_ADMIN ? 'Super Admin' : 'Budi Santoso',
      email: role === UserRole.SUPER_ADMIN ? 'admin@company.com' : 'budi@company.com',
      role: role,
      avatar: role === UserRole.SUPER_ADMIN 
        ? 'https://picsum.photos/seed/admin/200' 
        : 'https://picsum.photos/seed/budi/200'
    };
    setUser(mockUser);
    
    // Reset activities on new login to make it "Today's Activity"
    setActivities([]);
    
    addActivity('Login Sistem', 'Session Started', 'info', 'Device');
    setCurrentView(role === UserRole.SUPER_ADMIN ? 'admin-settings' : 'dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('login');
  };

  const renderView = () => {
    switch (currentView) {
      case 'login':
        return <LoginView onLogin={handleLogin} />;
      case 'dashboard':
        return (
          <DashboardView 
            user={user!} 
            activities={activities}
            onAddActivity={addActivity}
            onNavigate={setCurrentView} 
            onLogout={handleLogout} 
          />
        );
      case 'slik-form':
        return (
          <SlikFormView 
            onBack={() => setCurrentView('dashboard')} 
            settings={settings} 
            onSuccess={(name) => addActivity('Input SLIK', name, 'success', 'Cloud Sync')}
          />
        );
      case 'admin-settings':
        return <AdminSettingsView 
          settings={settings} 
          setSettings={setSettings} 
          onLogout={handleLogout} 
        />;
      default:
        return <LoginView onLogin={handleLogin} />;
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-white overflow-hidden relative shadow-2xl">
      {renderView()}
    </div>
  );
};

export default App;
