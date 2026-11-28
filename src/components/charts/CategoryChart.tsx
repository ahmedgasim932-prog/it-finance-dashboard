/**
 * Expense Category Breakdown Pie Chart
 */

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { t } from '../../lib/translations';

interface CategoryDataPoint {
  category: string;
  categoryLabel: string;
  amount: number;
  percentage: number;
  color: string;
}

interface CategoryChartProps {
  data: CategoryDataPoint[];
  locale: 'ar' | 'en';
  className?: string;
}

export function CategoryChart({ data, locale, className }: CategoryChartProps) {
  const hasData = data.length > 0 && data.some(d => d.amount > 0);

  if (!hasData) {
    return (
      <Card className={className} variant="glass" padding="lg">
        <CardHeader>
          <CardTitle>{t('dashboard.category_chart', locale)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-navy-400">
            <p className="text-center">{t('empty.no_data', locale)}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string; payload: CategoryDataPoint }> }) => {
    if (!active || !payload || !payload[0]) return null;

    const entry = payload[0];
    const item = entry.payload;

    return (
      <div className="bg-navy-900 border border-navy-700 rounded-xl p-3 shadow-glass-lg backdrop-blur-xl">
        <p className="font-medium text-white mb-2">{item.categoryLabel}</p>
        <p className="text-sm text-navy-300 flex items-center gap-2">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
          {t('report.expenses', locale)}: {item.amount.toLocaleString(locale === 'ar' ? 'ar-SA' : 'en-US')} SAR
        </p>
        <p className="text-sm text-navy-400 mt-1">{item.percentage}% {locale === 'ar' ? 'من الإجمالي' : 'of total'}</p>
      </div>
    );
  };

  const CustomLegend = ({ payload }: { payload?: Array<{ value: number; color: string; payload: CategoryDataPoint }> }) => {
    if (!payload) return null;
    return (
      <div className="grid grid-cols-2 gap-3 mt-4" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-navy-300 truncate">{entry.payload.categoryLabel}</span>
            <span className="text-emerald-400 font-medium ml-auto">{entry.payload.percentage}%</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card className={className} variant="glass" padding="lg">
      <CardHeader>
        <CardTitle>{t('dashboard.category_chart', locale)}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<CustomTooltip />} />
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="amount"
                nameKey="categoryLabel"
                label={({ categoryLabel, percentage }) => `${categoryLabel} ${percentage}%`}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Legend content={<CustomLegend />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}