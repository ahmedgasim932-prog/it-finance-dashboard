/**
 * Transaction Form Component
 */

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Input';
import { Textarea } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { getCategoryLabel, getCategoryColor } from '../../lib/utils';
import { t } from '../../lib/translations';
import { Transaction, TransactionType, TransactionCategory } from '../../types';
import { ROLES } from '../../constants/auth';
import { getDefaultTransactionStatus } from '../../lib/permissions';

interface TransactionFormProps {
  initialData?: Transaction | null;
  supervisors: Array<{ value: string; label: string }>;
  categories: Array<{ value: string; label: string }>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isEditing: boolean;
  role: 'chief' | 'member' | null;
  currentUserId: string;
}

export function TransactionForm({
  initialData,
  supervisors,
  categories,
  onSubmit,
  onCancel,
  isEditing,
  role,
  currentUserId,
}: TransactionFormProps) {
  const defaultStatus = getDefaultTransactionStatus(role);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      amount: '',
      type: 'expense' as TransactionType,
      category: 'misc' as TransactionCategory,
      date: new Date().toISOString().split('T')[0],
      description: '',
      supervisorId: currentUserId,
      status: defaultStatus,
    },
  });

  const selectedType = watch('type');
  const selectedCategory = watch('category');

  // Set initial data when editing
  useEffect(() => {
    if (initialData) {
      setValue('amount', initialData.amount.toString());
      setValue('type', initialData.type);
      setValue('category', initialData.category);
      setValue('date', initialData.date.split('T')[0]);
      setValue('description', initialData.description);
      setValue('supervisorId', initialData.addedBy);
      setValue('status', initialData.status);
    }
  }, [initialData, setValue]);

  // Auto-set supervisor for members (can only add for themselves)
  useEffect(() => {
    if (role === ROLES.MEMBER && !isEditing) {
      setValue('supervisorId', currentUserId);
    }
  }, [role, isEditing, currentUserId, setValue]);

  const onSubmitHandler = (data: any) => {
    const submitData = {
      ...data,
      amount: parseFloat(data.amount),
      date: new Date(data.date).toISOString(),
      status: role === ROLES.CHIEF ? 'approved' : 'pending',
    };
    onSubmit(submitData);
  };

  const canChangeSupervisor = role === ROLES.CHIEF || !isEditing;

  return (
    <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-5">
      {/* Amount & Type Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label={t('transactions.amount', 'ar')}
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register('amount', {
            required: t('common.error', 'ar'),
            min: { value: 0.01, message: t('common.error', 'ar') },
          })}
        >
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400">SAR</span>
        </Input>

        <Select
          label={t('transactions.type', 'ar')}
          options={[
            { value: 'income', label: t('transactions.type_income', 'ar') },
            { value: 'expense', label: t('transactions.type_expense', 'ar') },
          ]}
          error={errors.type?.message}
          {...register('type', { required: t('common.error', 'ar') })}
        />
      </div>

      {/* Category & Date Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label={t('transactions.category', 'ar')}
          options={categories}
          error={errors.category?.message}
          {...register('category', { required: t('common.error', 'ar') })}
        />

        <Input
          label={t('transactions.date', 'ar')}
          type="date"
          error={errors.date?.message}
          {...register('date', { required: t('common.error', 'ar') })}
        />
      </div>

      {/* Supervisor (Chief only or when creating) */}
      {canChangeSupervisor && (
        <Select
          label={t('transactions.supervisor', 'ar')}
          options={supervisors}
          error={errors.supervisorId?.message}
          disabled={!canChangeSupervisor}
          {...register('supervisorId', { required: t('common.error', 'ar') })}
        />
      )}

      {/* Description */}
      <Textarea
        label={t('transactions.description', 'ar')}
        placeholder={t('transactions.description_placeholder', 'ar')}
        rows={3}
        error={errors.description?.message}
        {...register('description')}
      />

      {/* Status Display (read-only for members) */}
      <div className="pt-2">
        <label className="block text-sm font-medium text-navy-300 mb-1.5">
          {t('transactions.status', 'ar')}
        </label>
        <div className="flex items-center gap-3">
          <Badge
            variant={watch('status') === 'approved' ? 'success' : 'warning'}
            size="md"
            dot
            className="w-auto"
          >
            {t(watch('status') === 'approved' ? 'transactions.status_approved' : 'transactions.status_pending', 'ar')}
          </Badge>
          {role === ROLES.CHIEF && !isEditing && (
            <span className="text-sm text-navy-400">
              {t('transactions.status_approved', 'ar').includes('معتمد')
                ? 'سيتم اعتماد المعاملة تلقائياً'
                : 'Auto-approved for Chief'}
            </span>
          )}
          {role === ROLES.MEMBER && (
            <span className="text-sm text-amber-400">
              {t('transactions.status_pending', 'ar').includes('بانتظار')
                ? 'ستبقى بانتظار اعتماد رئيس المكتب'
                : 'Pending Chief approval'}
            </span>
          )}
        </div>
      </div>

      {/* Category Preview */}
      <div className="pt-2 border-t border-navy-800">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-navy-900/30">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: getCategoryColor(selectedCategory) }}>
            <span className="text-white font-bold text-lg">{selectedCategory.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="font-medium text-white">{getCategoryLabel(selectedCategory, 'ar')}</p>
            <p className="text-sm text-navy-400">{selectedType === 'income' ? 'إيراد' : 'مصروف'}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-navy-800">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t('common.cancel', 'ar')}
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {isEditing ? t('common.save', 'ar') : t('transactions.save', 'ar')}
        </Button>
      </div>
    </form>
  );
}