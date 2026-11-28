/**
 * Settings Page
 */

import { useState, useCallback } from 'react';
import { Globe, Monitor, Users, Target, Trash2, Edit, Plus, Download, AlertTriangle, CheckCircle, History, Sun, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge, RoleBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Input';
import { Modal, ConfirmModal } from '../components/ui/Modal';
import { Dropdown } from '../components/ui/Dropdown';
import { Table } from '../components/ui/Table';
import { Avatar } from '../components/ui/Avatar';
import { Tabs, TabItem } from '../components/ui/Tabs';
import { useAuthStore } from '../store';
import { useSettingsStore } from '../store';
import { useSupervisorStore } from '../store';
import { useBudgetStore } from '../store';
import { useActivityStore } from '../store';
import { downloadFile, formatDateTime, getCategoryLabel, getCategoryColor, formatCurrency } from '../lib/utils';
import { t } from '../lib/translations';
import { getPermissions } from '../lib/permissions';
import { ROLES } from '../constants/auth';
import { TransactionCategory } from '../types';

// Icon constants (defined outside component to avoid hoisting issues)
const GlobeIcon = <Globe className="w-4 h-4" />;
const UsersIcon = <Users className="w-4 h-4" />;
const TargetIcon = <Target className="w-4 h-4" />;
const HistoryIcon = <History className="w-4 h-4" />;
const EditIcon = <Edit className="w-4 h-4" />;
const Trash2Icon = <Trash2 className="w-4 h-4 text-red-400" />;
const SunIcon = <Sun className="w-4 h-4" />;
const MonitorIcon = <Monitor className="w-4 h-4" />;
const PlusIcon = <Plus className="w-4 h-4" />;
const CheckCircleIcon = <CheckCircle className="w-4 h-4" />;
const XIcon = <X className="w-4 h-4" />;
const DownloadIcon = <Download className="w-4 h-4" />;
const AlertTriangleIcon = <AlertTriangle className="w-4 h-4" />;

export function Settings() {
  const { role, supervisorId, supervisorName } = useAuthStore();
  const { settings, setLanguage, setTheme } = useSettingsStore();
  const { supervisors, updateSupervisor, addSupervisor, deleteSupervisor } = useSupervisorStore();
  const { budgetGoals, setBudgetGoal, deleteBudgetGoal } = useBudgetStore();
  const { getActivityLog } = useActivityStore();

  const permissions = getPermissions(role, supervisorId || '');
  const userActivity = getActivityLog(supervisorId || '', role ?? undefined);

  const [activeTab, setActiveTab] = useState<'general' | 'supervisors' | 'budgets' | 'activity'>('general');
  const [showSupervisorForm, setShowSupervisorForm] = useState(false);
  const [editingSupervisor, setEditingSupervisor] = useState<typeof supervisors[0] | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string } | null>(null);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<typeof budgetGoals[0] | null>(null);

  // Forms state
  const [supervisorForm, setSupervisorForm] = useState<{ name: string; email: string; role: 'chief' | 'member' }>({ name: '', email: '', role: ROLES.MEMBER });
  const [budgetForm, setBudgetForm] = useState({ category: 'events', amount: '', period: 'monthly' });

  const categoryOptions = [
    { value: 'events', label: t('transactions.category_events', settings.language) },
    { value: 'equipment', label: t('transactions.category_equipment', settings.language) },
    { value: 'software', label: t('transactions.category_software', settings.language) },
    { value: 'marketing', label: t('transactions.category_marketing', settings.language) },
    { value: 'misc', label: t('transactions.category_misc', settings.language) },
  ];

  const periodOptions = [
    { value: 'monthly', label: t('settings.budget_period_monthly', settings.language) },
    { value: 'quarterly', label: t('settings.budget_period_quarterly', settings.language) },
    { value: 'yearly', label: t('settings.budget_period_yearly', settings.language) },
  ];

  const roleOptions = [
    { value: ROLES.CHIEF, label: t('common.approve', settings.language) },
    { value: ROLES.MEMBER, label: t('common.info', settings.language) },
  ];

  const handleSupervisorSubmit = useCallback(() => {
    if (editingSupervisor) {
      updateSupervisor(editingSupervisor.id, supervisorForm);
    } else {
      addSupervisor(supervisorForm);
    }
    setShowSupervisorForm(false);
    setEditingSupervisor(null);
    setSupervisorForm({ name: '', email: '', role: ROLES.MEMBER });
  }, [editingSupervisor, supervisorForm, updateSupervisor, addSupervisor]);

  const handleBudgetSubmit = useCallback(() => {
    const amount = parseFloat(budgetForm.amount);
    if (isNaN(amount)) return;

    if (editingBudget) {
      setBudgetGoal({ ...editingBudget, amount });
    } else {
      setBudgetGoal({ category: budgetForm.category as TransactionCategory, amount, period: budgetForm.period as any });
    }
    setShowBudgetForm(false);
    setEditingBudget(null);
    setBudgetForm({ category: 'events', amount: '', period: 'monthly' });
  }, [editingBudget, budgetForm, setBudgetGoal]);

  const handleDeleteSupervisor = useCallback((id: string) => {
    setDeleteConfirm({ id });
  }, []);

  const confirmDeleteSupervisor = useCallback(() => {
    if (deleteConfirm) {
      deleteSupervisor(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  }, [deleteConfirm, deleteSupervisor]);

  const handleExportActivity = useCallback(() => {
    const headers = [t('settings.activity_time', settings.language), t('settings.activity_action', settings.language), t('settings.activity_user', settings.language), 'Role', 'Target Type', 'Target ID', t('settings.activity_details', settings.language)];
    const rows = userActivity.map(entry => [
      formatDateTime(entry.timestamp, settings.language === 'ar' ? 'ar-SA' : 'en-US'),
      entry.action,
      entry.performedByName,
      entry.performedByRole,
      entry.targetType,
      entry.targetId || '',
      `"${entry.details}"`,
    ].join(','));
    const content = [headers.join(','), ...rows].join('\n');
    downloadFile(content, `activity-log-${new Date().toISOString().split('T')[0]}.csv`);
  }, [userActivity, settings.language]);

  // Handler creators for dropdown items
  const createEditSupervisorHandler = useCallback((sup: typeof supervisors[0]) => () => {
    setEditingSupervisor(sup);
    setSupervisorForm({ name: sup.name, email: sup.email || '', role: sup.role });
    setShowSupervisorForm(true);
  }, []);

  const createDeleteSupervisorHandler = useCallback((id: string) => () => handleDeleteSupervisor(id), [handleDeleteSupervisor]);

  const createEditBudgetHandler = useCallback((goal: typeof budgetGoals[0]) => () => {
    setEditingBudget(goal);
    setBudgetForm({ category: goal.category, amount: goal.amount.toString(), period: goal.period });
    setShowBudgetForm(true);
  }, []);

  const createDeleteBudgetHandler = useCallback((category: string) => () => deleteBudgetGoal(category), [deleteBudgetGoal]);

  const tabs: TabItem[] = [
    { value: 'general', label: t('settings.language', settings.language), icon: GlobeIcon },
    ...(permissions.canManageSupervisors ? [{ value: 'supervisors', label: t('settings.supervisors', settings.language), icon: UsersIcon }] : []),
    ...(permissions.canManageBudgets ? [{ value: 'budgets', label: t('settings.budget_goals', settings.language), icon: TargetIcon }] : []),
    { value: 'activity', label: t('settings.activity_log', settings.language), icon: HistoryIcon },
  ];

  // Build supervisor dropdown items
  const buildSupervisorDropdownItems = (sup: typeof supervisors[0]) => [
    { label: t('common.edit', settings.language), onClick: createEditSupervisorHandler(sup), icon: EditIcon },
    { label: t('common.delete', settings.language), onClick: createDeleteSupervisorHandler(sup.id), icon: Trash2Icon, danger: true, disabled: sup.id === supervisorId },
  ];

  // Build budget dropdown items
  const buildBudgetDropdownItems = (goal: typeof budgetGoals[0]) => [
    { label: t('common.edit', settings.language), onClick: createEditBudgetHandler(goal), icon: EditIcon },
    { label: t('common.delete', settings.language), onClick: createDeleteBudgetHandler(goal.category), icon: Trash2Icon, danger: true },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('settings.title', settings.language)}</h1>
          <p className="text-navy-400 mt-1">{settings.language === 'ar' ? 'إدارة إعدادات النظام والصلحيات' : 'Manage system settings and permissions'}</p>
        </div>
        <div className="flex items-center gap-3">
          {permissions.canExport && (
            <Button variant="outline" onClick={handleExportActivity} size="sm">
              {DownloadIcon}
              {t('settings.export_csv', settings.language)}
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6" role="tablist" aria-label={t('settings.title', settings.language)}>
        <Tabs value={activeTab} onChange={(value: string) => setActiveTab(value as 'general' | 'supervisors' | 'budgets' | 'activity')} tabs={tabs} variant="pills" />
      </div>

      {/* General Tab */}
      {activeTab === 'general' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Language & Theme */}
          <Card variant="glass" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {GlobeIcon}
                {t('settings.language', settings.language)} & {t('settings.theme', settings.language)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-navy-300 mb-3">{t('settings.language', settings.language)}</label>
                <div className="flex gap-3">
                  <Button
                    variant={settings.language === 'ar' ? 'primary' : 'outline'}
                    onClick={() => setLanguage('ar')}
                    className="flex-1"
                  >
                    <span className="flex items-center justify-center gap-2">
                      🇸🇦
                      <span>{t('settings.language', 'ar')}</span>
                    </span>
                  </Button>
                  <Button
                    variant={settings.language === 'en' ? 'primary' : 'outline'}
                    onClick={() => setLanguage('en')}
                    className="flex-1"
                  >
                    <span className="flex items-center justify-center gap-2">
                      🇺🇸
                      <span>{t('settings.language', 'en')}</span>
                    </span>
                  </Button>
                </div>
              </div>

              <div className="pt-6 border-t border-navy-800">
                <label className="block text-sm font-medium text-navy-300 mb-3">{t('settings.theme', settings.language)}</label>
                <div className="flex gap-3">
                  <Button
                    variant={settings.theme === 'dark' ? 'primary' : 'outline'}
                    onClick={() => setTheme('dark')}
                    className="flex-1"
                  >
                    <span className="flex items-center justify-center gap-2">
                      {MonitorIcon}
                      <span>{t('settings.theme_dark', settings.language)}</span>
                    </span>
                  </Button>
                  <Button
                    variant={settings.theme === 'light' ? 'primary' : 'outline'}
                    onClick={() => setTheme('light')}
                    className="flex-1"
                  >
                    <span className="flex items-center justify-center gap-2">
                      {SunIcon}
                      <span>{t('settings.theme_light', settings.language)}</span>
                    </span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Role Info */}
          <Card variant="glass" padding="lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {AlertTriangleIcon}
                {settings.language === 'ar' ? 'معلومات الدور والصلحيات' : 'Role & Permissions'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-navy-900/30 border border-navy-700">
                <Avatar name={supervisorName || ''} size="lg" role={role === 'chief' ? 'chief' : role === 'member' ? 'member' : undefined} />
                <div>
                  <p className="font-bold text-white">{supervisorName}</p>
                  <RoleBadge role={role === 'chief' ? 'chief' : 'member'} size="md" locale={settings.language} />
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-navy-300">{settings.language === 'ar' ? 'صلحياتك:' : 'Your Permissions:'}</h4>
                <ul className="space-y-2" role="list">
                  {[
                    { key: 'canAdd', label: settings.language === 'ar' ? 'إضافة المعاملات' : 'Add transactions' },
                    { key: 'canEdit', label: settings.language === 'ar' ? 'تعديل معاملاتك المعلقة' : 'Edit your pending transactions' },
                    { key: 'canDelete', label: settings.language === 'ar' ? 'حذف المعاملات' : 'Delete transactions' },
                    { key: 'canApprove', label: settings.language === 'ar' ? 'اعتماد المعاملات' : 'Approve transactions' },
                    { key: 'canManageSupervisors', label: settings.language === 'ar' ? 'إدارة المشرفين' : 'Manage supervisors' },
                    { key: 'canExport', label: settings.language === 'ar' ? 'تصدير البيانات' : 'Export data' },
                    { key: 'canManageBudgets', label: settings.language === 'ar' ? 'إدارة الميزانيات' : 'Manage budgets' },
                    { key: 'canViewFullActivityLog', label: settings.language === 'ar' ? 'عرض سجل النشاط الكامل' : 'View full activity log' },
                  ].map((perm, index) => (
                    <li key={index} className="flex items-center gap-3 text-sm">
                      <span className={cn('w-5 h-5 rounded-full flex items-center justify-center', permissions[perm.key as keyof typeof permissions] ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400')}>
                        {permissions[perm.key as keyof typeof permissions] ? CheckCircleIcon : XIcon}
                      </span>
                      <span className={permissions[perm.key as keyof typeof permissions] ? 'text-navy-200' : 'text-navy-400'}>{perm.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Supervisors Tab (Chief Only) */}
      {activeTab === 'supervisors' && permissions.canManageSupervisors && (
        <Card variant="glass" padding="lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {UsersIcon}
                {t('settings.supervisors', settings.language)}
              </CardTitle>
              <Button onClick={() => { setEditingSupervisor(null); setSupervisorForm({ name: '', email: '', role: ROLES.MEMBER }); setShowSupervisorForm(true); }}>
                {PlusIcon}
                {t('settings.add_supervisor', settings.language)}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {supervisors.map(supervisor => (
                <div key={supervisor.id} className="p-4 rounded-xl bg-navy-900/30 border border-navy-700 hover:border-navy-600 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar name={supervisor.name} size="md" role={supervisor.role} />
                      <div>
                        <p className="font-medium text-white">{supervisor.name}</p>
                        <RoleBadge role={supervisor.role} size="sm" locale={settings.language} />
                      </div>
                    </div>
                    <Dropdown
                      trigger={
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          {EditIcon}
                        </Button>
                      }
                      items={buildSupervisorDropdownItems(supervisor)}
                    />
                  </div>
                  {supervisor.email && (
                    <p className="mt-2 text-sm text-navy-400 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                      {supervisor.email}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Budgets Tab (Chief Only) */}
      {activeTab === 'budgets' && permissions.canManageBudgets && (
        <Card variant="glass" padding="lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {TargetIcon}
                {t('settings.budget_goals', settings.language)}
              </CardTitle>
              <Button onClick={() => { setEditingBudget(null); setBudgetForm({ category: 'events', amount: '', period: 'monthly' }); setShowBudgetForm(true); }}>
                {PlusIcon}
                {t('settings.add_supervisor', settings.language).replace('مشرف', 'هدف')}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {budgetGoals.length === 0 ? (
              <div className="text-center py-12 text-navy-400">
                <div className="w-12 h-12 mx-auto mb-4 opacity-50">{TargetIcon}</div>
                <p>{settings.language === 'ar' ? 'لا توجد أهداف ميزانية محددة' : 'No budget goals set'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {budgetGoals.map(goal => (
                  <div key={goal.category} className="p-4 rounded-xl bg-navy-900/30 border border-navy-700">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: getCategoryColor(goal.category) }}>
                          <span className="text-white font-bold">{goal.category.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="font-medium text-white">{getCategoryLabel(goal.category, settings.language)}</p>
                          <Badge variant="info" size="sm">{t(`settings.budget_period_${goal.period}`, settings.language)}</Badge>
                        </div>
                      </div>
                      <Dropdown
                        trigger={
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            {EditIcon}
                          </Button>
                        }
                        items={buildBudgetDropdownItems(goal)}
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-navy-400">{settings.language === 'ar' ? 'المبلغ المستهدف' : 'Target Amount'}</span>
                        <span className="font-medium text-white">{formatCurrency(goal.amount, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}</span>
                      </div>
                      <div className="h-2 bg-navy-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: '65%' }} />
                      </div>
                      <p className="text-xs text-navy-500">{settings.language === 'ar' ? '65% من الهدف' : '65% of goal'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Activity Log Tab */}
      {activeTab === 'activity' && (
        <Card variant="glass" padding="lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {HistoryIcon}
              {t('settings.activity_log', settings.language)}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {userActivity.length === 0 ? (
              <div className="p-12 text-center text-navy-400">
                <div className="w-12 h-12 mx-auto mb-4 opacity-50">{HistoryIcon}</div>
                <p>{settings.language === 'ar' ? 'لا توجد أنشطة مسجلة' : 'No activity recorded'}</p>
              </div>
            ) : (
              <Table
                columns={[
                  { key: 'timestamp', header: t('settings.activity_time', settings.language), render: (row) => formatDateTime(row.timestamp, settings.language === 'ar' ? 'ar-SA' : 'en-US'), width: '160px' },
                  { key: 'action', header: t('settings.activity_action', settings.language), render: (row) => (
                    <Badge variant={row.action.includes('login') ? 'success' : row.action.includes('delete') ? 'danger' : row.action.includes('approve') ? 'success' : 'info'} size="sm">
                      {row.action}
                    </Badge>
                  ), width: '120px' },
                  { key: 'performedByName', header: t('settings.activity_user', settings.language), render: (row) => (
                    <div className="flex items-center gap-2">
                      <Avatar name={row.performedByName} size="sm" role={row.performedByRole === 'chief' ? 'chief' : 'member'} />
                      <span>{row.performedByName}</span>
                    </div>
                  ), width: '160px' },
                  { key: 'targetType', header: 'Type', render: (row) => row.targetType, width: '100px' },
                  { key: 'details', header: t('settings.activity_details', settings.language), render: (row) => (
                    <span className="text-navy-300 max-w-md truncate block">{row.details}</span>
                  ) },
                ]}
                data={userActivity.slice(0, 50)}
                keyExtractor={row => row.id}
                emptyMessage={t('empty.no_data', settings.language)}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <Modal isOpen={showSupervisorForm} onClose={() => { setShowSupervisorForm(false); setEditingSupervisor(null); setSupervisorForm({ name: '', email: '', role: ROLES.MEMBER }); }} title={editingSupervisor ? t('common.edit', settings.language) : t('settings.add_supervisor', settings.language)} size="md">
        <div className="space-y-4">
          <Input label={t('settings.supervisor_name', settings.language)} value={supervisorForm.name} onChange={e => setSupervisorForm({ ...supervisorForm, name: e.target.value })} required />
          <Input label={t('settings.supervisor_email', settings.language)} type="email" value={supervisorForm.email} onChange={e => setSupervisorForm({ ...supervisorForm, email: e.target.value })} />
          <Select label={t('settings.supervisor_role', settings.language)} options={roleOptions} value={supervisorForm.role} onChange={e => setSupervisorForm({ ...supervisorForm, role: e.target.value as 'chief' | 'member' })} />
          <div className="flex justify-end gap-3 pt-4 border-t border-navy-800">
            <Button variant="outline" onClick={() => { setShowSupervisorForm(false); setEditingSupervisor(null); setSupervisorForm({ name: '', email: '', role: ROLES.MEMBER }); }}>
              {t('common.cancel', settings.language)}
            </Button>
            <Button onClick={handleSupervisorSubmit}>{t('common.save', settings.language)}</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showBudgetForm} onClose={() => { setShowBudgetForm(false); setEditingBudget(null); setBudgetForm({ category: 'events', amount: '', period: 'monthly' }); }} title={editingBudget ? t('common.edit', settings.language) : t('settings.add_supervisor', settings.language).replace('مشرف', 'هدف')} size="md">
        <div className="space-y-4">
          <Select label={t('settings.budget_category', settings.language)} options={categoryOptions} value={budgetForm.category} onChange={e => setBudgetForm({ ...budgetForm, category: e.target.value })} disabled={!!editingBudget} />
          <Input label={t('settings.budget_amount', settings.language)} type="number" step="0.01" min="0" value={budgetForm.amount} onChange={e => setBudgetForm({ ...budgetForm, amount: e.target.value })} required />
          <Select label={t('settings.budget_period', settings.language)} options={periodOptions} value={budgetForm.period} onChange={e => setBudgetForm({ ...budgetForm, period: e.target.value })} />
          <div className="flex justify-end gap-3 pt-4 border-t border-navy-800">
            <Button variant="outline" onClick={() => { setShowBudgetForm(false); setEditingBudget(null); setBudgetForm({ category: 'events', amount: '', period: 'monthly' }); }}>
              {t('common.cancel', settings.language)}
            </Button>
            <Button onClick={handleBudgetSubmit}>{t('common.save', settings.language)}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDeleteSupervisor}
        title={t('common.delete', settings.language)}
        message={settings.language === 'ar' ? 'هل أنت متأكد من حذف هذا المشرف؟' : 'Are you sure you want to delete this supervisor?'}
        confirmText={t('common.delete', settings.language)}
        cancelText={t('common.cancel', settings.language)}
        variant="danger"
      />
    </div>
  );
}