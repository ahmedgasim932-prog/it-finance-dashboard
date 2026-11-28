/**
 * Transactions Page
 */

import { useState, useMemo, useCallback } from 'react';
import { Plus, Search, ChevronDown, Download, Edit, Trash2, CheckCircle, XCircle, Eye } from 'lucide-react';
import { cn } from '../lib/utils';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal, ConfirmModal } from '../components/ui/Modal';
import { Dropdown, DropdownItem } from '../components/ui/Dropdown';
import { Table, DataTableToolbar } from '../components/ui/Table';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { useTransactionStore } from '../store';
import { useAuthStore } from '../store';
import { useSettingsStore } from '../store';
import { useSupervisorStore } from '../store';
import { getApprovedTransactions, getPendingTransactions, getCategoryLabel, getCategoryColor, formatCurrency, formatDate, getInitials, exportToCSV, downloadFile } from '../lib/utils';
import { t } from '../lib/translations';
import { getPermissions } from '../lib/permissions';
import { ROLES } from '../constants/auth';
import { TransactionCategory } from '../types';

type FilterStatus = 'all' | 'approved' | 'pending';
type FilterCategory = 'all' | TransactionCategory;

export function Transactions() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction, approveTransaction, rejectTransaction } = useTransactionStore();
  const { role, supervisorId, supervisorName } = useAuthStore();
  const { settings } = useSettingsStore();
  const { supervisors } = useSupervisorStore();

  const permissions = getPermissions(role, supervisorId || '');
  const visibleTransactions = useMemo(() => permissions.getVisibleTransactions(transactions), [transactions, permissions]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<typeof transactions[0] | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string } | null>(null);

  const filteredTransactions = useMemo(() => {
    return visibleTransactions
      .filter(tx => {
        const matchesSearch = tx.description.toLowerCase().includes(search.toLowerCase()) ||
          tx.addedByName.toLowerCase().includes(search.toLowerCase()) ||
          tx.amount.toString().includes(search);
        const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;
        const matchesCategory = categoryFilter === 'all' || tx.category === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [visibleTransactions, search, statusFilter, categoryFilter]);

  const handleAddTransaction = useCallback((data: any) => {
    addTransaction({
      ...data,
      addedBy: supervisorId || '',
      addedByName: supervisorName || '',
      status: permissions.getDefaultStatus(),
    });
    setShowForm(false);
  }, [addTransaction, supervisorId, supervisorName, permissions]);

  const handleUpdateTransaction = useCallback((data: any) => {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, data);
      setEditingTransaction(null);
      setShowForm(false);
    }
  }, [editingTransaction, updateTransaction]);

  const handleApprove = useCallback((id: string) => {
    const tx = transactions.find(t => t.id === id);
    if (tx && supervisorId) {
      approveTransaction(id, supervisorId, supervisorName || '');
    }
  }, [transactions, approveTransaction, supervisorId, supervisorName]);

  const handleReject = useCallback((id: string) => {
    rejectTransaction(id);
  }, [rejectTransaction]);

  const handleDelete = useCallback((id: string) => {
    setDeleteConfirm({ id });
  }, []);

  const confirmDelete = useCallback(() => {
    if (deleteConfirm) {
      deleteTransaction(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  }, [deleteConfirm, deleteTransaction]);

  const handleExport = useCallback(() => {
    const csv = exportToCSV(transactions, supervisors, settings.language);
    downloadFile(csv, `transactions-${new Date().toISOString().split('T')[0]}.csv`);
  }, [transactions, supervisors, settings.language]);

  // Handler creators for dropdown items
  const createEditHandler = useCallback((tx: typeof transactions[0]) => () => {
    setEditingTransaction(tx);
    setShowForm(true);
  }, []);

  const createApproveHandler = useCallback((id: string) => () => handleApprove(id), [handleApprove]);
  const createRejectHandler = useCallback((id: string) => () => handleReject(id), [handleReject]);
  const createDeleteHandler = useCallback((id: string) => () => handleDelete(id), [handleDelete]);

  const categoryOptions = [
    { value: 'all', label: t('transactions.filter_all', settings.language) },
    { value: 'events', label: t('transactions.category_events', settings.language) },
    { value: 'equipment', label: t('transactions.category_equipment', settings.language) },
    { value: 'software', label: t('transactions.category_software', settings.language) },
    { value: 'marketing', label: t('transactions.category_marketing', settings.language) },
    { value: 'misc', label: t('transactions.category_misc', settings.language) },
  ];

  const statusOptions = [
    { value: 'all', label: t('transactions.filter_all', settings.language) },
    { value: 'approved', label: t('transactions.status_approved', settings.language) },
    { value: 'pending', label: t('transactions.status_pending', settings.language) },
  ];

  const supervisorOptions = supervisors.map(s => ({
    value: s.id,
    label: `${s.name} (${s.role === ROLES.CHIEF ? t('common.approve', settings.language) : t('common.info', settings.language)})`,
  }));

  const stats = {
    total: visibleTransactions.length,
    approved: getApprovedTransactions(visibleTransactions).length,
    pending: getPendingTransactions(visibleTransactions).length,
    totalAmount: visibleTransactions.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0),
  };

  // Build dropdown items for a transaction
  const buildTransactionDropdownItems = (tx: typeof transactions[0]) => {
    const canEdit = permissions.canEdit(tx);
    const canDelete = permissions.canDelete;
    const canApprove = permissions.canApprove;
    const canView = true;

    if (!canEdit && !canDelete && !canApprove) {
      return [];
    }

    const items: DropdownItem[] = [];

    if (canView) {
      items.push({ label: t('common.info', settings.language), onClick: () => {}, icon: EyeIcon });
    }
    if (canEdit) {
      items.push({ label: t('common.edit', settings.language), onClick: createEditHandler(tx), icon: EditIcon });
    }
    if (canApprove && tx.status === 'pending') {
      items.push({ label: t('common.approve', settings.language), onClick: createApproveHandler(tx.id), icon: CheckCircleIcon });
      items.push({ label: t('common.reject', settings.language), onClick: createRejectHandler(tx.id), icon: XCircleIcon, danger: true });
    }
    if (canDelete) {
      items.push({ label: t('common.delete', settings.language), onClick: createDeleteHandler(tx.id), icon: Trash2Icon, danger: true });
    }

    return items;
  };

  // Icon constants (to avoid JSX in object literals)
  const EyeIcon = <Eye className="w-4 h-4" />;
  const EditIcon = <Edit className="w-4 h-4" />;
  const CheckCircleIcon = <CheckCircle className="w-4 h-4 text-emerald-400" />;
  const XCircleIcon = <XCircle className="w-4 h-4 text-red-400" />;
  const Trash2Icon = <Trash2 className="w-4 h-4 text-red-400" />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('transactions.title', settings.language)}</h1>
          <p className="text-navy-400 mt-1">
            {stats.total} {settings.language === 'ar' ? 'معاملة' : 'transactions'} •
            {stats.approved} {t('transactions.status_approved', settings.language).toLowerCase()} •
            {stats.pending} {t('transactions.status_pending', settings.language).toLowerCase()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {permissions.canExport && (
            <Button variant="outline" onClick={handleExport} size="sm">
              <Download className="w-4 h-4" />
              {t('common.export', settings.language)}
            </Button>
          )}
          {permissions.canAdd && (
            <Button onClick={() => { setEditingTransaction(null); setShowForm(true); }}>
              <Plus className="w-4 h-4" />
              {t('transactions.add_new', settings.language)}
            </Button>
          )}
        </div>
      </div>

      {/* Pending Banner for Members */}
      {permissions.isMember && stats.pending > 0 && (
        <Card variant="glass" padding="md" className="border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="font-bold text-white">{t('transactions.pending_banner', settings.language)}</h3>
                <p className="text-sm text-navy-400">
                  {stats.pending} {t('transactions.pending_count', settings.language)} تنتظر اعتماد رئيس المكتب
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setStatusFilter('pending')}>
              {t('dashboard.view_all', settings.language)}
            </Button>
          </div>
        </Card>
      )}

      {/* Toolbar */}
      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder={t('transactions.search_placeholder', settings.language)}
        filterOptions={[
          { key: 'status', label: t('transactions.filter_status', settings.language), options: statusOptions },
          { key: 'category', label: t('transactions.filter_category', settings.language), options: categoryOptions },
        ]}
        filterValues={{ status: statusFilter, category: categoryFilter }}
        onFilterChange={(key, value) => {
          if (key === 'status') setStatusFilter(value as FilterStatus);
          if (key === 'category') setCategoryFilter(value as FilterCategory);
        }}
      />

      {/* Transactions Table */}
      <Card variant="glass" padding="none">
        <CardContent className="p-0">
          {filteredTransactions.length === 0 ? (
            <div className="p-12 text-center">
              <Search className="w-12 h-12 mx-auto text-navy-600 mb-4" />
              <h3 className="text-lg font-medium text-white mb-1">{t('empty.no_transactions', settings.language)}</h3>
              <p className="text-navy-400">{search || statusFilter !== 'all' || categoryFilter !== 'all'
                ? (settings.language === 'ar' ? 'جرب تغيير معايير البحث' : 'Try adjusting your filters')
                : (settings.language === 'ar' ? 'لا توجد معاملات بعد' : 'No transactions yet')}</p>
              {permissions.canAdd && !search && statusFilter === 'all' && categoryFilter === 'all' && (
                <Button className="mt-4" onClick={() => setShowForm(true)}>
                  <Plus className="w-4 h-4" />
                  {t('transactions.add_new', settings.language)}
                </Button>
              )}
            </div>
          ) : (
            <Table
              columns={[
                { key: 'date', header: t('transactions.date', settings.language), render: (row) => formatDate(row.date, settings.language === 'ar' ? 'ar-SA' : 'en-US'), width: '130px' },
                { key: 'type', header: t('transactions.type', settings.language), render: (row) => (
                  <Badge variant={row.type === 'income' ? 'success' : 'danger'} size="sm" dot>
                    {t(row.type === 'income' ? 'transactions.type_income' : 'transactions.type_expense', settings.language)}
                  </Badge>
                ), width: '100px' },
                { key: 'category', header: t('transactions.category', settings.language), render: (row) => (
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getCategoryColor(row.category) }} />
                    {getCategoryLabel(row.category, settings.language)}
                  </span>
                ), width: '130px' },
                { key: 'amount', header: t('transactions.amount', settings.language), render: (row) => (
                  <span className={cn('font-medium font-mono', row.type === 'income' ? 'text-emerald-400' : 'text-red-400')}>
                    {row.type === 'income' ? '+' : '-'}{formatCurrency(row.amount, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
                  </span>
                ), className: 'font-mono', width: '140px' },
                { key: 'description', header: t('transactions.description', settings.language), render: (row) => (
                  <span className="text-navy-300 max-w-xs truncate block">{row.description}</span>
                ) },
                { key: 'addedByName', header: t('transactions.supervisor', settings.language), render: (row) => (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-navy-700 flex items-center justify-center text-xs font-medium text-white">
                      {getInitials(row.addedByName)}
                    </div>
                    <span>{row.addedByName}</span>
                  </div>
                ), width: '160px' },
                { key: 'status', header: t('transactions.status', settings.language), render: (row) => (
                  <StatusBadge status={row.status} size="sm" locale={settings.language} />
                ), width: '140px' },
                { key: 'actions', header: '', render: (row) => (
                  <Dropdown
                    trigger={
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    }
                    items={buildTransactionDropdownItems(row)}
                  />
                ), width: '60px' },
              ]}
              data={filteredTransactions}
              keyExtractor={row => row.id}
              emptyMessage={t('empty.no_transactions', settings.language)}
            />
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEditingTransaction(null); }} title={editingTransaction ? `${t('common.edit', settings.language)} ${t('transactions.title', settings.language)}` : t('transactions.add_new', settings.language)} size="lg">
        <TransactionForm
          initialData={editingTransaction}
          supervisors={supervisorOptions}
          categories={categoryOptions.slice(1)}
          onSubmit={editingTransaction ? handleUpdateTransaction : handleAddTransaction}
          onCancel={() => { setShowForm(false); setEditingTransaction(null); }}
          isEditing={!!editingTransaction}
          role={role}
          currentUserId={supervisorId || ''}
        />
      </Modal>

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDelete}
        title={t('transactions.confirm_delete', settings.language)}
        message={t('transactions.delete_message', settings.language)}
        confirmText={t('common.delete', settings.language)}
        cancelText={t('common.cancel', settings.language)}
        variant="danger"
      />
    </div>
  );
}