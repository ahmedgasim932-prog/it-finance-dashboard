/**
 * Financial Health Score Widget
 */

import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { t } from '../../lib/translations';
import { TrendingUp, TrendingDown, Target, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface HealthScoreData {
  score: number;
  level: 'excellent' | 'good' | 'fair' | 'poor';
  factors: {
    savingsRate: number;
    expenseDiversity: number;
    budgetAdherence: number;
    pendingRatio: number;
  };
  recommendations: string[];
}

interface HealthScoreProps {
  data: HealthScoreData;
  locale: 'ar' | 'en';
  className?: string;
}

const LEVEL_CONFIG = {
  excellent: { label: { ar: 'ممتاز', en: 'Excellent' }, color: 'emerald', icon: CheckCircle },
  good: { label: { ar: 'جيد', en: 'Good' }, color: 'blue', icon: TrendingUp },
  fair: { label: { ar: 'مقبول', en: 'Fair' }, color: 'amber', icon: AlertTriangle },
  poor: { label: { ar: 'ضعيف', en: 'Poor' }, color: 'red', icon: TrendingDown },
};

const FACTOR_LABELS = {
  savingsRate: { ar: 'معدل الادخار', en: 'Savings Rate' },
  expenseDiversity: { ar: 'تنوع المصروفات', en: 'Expense Diversity' },
  budgetAdherence: { ar: 'الالتزام بالميزانية', en: 'Budget Adherence' },
  pendingRatio: { ar: 'نسبة المعاملات المعلقة', en: 'Pending Ratio' },
};

export function HealthScore({ data, locale, className }: HealthScoreProps) {
  const { score, level, factors, recommendations } = data;
  const config = LEVEL_CONFIG[level];
  const LevelIcon = config.icon;

  const getFactorColor = (value: number) => {
    if (value >= 80) return 'text-emerald-400';
    if (value >= 60) return 'text-blue-400';
    if (value >= 40) return 'text-amber-400';
    return 'text-red-400';
  };

  const getFactorIcon = (value: number) => {
    if (value >= 70) return CheckCircle;
    if (value >= 40) return Info;
    return AlertTriangle;
  };

  return (
    <Card className={className} variant="glass" padding="lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-gold-400" />
          {t('dashboard.financial_health', locale)}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* Score Circle */}
          <div className="relative flex-shrink-0">
            <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="#1e293b"
                strokeWidth="12"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke={config.color === 'emerald' ? '#10b981' : config.color === 'blue' ? '#3b82f6' : config.color === 'amber' ? '#f59e0b' : '#ef4444'}
                strokeWidth="12"
                strokeDasharray={`${(score / 100) * 439.8} 439.8`}
                strokeLinecap="round"
                className="transition-all duration-1000"
                style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-white">{score}</span>
              <Badge variant={config.color as any} size="sm" className="mt-1">
                <LevelIcon className="w-3 h-3 mr-1" />
                {config.label[locale]}
              </Badge>
            </div>
          </div>

          {/* Factors */}
          <div className="flex-1 space-y-4">
            {Object.entries(factors).map(([key, value]) => {
              const FactorIcon = getFactorIcon(value);
              return (
                <div key={key} className="flex items-center gap-4 p-3 bg-navy-900/30 rounded-xl border border-navy-700/50">
                  <div className="w-10 h-10 rounded-lg bg-navy-800/50 flex items-center justify-center flex-shrink-0">
                    <FactorIcon className="w-5 h-5" style={{ color: getFactorColor(value) }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-navy-200 truncate">{FACTOR_LABELS[key as keyof typeof FACTOR_LABELS][locale]}</p>
                    <div className="mt-1 h-2 bg-navy-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${value}%`,
                          backgroundColor: getFactorColor(value).replace('text-', ''),
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-lg font-bold" style={{ color: getFactorColor(value) }}>{Math.round(value)}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="mt-6 pt-6 border-t border-navy-700">
            <h4 className="font-medium text-navy-200 mb-3 flex items-center gap-2">
              <Info className="w-5 h-5 text-gold-400" />
              {t('dashboard.recommendations', locale)}
            </h4>
            <ul className="space-y-2" role="list">
              {recommendations.map((rec, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-navy-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-400 mt-2 flex-shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}