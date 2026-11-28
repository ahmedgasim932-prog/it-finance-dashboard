/**
 * Monthly Income vs Expenses Chart
 */

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { t } from '../../lib/translations';

interface MonthlyDataPoint {
  name: string;
  income: number;
  expenses: number;
}

interface MonthlyChartProps {
  data: MonthlyDataPoint[];
  locale: 'ar' | 'en';
  className?: string;
}

const COLORS = {
  income: '#10b981',
  expenses: '#ef4444',
};

const GRADIENT_IDS = {
  income: 'income-gradient',
  expenses: 'expenses-gradient',
};

export function MonthlyChart({ data, locale, className }: MonthlyChartProps) {
  const hasData = data.length > 0 && data.some(d => d.income > 0 || d.expenses > 0);

  if (!hasData) {
    return (
      <Card className={className} variant="glass" padding="lg">
        <CardHeader>
          <CardTitle>{t('dashboard.monthly_chart', locale)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-navy-400">
            <p className="text-center">{t('empty.no_data', locale)}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
    if (!active || !payload || !label) return null;

    return (
      <div className="bg-navy-900 border border-navy-700 rounded-xl p-3 shadow-glass-lg backdrop-blur-xl">
        <p className="font-medium text-white mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="flex items-center gap-2 text-sm" style={{ color: entry.color }}>
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            {t(entry.name === 'income' ? 'report.income' : 'report.expenses', locale)}: {entry.value.toLocaleString(locale === 'ar' ? 'ar-SA' : 'en-US')} SAR
          </p>
        ))}
      </div>
    );
  };

  return (
    <Card className={className} variant="glass" padding="lg">
      <CardHeader>
        <CardTitle>{t('dashboard.monthly_chart', locale)}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={GRADIENT_IDS.income} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.income} stopOpacity={0.8} />
                  <stop offset="100%" stopColor={COLORS.income} stopOpacity={0.2} />
                </linearGradient>
                <linearGradient id={GRADIENT_IDS.expenses} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.expenses} stopOpacity={0.8} />
                  <stop offset="100%" stopColor={COLORS.expenses} stopOpacity={0.2} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis type="number" hide axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} dy={-10} />
              <YAxis
                type="category"
                dataKey="name"
                width={80}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }}
                padding={{ top: 10, bottom: 10 }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: '10px' }}
                iconType="circle"
                iconSize={8}
                formatter={(value: string) => t(value === 'income' ? 'report.income' : 'report.expenses', locale)}
              />
              <Bar
                dataKey="income"
                name={t('report.income', locale)}
                fill={`url(#${GRADIENT_IDS.income})`}
                radius={[0, 8, 8, 0]}
                maxBarSize={32}
              />
              <Bar
                dataKey="expenses"
                name={t('report.expenses', locale)}
                fill={`url(#${GRADIENT_IDS.expenses})`}
                radius={[8, 0, 0, 8]}
                maxBarSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}