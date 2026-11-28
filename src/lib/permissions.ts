/**
 * Permission Helpers - Centralized role-based access control
 *
 * All permission checks go through these functions.
 * Never hardcode role checks in components.
 */

import { Role, Transaction } from '../types';
import { ROLES } from '../constants/auth';

/**
 * Check if user is Chief (رئيس المكتب)
 */
export function isChief(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user is Member (عضو)
 */
export function isMember(role: Role | null): boolean {
  return role === ROLES.MEMBER;
}

/**
 * Check if user can add transactions
 * Both Chief and Members can add transactions
 */
export function canAddTransaction(role: Role | null): boolean {
  return role === ROLES.CHIEF || role === ROLES.MEMBER;
}

/**
 * Check if user can edit a specific transaction
 * Chief: can edit any transaction
 * Member: can edit only their own PENDING transactions
 */
export function canEditTransaction(
  role: Role | null,
  transaction: Transaction,
  currentUserId: string
): boolean {
  if (!role) return false;
  if (role === ROLES.CHIEF) return true;
  if (role === ROLES.MEMBER) {
    return transaction.addedBy === currentUserId && transaction.status === 'pending';
  }
  return false;
}

/**
 * Check if user can delete a transaction
 * ONLY Chief can delete transactions
 */
export function canDeleteTransaction(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user can approve/reject transactions
 * ONLY Chief can approve/reject
 */
export function canApproveTransaction(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user can view pending approvals panel
 * ONLY Chief sees the pending approvals panel
 */
export function canViewPendingApprovals(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user can manage supervisors (add/edit/delete names)
 * ONLY Chief can manage supervisor list
 */
export function canManageSupervisors(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user can view full activity log
 * Chief: sees all actions
 * Member: sees only their own actions
 */
export function canViewFullActivityLog(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user can export CSV/Print reports
 * ONLY Chief can export and print
 */
export function canExportData(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user can manage budget goals
 * ONLY Chief can set budget goals
 */
export function canManageBudgets(role: Role | null): boolean {
  return role === ROLES.CHIEF;
}

/**
 * Check if user can access settings page
 * Both can access, but different sections available
 */
export function canAccessSettings(role: Role | null): boolean {
  return role === ROLES.CHIEF || role === ROLES.MEMBER;
}

/**
 * Get the default status for a new transaction based on role
 * Chief: auto-approved
 * Member: pending
 */
export function getDefaultTransactionStatus(role: Role | null): 'approved' | 'pending' {
  return role === ROLES.CHIEF ? 'approved' : 'pending';
}

/**
 * Filter transactions visible to user based on role
 * Chief: sees all transactions
 * Member: sees only approved transactions + their own pending
 */
export function getVisibleTransactions(
  transactions: Transaction[],
  role: Role | null,
  currentUserId: string
): Transaction[] {
  if (!role) return [];
  if (role === ROLES.CHIEF) return transactions;

  // Members see approved transactions + their own pending
  return transactions.filter(t =>
    t.status === 'approved' || t.addedBy === currentUserId
  );
}

/**
 * Get transactions that the user can take action on
 */
export function getActionableTransactions(
  transactions: Transaction[],
  role: Role | null,
  currentUserId: string
): Transaction[] {
  if (!role) return [];
  if (role === ROLES.CHIEF) {
    // Chief can act on all pending transactions
    return transactions.filter(t => t.status === 'pending');
  }
  // Members can act on their own pending transactions (edit only)
  return transactions.filter(t =>
    t.status === 'pending' && t.addedBy === currentUserId
  );
}

/**
 * Permission object for easy use in components
 */
export function getPermissions(role: Role | null, currentUserId: string) {
  return {
    isChief: isChief(role),
    isMember: isMember(role),
    canAdd: canAddTransaction(role),
    canEdit: (tx: Transaction) => canEditTransaction(role, tx, currentUserId),
    canDelete: canDeleteTransaction(role),
    canApprove: canApproveTransaction(role),
    canViewPendingApprovals: canViewPendingApprovals(role),
    canManageSupervisors: canManageSupervisors(role),
    canViewFullActivityLog: canViewFullActivityLog(role),
    canExport: canExportData(role),
    canManageBudgets: canManageBudgets(role),
    canAccessSettings: canAccessSettings(role),
    getDefaultStatus: () => getDefaultTransactionStatus(role),
    getVisibleTransactions: (txs: Transaction[]) => getVisibleTransactions(txs, role, currentUserId),
    getActionableTransactions: (txs: Transaction[]) => getActionableTransactions(txs, role, currentUserId),
  };
}

/**
 * Role badge configuration
 */
export function getRoleBadgeConfig(role: Role | null) {
  if (role === ROLES.CHIEF) {
    return {
      label: 'رئيس المكتب',
      labelEn: 'Chief',
      className: 'bg-gold-500/20 text-gold-400 border-gold-500/30 dark:bg-gold-500/30 dark:text-gold-300',
      icon: 'crown',
    };
  }
  if (role === ROLES.MEMBER) {
    return {
      label: 'عضو',
      labelEn: 'Member',
      className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 dark:bg-emerald-500/30 dark:text-emerald-300',
      icon: 'user',
    };
  }
  return {
    label: 'ضيف',
    labelEn: 'Guest',
    className: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    icon: 'user',
  };
}