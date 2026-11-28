/**
 * Tabs Component
 */

import { ReactNode } from 'react';
import { cn } from '../../lib/utils';

export interface TabItem {
  value: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  badge?: string | number;
}

interface TabsProps {
  value: string;
  onChange: (value: string) => void;
  tabs: TabItem[];
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
  'aria-label'?: string;
}

export function Tabs({ value, onChange, tabs, variant = 'default', className, 'aria-label': ariaLabel }: TabsProps) {
  const variants = {
    default: 'bg-navy-800/50 rounded-xl p-1',
    pills: '',
    underline: 'border-b border-navy-700',
  };

  const tabVariants = {
    default: (active: boolean) => cn(
      'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
      active
        ? 'bg-emerald-500/20 text-emerald-400 shadow-lg shadow-emerald-500/10'
        : 'text-navy-400 hover:text-white hover:bg-navy-700/50'
    ),
    pills: (active: boolean) => cn(
      'px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
      active
        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
        : 'text-navy-400 hover:text-white hover:bg-navy-800/50'
    ),
    underline: (active: boolean) => cn(
      'px-4 py-3 text-sm font-medium transition-all duration-200 border-b-2 -mb-px',
      active
        ? 'border-emerald-500 text-emerald-400'
        : 'border-transparent text-navy-400 hover:text-white hover:border-navy-600'
    ),
  };

  return (
    <div className={cn(variants[variant], className)} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab, index) => (
        <button
          key={index}
          role="tab"
          aria-selected={value === tab.value}
          aria-controls={`panel-${tab.value}`}
          id={`tab-${tab.value}`}
          onClick={() => !tab.disabled && onChange(tab.value)}
          disabled={tab.disabled}
          className={cn(
            tabVariants[variant](value === tab.value),
            'flex items-center gap-2 whitespace-nowrap',
            tab.disabled && 'opacity-50 cursor-not-allowed',
          )}
          tabIndex={value === tab.value ? 0 : -1}
        >
          {tab.icon && <span className="w-4 h-4">{tab.icon}</span>}
          {tab.label}
          {tab.badge && (
            <span className="px-1.5 py-0.5 text-xs rounded-full bg-navy-800 text-navy-300">
              {tab.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

interface TabPanelProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ value, children, className }: TabPanelProps) {
  // This component is meant to be used with a parent that controls the active tab
  // We'll use a context or just render based on the passed value
  return (
    <div
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      className={cn(className)}
      hidden={false}
    >
      {children}
    </div>
  );
}

// Simple tab panel that shows/hides based on value
interface SimpleTabPanelProps {
  activeValue: string;
  value: string;
  children: ReactNode;
  className?: string;
}

export function SimpleTabPanel({ activeValue, value, children, className }: SimpleTabPanelProps) {
  if (activeValue !== value) return null;

  return (
    <div
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      className={cn('animate-fade-in', className)}
    >
      {children}
    </div>
  );
}