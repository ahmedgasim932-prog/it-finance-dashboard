/**
 * Dashboard Page
 */

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, TrendingUp, TrendingDown, Minus, Plus, Clock, AlertTriangle, CheckCircle, X } from 'lucide-react';
import { Transaction } from '../types';
import { cn } from '../lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { MonthlyChart, CategoryChart, HealthScore } from '../components/charts';
import { Table } from '../components/ui/Table';
import { useTransactionStore } from '../store';
import { useAuthStore } from '../store';
import { useSettingsStore } from '../store';
import { useBudgetStore } from '../store';
import { calculateStats, getMonthlyChartData, getCategoryBreakdown, calculateFinancialHealthScore, getCategoryLabel, getCategoryColor, formatCurrency, formatDate, formatRelativeTime, getInitials, getPendingTransactions } from '../lib/utils';
import { t } from '../lib/translations';
import { ROLES } from '../constants/auth';
import { getPermissions } from '../lib/permissions';

export function Dashboard() {
  const { transactions } = useTransactionStore();
  const { role, supervisorId, supervisorName } = useAuthStore();
  const { settings } = useSettingsStore();
  const { budgetGoals } = useBudgetStore();

  const permissions = getPermissions(role, supervisorId || '');
  const visibleTransactions = permissions.getVisibleTransactions(transactions);
  const stats = calculateStats(transactions, role || ROLES.MEMBER, supervisorId || '');
  const monthlyData = useMemo(() => getMonthlyChartData(transactions), [transactions]);
  const categoryData = useMemo(() => getCategoryBreakdown(transactions), [transactions]);
  const healthScore = useMemo(() => calculateFinancialHealthScore(transactions, budgetGoals, role || ROLES.MEMBER), [transactions, budgetGoals, role]);

  const recentTransactions = useMemo(() => [...visibleTransactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10), [visibleTransactions]);

  const pendingTransactions = getPendingTransactions(transactions);
  const myPendingTransactions = pendingTransactions.filter(t => t.addedBy === supervisorId);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{t('dashboard.title', settings.language)}</h1>
          <p className="text-navy-400 mt-1">
            {t('dashboard.welcome', settings.language)} {supervisorName} • {t('dashboard.welcome', settings.language)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/transactions">
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4" />
              {t('dashboard.view_all', settings.language)}
            </Button>
          </Link>
          <Link to="/transactions">
            <Button size="sm">
              <Plus className="w-4 h-4" />
              {t('transactions.add_new', settings.language)}
            </Button>
          </Link>
        </div>
      </div>

      {/* Pending Approvals Panel (Chief Only) */}
      {permissions.canViewPendingApprovals && pendingTransactions.length > 0 && (
        <Card variant="glass" padding="md" className="border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="font-bold text-white">{t('dashboard.pending_approvals', settings.language)}</h3>
                <p className="text-sm text-navy-400">
                  {pendingTransactions.length} {t('transactions.pending_count', settings.language)} •
                  {formatCurrency(pendingTransactions.reduce((sum: number, t: Transaction) => sum + t.amount, 0), 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')} {t('dashboard.pending_reimbursements', settings.language)}
                </p>
              </div>
            </div>
            <Link to="/transactions">
              <Button size="sm" variant="outline">
                {t('dashboard.view_all', settings.language)}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <Table<Transaction>
              columns={[
                { key: 'date', header: t('transactions.date', settings.language), render: (row: Transaction) => formatDate(row.date, settings.language === 'ar' ? 'ar-SA' : 'en-US'), width: '120px' },
                { key: 'type', header: t('transactions.type', settings.language), render: (row: Transaction) => (
                  <Badge variant={row.type === 'income' ? 'success' : 'danger'} size="sm" dot>
                    {t(row.type === 'income' ? 'transactions.type_income' : 'transactions.type_expense', settings.language)}
                  </Badge>
                ), width: '100px' },
                { key: 'category', header: t('transactions.category', settings.language), render: (row: Transaction) => (
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: getCategoryColor(row.category) }} />
                    {getCategoryLabel(row.category, settings.language)}
                  </span>
                ), width: '140px' },
                { key: 'amount', header: t('transactions.amount', settings.language), render: (row: Transaction) => (
                  <span className={cn('font-medium', row.type === 'income' ? 'text-emerald-400' : 'text-red-400')}>
                    {row.type === 'income' ? '+' : '-'}{formatCurrency(row.amount, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
                  </span>
                ), className: 'font-mono', width: '140px' },
                { key: 'description', header: t('transactions.description', settings.language), render: (row: Transaction) => (
                  <span className="text-navy-300 max-w-xs truncate block">{row.description}</span>
                ) },
                { key: 'addedByName', header: t('transactions.supervisor', settings.language), render: (row: Transaction) => (
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-navy-700 flex items-center justify-center text-xs font-medium text-white">
                      {getInitials(row.addedByName)}
                    </div>
                    <span>{row.addedByName}</span>
                  </div>
                ), width: '160px' },
                { key: 'actions', header: '', render: (_row: Transaction) => (
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="success" size="sm" onClick={() => { /* approve */ }}>
                      <CheckCircle className="w-4 h-4" />
                      {t('common.approve', settings.language)}
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => { /* reject */ }}>
                      <X className="w-4 h-4" />
                      {t('common.reject', settings.language)}
                    </Button>
                  </div>
                ), width: '200px' },
              ]}
              data={pendingTransactions.slice(0, 5)}
              keyExtractor={row => row.id}
              emptyMessage={t('empty.no_pending', settings.language)}
            />
          </div>
        </Card>
      )}

      {/* My Pending Banner (Member Only) */}
      {permissions.isMember && myPendingTransactions.length > 0 && (
        <Card variant="glass" padding="md" className="border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="font-bold text-white">{t('transactions.pending_banner', settings.language)}</h3>
                <p className="text-sm text-navy-400">
                  {myPendingTransactions.length} {t('transactions.pending_count', settings.language)} •
                  {formatCurrency(myPendingTransactions.reduce((sum: number, t: Transaction) => sum + t.amount, 0), 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
                </p>
              </div>
            </div>
            <Link to="/transactions">
              <Button size="sm" variant="outline">
                {t('dashboard.view_all', settings.language)}
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('dashboard.total_balance', settings.language)}
          value={formatCurrency(stats.totalBalance, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
          icon={<TrendingUp className="w-6 h-6" />}
          iconColor="emerald"
          trend={stats.totalBalance >= 0 ? 'positive' : 'negative'}
          trendValue={Math.abs(stats.totalBalance)}
        />
        <StatCard
          title={t('dashboard.total_income', settings.language)}
          value={formatCurrency(stats.totalIncome, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
          icon={<Plus className="w-6 h-6" />}
          iconColor="emerald"
          trend="positive"
          trendValue={stats.totalIncome}
        />
        <StatCard
          title={t('dashboard.total_expenses', settings.language)}
          value={formatCurrency(stats.totalExpenses, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
          icon={<Minus className="w-6 h-6" />}
          iconColor="red"
          trend="negative"
          trendValue={stats.totalExpenses}
        />
        <StatCard
          title={permissions.isChief ? t('dashboard.pending_reimbursements', settings.language) : t('dashboard.my_pending', settings.language)}
          value={formatCurrency(permissions.isChief ? stats.pendingReimbursements : stats.myPendingTotal, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
          icon={<Clock className="w-6 h-6" />}
          iconColor="amber"
          badge={permissions.isChief ? stats.pendingCount : stats.myPendingCount}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyChart data={monthlyData} locale={settings.language} />
        <CategoryChart data={categoryData} locale={settings.language} />
      </div>

      {/* Financial Health Score & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <HealthScore data={healthScore} locale={settings.language} />
        </div>
        <div>
          <Card variant="glass" padding="lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t('dashboard.recent_transactions', settings.language)}</CardTitle>
                <Link to="/transactions">
                  <Button variant="ghost" size="sm">
                    {t('dashboard.view_all', settings.language)}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {recentTransactions.length === 0 ? (
                <div className="p-8 text-center text-navy-400">
                  <p>{t('empty.no_transactions', settings.language)}</p>
                  <Link to="/transactions" className="mt-3 inline-block">
                    <Button size="sm">{t('transactions.add_new', settings.language)}</Button>
                  </Link>
                </div>
              ) : (
                <Table<Transaction>
                  columns={[
                    { key: 'date', header: t('transactions.date', settings.language), render: (row: Transaction) => formatRelativeTime(row.date, settings.language), width: '100px' },
                    { key: 'type', header: t('transactions.type', settings.language), render: (row: Transaction) => (
                      <Badge variant={row.type === 'income' ? 'success' : 'danger'} size="sm" dot>
                        {t(row.type === 'income' ? 'transactions.type_income' : 'transactions.type_expense', settings.language)}
                      </Badge>
                    ), width: '90px' },
                    { key: 'category', header: t('transactions.category', settings.language), render: (row: Transaction) => (
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor(row.category) }} />
                        <span className="text-sm">{getCategoryLabel(row.category, settings.language)}</span>
                      </span>
                    ), width: '110px' },
                    { key: 'amount', header: t('transactions.amount', settings.language), render: (row: Transaction) => (
                      <span className={cn('font-medium font-mono text-sm', row.type === 'income' ? 'text-emerald-400' : 'text-red-400')}>
                        {row.type === 'income' ? '+' : '-'}{formatCurrency(row.amount, 'SAR', settings.language === 'ar' ? 'ar-SA' : 'en-US')}
                      </span>
                    ), className: 'font-mono', width: '120px' },
                    { key: 'status', header: t('transactions.status', settings.language), render: (row: Transaction) => (
                      <StatusBadge status={row.status} size="sm" locale={settings.language} />
                    ), width: '130px' },
                  ]}
                  data={recentTransactions}
                  keyExtractor={row => row.id}
                  emptyMessage={t('empty.no_transactions', settings.language)}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconColor: 'emerald' | 'red' | 'amber' | 'blue' | 'gold';
  trend?: 'positive' | 'negative';
  trendValue?: number;
  badge?: number;
}

function StatCard({ title, value, icon, iconColor, trend, trendValue, badge }: StatCardProps) {
  const iconColors = {
    emerald: 'text-emerald-400 bg-emerald-500/10',
    red: 'text-red-400 bg-red-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
    blue: 'text-blue-400 bg-blue-500/10',
    gold: 'text-gold-400 bg-gold-500/10',
  };

  return (
    <Card variant="glass" padding="lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-navy-400">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {badge !== undefined && (
            <Badge variant="warning" size="sm" className="mt-2" dot>
              {badge} {badge === 1 ? 'معاملة' : 'معاملات'}
            </Badge>
          )}
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', iconColors[iconColor])}>
          {icon}
        </div>
      </div>
      {trend && trendValue !== undefined && (
        <div className="mt-4 flex items-center gap-2">
          {trend === 'positive' ? <TrendingUp className="w-4 h-4 text-emerald-400" /> : <TrendingDown className="w-4 h-4 text-red-400" />}
          <span className="text-sm" style={{ color: trend === 'positive' ? '#10b981' : '#ef4444' }}>
            {trendValue.toLocaleString()} SAR
          </span>
        </div>
      )}
    </Card>
  );
}