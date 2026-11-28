/**
 * Core Type Definitions
 */

export type Role = 'chief' | 'member';

export type TransactionType = 'income' | 'expense';
export type TransactionStatus = 'approved' | 'pending';
export type TransactionCategory = 'events' | 'equipment' | 'software' | 'marketing' | 'misc';

export interface Supervisor {
  id: string;
  name: string;
  role: Role;
  email?: string;
  avatar?: string;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string; // ISO date string
  description: string;
  addedBy: string; // supervisor ID
  addedByName: string; // supervisor name for display
  status: TransactionStatus;
  approvedBy?: string; // chief ID who approved
  approvedAt?: string; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface BudgetGoal {
  category: TransactionCategory;
  amount: number;
  period: 'monthly' | 'quarterly' | 'yearly';
}

export interface ActivityLogEntry {
  id: string;
  action: 'created' | 'updated' | 'deleted' | 'approved' | 'rejected' | 'login' | 'logout' | 'settings_changed';
  performedBy: string; // supervisor ID
  performedByName: string;
  performedByRole: Role;
  targetType: 'transaction' | 'supervisor' | 'settings' | 'budget' | 'auth';
  targetId?: string;
  details: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface SessionData {
  role: Role;
  supervisorId: string;
  supervisorName: string;
  loginTime: string;
  lastActivity: string;
  expiresAt: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  role: Role | null;
  supervisorId: string | null;
  supervisorName: string | null;
  sessionData: SessionData | null;
}

export interface LoginAttempts {
  chief: number;
  member: number;
  lastAttempt: string;
  lockedUntil?: string;
}

export interface DashboardStats {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  pendingReimbursements: number;
  pendingCount: number;
  myPendingCount?: number; // For members
  myPendingTotal?: number; // For members
}

export interface ChartDataPoint {
  name: string;
  income: number;
  expenses: number;
  [key: string]: string | number;
}

export interface CategoryBreakdown {
  category: TransactionCategory;
  categoryLabel: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface FinancialHealthScore {
  score: number; // 0-100
  level: 'excellent' | 'good' | 'fair' | 'poor';
  factors: {
    savingsRate: number;
    expenseDiversity: number;
    budgetAdherence: number;
    pendingRatio: number;
  };
  recommendations: string[];
}

export type Language = 'ar' | 'en';
export type Theme = 'light' | 'dark';

export interface AppSettings {
  language: Language;
  theme: Theme;
  supervisors: Supervisor[];
  budgetGoals: BudgetGoal[];
}