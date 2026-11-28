/**
 * Table Component
 */

import { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
  sortable?: boolean;
  width?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  rowClassName?: (row: T, index: number) => string;
  striped?: boolean;
  hoverable?: boolean;
  className?: string;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  sortBy,
  sortOrder,
  onSort,
  emptyMessage = 'لا توجد بيانات',
  emptyIcon,
  rowClassName,
  striped = true,
  hoverable = true,
  className,
}: TableProps<T>) {
  return (
    <div className={cn('overflow-x-auto rounded-xl border border-navy-700', className)}>
      <table className="w-full text-right" role="grid">
        <thead className="bg-navy-900/50 border-b border-navy-700">
          <tr>
            {columns.map((column, colIndex) => (
              <th
                key={colIndex}
                scope="col"
                className={cn(
                  'px-4 py-3 text-sm font-semibold text-navy-300 whitespace-nowrap',
                  column.headerClassName,
                  column.sortable && 'cursor-pointer select-none hover:text-emerald-400',
                  column.width && `w-[${column.width}]`
                )}
                style={{ width: column.width }}
                onClick={() => column.sortable && onSort?.(column.key)}
                aria-sort={sortBy === column.key ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <div className="flex items-center justify-end gap-1">
                  {column.header}
                  {column.sortable && (
                    <span className="flex flex-col -space-y-1">
                      {sortBy === column.key && sortOrder === 'asc' ? (
                        <ChevronUp className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <ChevronUp className="w-3 h-3 text-navy-500" />
                      )}
                      {sortBy === column.key && sortOrder === 'desc' ? (
                        <ChevronDown className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <ChevronDown className="w-3 h-3 text-navy-500" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-navy-800">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center">
                <div className="flex flex-col items-center gap-3 text-navy-400">
                  {emptyIcon && <div className="w-12 h-12 opacity-50">{emptyIcon}</div>}
                  <p className="text-lg">{emptyMessage}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={keyExtractor(row)}
                className={cn(
                  'transition-colors',
                  striped && rowIndex % 2 === 0 && 'bg-navy-900/30',
                  hoverable && 'hover:bg-navy-800/50',
                  rowClassName?.(row, rowIndex)
                )}
              >
                {columns.map((column, colIndex) => (
                  <td
                    key={colIndex}
                    className={cn(
                      'px-4 py-3 text-sm text-navy-200',
                      column.className,
                      column.width && `w-[${column.width}]`
                    )}
                    style={{ width: column.width }}
                  >
                    {column.render ? column.render(row, rowIndex) : String((row as Record<string, unknown>)[column.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

interface DataTableToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filterOptions?: Array<{ key: string; label: string; options: Array<{ value: string; label: string }> }>;
  filterValues?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
  className?: string;
}

export function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'ابحث...',
  filterOptions = [],
  filterValues = {},
  onFilterChange,
  className,
}: DataTableToolbarProps) {
  return (
    <div className={cn('flex flex-col sm:flex-row gap-4 mb-6', className)}>
      <div className="relative flex-1 max-w-sm">
        <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-navy-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="search"
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navy-900/50 border border-navy-700 text-white placeholder-navy-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
          aria-label={searchPlaceholder}
        />
      </div>
      {filterOptions.map((filter, index) => (
        <select
          key={index}
          value={filterValues[filter.key] || ''}
          onChange={e => onFilterChange?.(filter.key, e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-navy-900/50 border border-navy-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 min-w-[150px]"
          aria-label={filter.label}
        >
          <option value="">{filter.label}</option>
          {filter.options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ))}
    </div>
  );
}