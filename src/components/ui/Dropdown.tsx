/**
 * Dropdown Menu Component
 */

import { useState, useRef, useEffect, ReactNode } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface DropdownItem {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
}

interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'right' | 'left';
  className?: string;
}

export function Dropdown({ trigger, items, align = 'right', className }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleItemClick = (item: DropdownItem) => {
    if (!item.disabled) {
      item.onClick();
      setIsOpen(false);
    }
  };

  return (
    <div ref={dropdownRef} className={cn('relative inline-block', className)}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>

      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-2 min-w-[180px] bg-navy-900 border border-navy-700 rounded-xl shadow-glass-lg overflow-hidden animate-fade-in',
            align === 'right' ? 'right-0' : 'left-0'
          )}
          role="menu"
        >
          {items.map((item, index) => (
            <button
              key={index}
              onClick={() => handleItemClick(item)}
              disabled={item.disabled}
              className={cn(
                'w-full px-4 py-2.5 text-right flex items-center gap-3 text-sm transition-colors',
                'hover:bg-navy-800 focus:outline-none focus:bg-navy-800',
                item.danger ? 'text-red-400' : 'text-navy-200',
                item.disabled ? 'opacity-50 cursor-not-allowed' : ''
              )}
              role="menuitem"
              tabIndex={-1}
            >
              {item.icon && <span className="w-5 h-5 flex-shrink-0">{item.icon}</span>}
              <span className="flex-1">{item.label}</span>
              {item.shortcut && (
                <kbd className="px-2 py-0.5 text-xs bg-navy-800 rounded text-navy-400 font-mono">
                  {item.shortcut}
                </kbd>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
}

interface DropdownSelectProps {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  'aria-label'?: string;
}

export function DropdownSelect({
  value,
  options,
  onChange,
  placeholder,
  className,
  disabled,
  'aria-label': ariaLabel,
}: DropdownSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div ref={selectRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          'w-full px-4 py-3 rounded-xl bg-navy-900/50 border transition-all duration-200 appearance-none',
          'text-right text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          disabled
            ? 'border-navy-600'
            : 'border-navy-600 hover:border-navy-500',
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <span className={cn('flex-1', !selectedOption && !value && 'text-navy-500')}>
          {selectedOption?.label || value || placeholder}
        </span>
        <ChevronDown className={cn('w-5 h-5 text-navy-400 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-2 w-full bg-navy-900 border border-navy-700 rounded-xl shadow-glass-lg overflow-hidden animate-fade-in">
          <div role="listbox" className="max-h-60 overflow-y-auto">
            {options.map((option, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full px-4 py-3 text-right flex items-center gap-3 text-sm transition-colors',
                  'hover:bg-navy-800 focus:outline-none focus:bg-navy-800',
                  value === option.value ? 'bg-emerald-500/10 text-emerald-400' : 'text-navy-200',
                )}
                role="option"
                aria-selected={value === option.value}
                tabIndex={-1}
              >
                {option.icon && <span className="w-5 h-5 flex-shrink-0">{option.icon}</span>}
                <span className="flex-1">{option.label}</span>
                {value === option.value && (
                  <Check className="w-5 h-5 text-emerald-400" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}