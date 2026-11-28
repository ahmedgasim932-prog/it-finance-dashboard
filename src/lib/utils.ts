/**
 * Utility Functions
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import CryptoJS from 'crypto-js';
import { Transaction, TransactionCategory, Role, BudgetGoal, Supervisor } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'SAR', locale = 'ar-SA'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(num: number, locale = 'ar-SA'): string {
  return new Intl.NumberFormat(locale).format(num);
}

export function formatDate(dateString: string, locale = 'ar-SA', options?: Intl.DateTimeFormatOptions): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  });
}

export function formatDateTime(dateString: string, locale = 'ar-SA'): string {
  const date = new Date(dateString);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(dateString: string, locale = 'ar-SA'): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return locale === 'ar' ? 'الآن' : 'Now';
  if (diffMins < 60) return locale === 'ar' ? `منذ ${diffMins} دقيقة` : `${diffMins}m ago`;
  if (diffHours < 24) return locale === 'ar' ? `منذ ${diffHours} ساعة` : `${diffHours}h ago`;
  if (diffDays < 7) return locale === 'ar' ? `منذ ${diffDays} يوم` : `${diffDays}d ago`;
  return formatDate(dateString, locale);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function hashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

export function getCategoryLabel(category: TransactionCategory, locale: 'ar' | 'en'): string {
  const labels: Record<TransactionCategory, { ar: string; en: string }> = {
    events: { ar: 'الفعاليات', en: 'Events' },
    equipment: { ar: 'المعدات', en: 'Equipment' },
    software: { ar: 'البرمجيات', en: 'Software' },
    marketing: { ar: 'التسويق', en: 'Marketing' },
    misc: { ar: 'متفرقات', en: 'Miscellaneous' },
  };
  return labels[category][locale];
}

export function getCategoryColor(category: TransactionCategory): string {
  const colors: Record<TransactionCategory, string> = {
    events: '#3b82f6', // blue
    equipment: '#8b5cf6', // violet
    software: '#06b6d4', // cyan
    marketing: '#f59e0b', // amber
    misc: '#6b7280', // gray
  };
  return colors[category];
}

export function getStatusLabel(status: 'approved' | 'pending', locale: 'ar' | 'en'): string {
  const labels = {
    approved: { ar: 'معتمد', en: 'Approved' },
    pending: { ar: 'بانتظار الاعتماد', en: 'Pending Approval' },
  };
  return labels[status][locale];
}

export function getStatusBadgeClass(status: 'approved' | 'pending'): string {
  if (status === 'approved') {
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 dark:bg-emerald-500/30';
  }
  return 'bg-amber-500/20 text-amber-400 border-amber-500/30 dark:bg-amber-500/30';
}

export function filterTransactionsByRole(
  transactions: Transaction[],
  role: Role,
  supervisorId: string
): Transaction[] {
  if (role === 'chief') return transactions;
  return transactions.filter(t => t.addedBy === supervisorId);
}

export function getApprovedTransactions(transactions: Transaction[]): Transaction[] {
  return transactions.filter(t => t.status === 'approved');
}

export function getPendingTransactions(transactions: Transaction[]): Transaction[] {
  return transactions.filter(t => t.status === 'pending');
}

export function calculateStats(transactions: Transaction[], _role: Role, supervisorId: string): {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  pendingReimbursements: number;
  pendingCount: number;
  myPendingCount: number;
  myPendingTotal: number;
} {
  const approved = getApprovedTransactions(transactions);
  const pending = getPendingTransactions(transactions);
  const myPending = pending.filter(t => t.addedBy === supervisorId);

  const totalIncome = approved.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = approved.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const pendingReimbursements = pending.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  return {
    totalBalance: totalIncome - totalExpenses,
    totalIncome,
    totalExpenses,
    pendingReimbursements,
    pendingCount: pending.length,
    myPendingCount: myPending.length,
    myPendingTotal: myPending.reduce((sum, t) => sum + t.amount, 0),
  };
}

export function getMonthlyChartData(transactions: Transaction[], months = 6): Array<{
  name: string;
  income: number;
  expenses: number;
}> {
  const approved = getApprovedTransactions(transactions);
  const result = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthKey = date.toISOString().slice(0, 7); // YYYY-MM
    const monthName = date.toLocaleDateString('ar-SA', { month: 'short' });

    const monthTransactions = approved.filter(t => t.date.startsWith(monthKey));
    const income = monthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = monthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

    result.push({ name: monthName, income, expenses });
  }

  return result;
}

export function getCategoryBreakdown(transactions: Transaction[]): Array<{
  category: TransactionCategory;
  categoryLabel: string;
  amount: number;
  percentage: number;
  color: string;
}> {
  const approved = getApprovedTransactions(transactions);
  const expenseTransactions = approved.filter(t => t.type === 'expense');
  const totalExpenses = expenseTransactions.reduce((sum, t) => sum + t.amount, 0);

  if (totalExpenses === 0) return [];

  const categoryMap = new Map<TransactionCategory, number>();
  expenseTransactions.forEach(t => {
    categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + t.amount);
  });

  return Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      categoryLabel: getCategoryLabel(category, 'ar'),
      amount,
      percentage: Math.round((amount / totalExpenses) * 100),
      color: getCategoryColor(category),
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function calculateFinancialHealthScore(
  transactions: Transaction[],
  budgetGoals: BudgetGoal[],
  _role: Role
): {
  score: number;
  level: 'excellent' | 'good' | 'fair' | 'poor';
  factors: {
    savingsRate: number;
    expenseDiversity: number;
    budgetAdherence: number;
    pendingRatio: number;
  };
  recommendations: string[];
} {
  const approved = getApprovedTransactions(transactions);
  const pending = getPendingTransactions(transactions);

  const totalIncome = approved.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = approved.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const pendingExpenses = pending.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  // Savings rate (income - expenses) / income
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  // Expense diversity - how many categories are used
  const expenseCategories = new Set(approved.filter(t => t.type === 'expense').map(t => t.category)).size;
  const expenseDiversity = Math.min((expenseCategories / 5) * 100, 100);

  // Budget adherence
  let budgetAdherence = 100;
  if (budgetGoals.length > 0) {
    const categoryExpenses = new Map<TransactionCategory, number>();
    approved.filter(t => t.type === 'expense').forEach(t => {
      categoryExpenses.set(t.category, (categoryExpenses.get(t.category) || 0) + t.amount);
    });

    let adherenceSum = 0;
    let goalCount = 0;
    budgetGoals.forEach(goal => {
      const spent = categoryExpenses.get(goal.category) || 0;
      if (goal.amount > 0) {
        adherenceSum += Math.min((spent / goal.amount) * 100, 100);
        goalCount++;
      }
    });
    budgetAdherence = goalCount > 0 ? 100 - (adherenceSum / goalCount) : 100;
    budgetAdherence = Math.max(0, Math.min(100, budgetAdherence));
  }

  // Pending ratio
  const pendingRatio = totalIncome > 0 ? (pendingExpenses / totalIncome) * 100 : 0;
  const pendingScore = Math.max(0, 100 - pendingRatio * 2);

  // Weighted score
  const score = Math.round(
    savingsRate * 0.35 +
    expenseDiversity * 0.15 +
    budgetAdherence * 0.25 +
    pendingScore * 0.25
  );

  let level: 'excellent' | 'good' | 'fair' | 'poor';
  if (score >= 80) level = 'excellent';
  else if (score >= 60) level = 'good';
  else if (score >= 40) level = 'fair';
  else level = 'poor';

  const recommendations: string[] = [];
  if (savingsRate < 20) recommendations.push('محاولة زيادة معدل الادخار إلى أكثر من 20%');
  if (expenseDiversity < 40) recommendations.push('تنويع المصروفات عبر فئات أكثر');
  if (budgetAdherence < 70) recommendations.push('مراجعة الميزانيات والتقيد بها بشكل أفضل');
  if (pendingRatio > 30) recommendations.push('متابعة المعاملات المعلقة واعتمادها أو رفضها');

  return { score, level, factors: { savingsRate, expenseDiversity, budgetAdherence, pendingRatio }, recommendations };
}

export function exportToCSV(transactions: Transaction[], supervisors: Supervisor[], locale: 'ar' | 'en'): string {
  const headers = locale === 'ar'
    ? ['المبلغ', 'النوع', 'الفئة', 'التاريخ', 'الوصف', 'أضيف بواسطة', 'الحالة', 'اعتمد بواسطة', 'تاريخ الاعتماد', 'تاريخ الإنشاء']
    : ['Amount', 'Type', 'Category', 'Date', 'Description', 'Added By', 'Status', 'Approved By', 'Approved At', 'Created At'];

  const rows = transactions.map(t => {
    const supervisor = supervisors.find(s => s.id === t.addedBy);
    const approver = t.approvedBy ? supervisors.find(s => s.id === t.approvedBy) : null;

    return [
      t.amount.toString(),
      locale === 'ar' ? (t.type === 'income' ? 'إيراد' : 'مصروف') : (t.type === 'income' ? 'Income' : 'Expense'),
      getCategoryLabel(t.category, locale),
      formatDate(t.date, locale === 'ar' ? 'ar-SA' : 'en-US'),
      t.description,
      supervisor?.name || t.addedByName,
      getStatusLabel(t.status, locale),
      approver?.name || '',
      t.approvedAt ? formatDate(t.approvedAt, locale === 'ar' ? 'ar-SA' : 'en-US') : '',
      formatDate(t.createdAt, locale === 'ar' ? 'ar-SA' : 'en-US'),
    ];
  });

  return [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
}

export function downloadFile(content: string, filename: string, mimeType = 'text/csv'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function isSessionExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date();
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}