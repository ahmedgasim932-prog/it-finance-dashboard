/**
 * Main Layout Component
 */

import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { ToastContainer } from '../ui/Toast';
import { useAuthStore } from '../../store';
import { useSettingsStore } from '../../store';
import { t } from '../../lib/translations';

export function Layout() {
  const { isAuthenticated, checkSession } = useAuthStore();
  const { settings } = useSettingsStore();

  // Check session on mount
  // Note: In a real app, you'd use useEffect here
  checkSession();

  if (!isAuthenticated) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-navy-950" dir={settings.language === 'ar' ? 'rtl' : 'ltr'}>
      <Header />
      <main className="mx-auto max-w-full px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
      <ToastContainer />
      <footer className="border-t border-navy-800 py-6 px-4">
        <div className="mx-auto max-w-full text-center text-navy-500 text-sm">
          {t('footer.made_by', settings.language)} | {t('footer.version', settings.language)}
        </div>
      </footer>
    </div>
  );
}

export function AuthLayout() {
  const { settings } = useSettingsStore();

  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center p-4" dir={settings.language === 'ar' ? 'rtl' : 'ltr'}>
      <Outlet />
    </div>
  );
}