/**
 * Header Component
 */

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, Globe, LogOut, Settings, Bell, Crown, UserCheck } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';
import { RoleBadge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { Dropdown } from '../ui/Dropdown';
import { useAuthStore } from '../../store';
import { useSettingsStore } from '../../store';
import { t } from '../../lib/translations';

// Icon constants (defined outside component to avoid hoisting issues)
const CrownIcon = <Crown className="w-5 h-5" />;
const UserCheckIcon = <UserCheck className="w-5 h-5" />;
const SettingsIcon = <Settings className="w-5 h-5" />;
const CrownIconSm = <Crown className="w-4 h-4" />;
const UserCheckIconSm = <UserCheck className="w-4 h-4" />;
const SettingsIconSm = <Settings className="w-4 h-4" />;

export function Header() {
  const location = useLocation();
  const { role: userRole, supervisorName, logout } = useAuthStore();
  const { settings, setLanguage, setTheme } = useSettingsStore();
  const role = userRole as 'chief' | 'member' | null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', label: t('nav.dashboard', settings.language), icon: CrownIcon },
    { path: '/transactions', label: t('nav.transactions', settings.language), icon: UserCheckIcon },
    { path: '/settings', label: t('nav.settings', settings.language), icon: SettingsIcon },
  ];

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
  };

  const userMenuItems = [
    {
      label: t('nav.dashboard', settings.language),
      onClick: () => { /* handled by nav */ },
      icon: CrownIconSm,
    },
    {
      label: t('nav.transactions', settings.language),
      onClick: () => { /* handled by nav */ },
      icon: UserCheckIconSm,
    },
    {
      label: t('nav.settings', settings.language),
      onClick: () => { /* handled by nav */ },
      icon: SettingsIconSm,
    },
    { label: '', onClick: () => {}, disabled: true },
    {
      label: t('nav.logout', settings.language),
      onClick: handleLogout,
      icon: <LogOut className="w-4 h-4" />,
      danger: true,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-navy-950/80 backdrop-blur-xl border-b border-navy-800">
      <div className="mx-auto max-w-full px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Left: Logo & Navigation */}
          <div className="flex items-center gap-8">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-navy-300 hover:text-white hover:bg-navy-800 transition-colors"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Logo */}
            <Link to="/dashboard" className="flex items-center gap-2" aria-label={t('app.name', settings.language)}>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-white hidden sm:block">
                {t('app.name', settings.language)}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1" role="navigation" aria-label="Main navigation">
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                    location.pathname === item.path
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'text-navy-300 hover:text-white hover:bg-navy-800/50'
                  )}
                  aria-current={location.pathname === item.path ? 'page' : undefined}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: Actions & User */}
          <div className="flex items-center gap-3">
            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLanguage(settings.language === 'ar' ? 'en' : 'ar')}
              aria-label={settings.language === 'ar' ? 'Switch to English' : 'التحول إلى العربية'}
            >
              <Globe className="w-5 h-5" />
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(settings.theme === 'dark' ? 'light' : 'dark')}
              aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'التحول إلى الوضع الداكن'}
            >
              {settings.theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell className="w-5 h-5" />
            </Button>

            {/* User Menu */}
            <Dropdown
              trigger={
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-navy-800/50 transition-colors"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                >
                  <Avatar
                    name={supervisorName || ''}
                    size="sm"
                    role={(role === 'chief' ? 'chief' : 'member') as 'chief' | 'member'}
                    status="online"
                  />
                  <span className="hidden sm:block font-medium text-white">{supervisorName || ''}</span>
                  <RoleBadge role={(role === 'chief' ? 'chief' : 'member') as 'chief' | 'member'} size="sm" locale={settings.language} />
                </button>
              }
              items={userMenuItems}
            />
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-navy-800 animate-slide-down">
            <nav className="flex flex-col gap-1" role="navigation" aria-label="Mobile navigation">
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-medium transition-all',
                    location.pathname === item.path
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'text-navy-300 hover:text-white hover:bg-navy-800/50'
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-navy-800">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-base font-medium text-red-400 hover:bg-red-500/10 transition-colors w-full"
                >
                  <LogOut className="w-5 h-5" />
                  {t('nav.logout', settings.language)}
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}