/**
 * Translation System - Arabic/English
 */

export type TranslationKey =
  | 'app.name'
  | 'app.tagline'
  | 'nav.dashboard'
  | 'nav.transactions'
  | 'nav.settings'
  | 'nav.logout'
  | 'auth.login'
  | 'auth.password'
  | 'auth.password_placeholder'
  | 'auth.logging_in'
  | 'auth.invalid_password'
  | 'auth.locked_out'
  | 'auth.session_expired'
  | 'dashboard.title'
  | 'dashboard.welcome'
  | 'dashboard.total_balance'
  | 'dashboard.total_income'
  | 'dashboard.total_expenses'
  | 'dashboard.pending_reimbursements'
  | 'dashboard.pending_approvals'
  | 'dashboard.my_pending'
  | 'dashboard.recent_transactions'
  | 'dashboard.view_all'
  | 'dashboard.monthly_chart'
  | 'dashboard.category_chart'
  | 'dashboard.financial_health'
  | 'dashboard.health_score'
  | 'dashboard.recommendations'
  | 'transactions.title'
  | 'transactions.add_new'
  | 'transactions.amount'
  | 'transactions.type'
  | 'transactions.type_income'
  | 'transactions.type_expense'
  | 'transactions.category'
  | 'transactions.category_events'
  | 'transactions.category_equipment'
  | 'transactions.category_software'
  | 'transactions.category_marketing'
  | 'transactions.category_misc'
  | 'transactions.date'
  | 'transactions.description'
  | 'transactions.description_placeholder'
  | 'transactions.supervisor'
  | 'transactions.status'
  | 'transactions.status_approved'
  | 'transactions.status_pending'
  | 'transactions.save'
  | 'transactions.cancel'
  | 'transactions.edit'
  | 'transactions.delete'
  | 'transactions.confirm_delete'
  | 'transactions.delete_message'
  | 'transactions.search_placeholder'
  | 'transactions.filter_category'
  | 'transactions.filter_status'
  | 'transactions.filter_all'
  | 'transactions.no_transactions'
  | 'transactions.pending_banner'
  | 'transactions.pending_count'
  | 'settings.title'
  | 'settings.language'
  | 'settings.theme'
  | 'settings.theme_light'
  | 'settings.theme_dark'
  | 'settings.supervisors'
  | 'settings.supervisor_name'
  | 'settings.supervisor_role'
  | 'settings.supervisor_email'
  | 'settings.add_supervisor'
  | 'settings.budget_goals'
  | 'settings.budget_category'
  | 'settings.budget_amount'
  | 'settings.budget_period'
  | 'settings.budget_period_monthly'
  | 'settings.budget_period_quarterly'
  | 'settings.budget_period_yearly'
  | 'settings.save_changes'
  | 'settings.activity_log'
  | 'settings.activity_action'
  | 'settings.activity_user'
  | 'settings.activity_time'
  | 'settings.activity_details'
  | 'settings.export_csv'
  | 'settings.print_report'
  | 'common.save'
  | 'common.cancel'
  | 'common.edit'
  | 'common.delete'
  | 'common.approve'
  | 'common.reject'
  | 'common.close'
  | 'common.loading'
  | 'common.error'
  | 'common.success'
  | 'common.warning'
  | 'common.info'
  | 'common.confirm'
  | 'common.search'
  | 'common.filter'
  | 'common.export'
  | 'common.print'
  | 'common.refresh'
  | 'toast.login_success'
  | 'toast.login_failed'
  | 'toast.session_expired'
  | 'toast.logout_success'
  | 'toast.transaction_added'
  | 'toast.transaction_updated'
  | 'toast.transaction_deleted'
  | 'toast.transaction_approved'
  | 'toast.transaction_rejected'
  | 'toast.supervisor_updated'
  | 'toast.budget_updated'
  | 'toast.settings_saved'
  | 'toast.export_success'
  | 'toast.print_ready'
  | 'error.network'
  | 'error.unauthorized'
  | 'error.not_found'
  | 'error.server'
  | 'empty.no_data'
  | 'empty.no_transactions'
  | 'empty.no_pending'
  | 'report.monthly_report'
  | 'report.generated_on'
  | 'report.generated_by'
  | 'report.summary'
  | 'report.income'
  | 'report.expenses'
  | 'report.balance'
  | 'report.pending'
  | 'report.transactions_table'
  | 'footer.made_by'
  | 'footer.version';

const translations: Record<'ar' | 'en', Record<TranslationKey, string>> = {
  ar: {
    'app.name': 'جمعية طلاب تقنية المعلومات',
    'app.tagline': 'نظام إدارة المالية - لجنة المالية',
    'nav.dashboard': 'لوحة التحكم',
    'nav.transactions': 'المعاملات',
    'nav.settings': 'الإعدادات',
    'nav.logout': 'تسجيل الخروج',
    'auth.login': 'تسجيل الدخول',
    'auth.password': 'كلمة المرور',
    'auth.password_placeholder': 'أدخل كلمة المرور',
    'auth.logging_in': 'جاري تسجيل الدخول...',
    'auth.invalid_password': 'كلمة مرور غير صحيحة',
    'auth.locked_out': 'الحساب مقفل مؤقتاً. حاول مرة أخرى لاحقاً.',
    'auth.session_expired': 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مرة أخرى.',
    'dashboard.title': 'لوحة التحكم المالية',
    'dashboard.welcome': 'مرحباً',
    'dashboard.total_balance': 'الرصيد الإجمالي',
    'dashboard.total_income': 'إجمالي الإيرادات',
    'dashboard.total_expenses': 'إجمالي المصروفات',
    'dashboard.pending_reimbursements': 'المستحقات المعلقة',
    'dashboard.pending_approvals': 'بانتظار الاعتماد',
    'dashboard.my_pending': 'معاملاتي المعلقة',
    'dashboard.recent_transactions': 'أحدث المعاملات',
    'dashboard.view_all': 'عرض الكل',
    'dashboard.monthly_chart': 'الإيرادات والمصروفات الشهرية',
    'dashboard.category_chart': 'توزيع المصروفات حسب الفئة',
    'dashboard.financial_health': 'مؤشر الصحة المالية',
    'dashboard.health_score': 'النقاط',
    'dashboard.recommendations': 'توصيات',
    'transactions.title': 'إدارة المعاملات',
    'transactions.add_new': 'معاملة جديدة',
    'transactions.amount': 'المبلغ',
    'transactions.type': 'النوع',
    'transactions.type_income': 'إيراد',
    'transactions.type_expense': 'مصروف',
    'transactions.category': 'الفئة',
    'transactions.category_events': 'الفعاليات',
    'transactions.category_equipment': 'المعدات',
    'transactions.category_software': 'البرمجيات',
    'transactions.category_marketing': 'التسويق',
    'transactions.category_misc': 'متفرقات',
    'transactions.date': 'التاريخ',
    'transactions.description': 'الوصف',
    'transactions.description_placeholder': 'أضف وصفاً للمعاملة...',
    'transactions.supervisor': 'المسؤول',
    'transactions.status': 'الحالة',
    'transactions.status_approved': 'معتمد',
    'transactions.status_pending': 'بانتظار الاعتماد',
    'transactions.save': 'حفظ',
    'transactions.cancel': 'إلغاء',
    'transactions.edit': 'تعديل',
    'transactions.delete': 'حذف',
    'transactions.confirm_delete': 'تأكيد الحذف',
    'transactions.delete_message': 'هل أنت متأكد من حذف هذه المعاملة؟ لا يمكن التراجع عن هذا الإجراء.',
    'transactions.search_placeholder': 'ابحث في المعاملات...',
    'transactions.filter_category': 'تصفية حسب الفئة',
    'transactions.filter_status': 'تصفية حسب الحالة',
    'transactions.filter_all': 'الكل',
    'transactions.no_transactions': 'لا توجد معاملات',
    'transactions.pending_banner': 'لديك معاملات بانتظار الاعتماد',
    'transactions.pending_count': 'معاملة معلقة',
    'settings.title': 'الإعدادات',
    'settings.language': 'اللغة',
    'settings.theme': 'المظهر',
    'settings.theme_light': 'فاتح',
    'settings.theme_dark': 'داكن',
    'settings.supervisors': 'إدارة المشرفين',
    'settings.supervisor_name': 'اسم المشرف',
    'settings.supervisor_role': 'الدور',
    'settings.supervisor_email': 'البريد الإلكتروني',
    'settings.add_supervisor': 'إضافة مشرف',
    'settings.budget_goals': 'أهداف الميزانية',
    'settings.budget_category': 'الفئة',
    'settings.budget_amount': 'المبلغ المستهدف',
    'settings.budget_period': 'الفترة',
    'settings.budget_period_monthly': 'شهري',
    'settings.budget_period_quarterly': 'ربع سنوي',
    'settings.budget_period_yearly': 'سنوي',
    'settings.save_changes': 'حفظ التغييرات',
    'settings.activity_log': 'سجل النشاط',
    'settings.activity_action': 'الإجراء',
    'settings.activity_user': 'المستخدم',
    'settings.activity_time': 'الوقت',
    'settings.activity_details': 'التفاصيل',
    'settings.export_csv': 'تصدير CSV',
    'settings.print_report': 'طباعة التقرير',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.edit': 'تعديل',
    'common.delete': 'حذف',
    'common.approve': 'اعتماد',
    'common.reject': 'رفض',
    'common.close': 'إغلاق',
    'common.loading': 'جاري التحميل...',
    'common.error': 'خطأ',
    'common.success': 'نجاح',
    'common.warning': 'تحذير',
    'common.info': 'معلومات',
    'common.confirm': 'تأكيد',
    'common.search': 'بحث',
    'common.filter': 'تصفية',
    'common.export': 'تصدير',
    'common.print': 'طباعة',
    'common.refresh': 'تحديث',
    'toast.login_success': 'تم تسجيل الدخول بنجاح',
    'toast.login_failed': 'فشل تسجيل الدخول',
    'toast.session_expired': 'انتهت الجلسة، يرجى تسجيل الدخول مرة أخرى',
    'toast.logout_success': 'تم تسجيل الخروج بنجاح',
    'toast.transaction_added': 'تمت إضافة المعاملة بنجاح',
    'toast.transaction_updated': 'تم تحديث المعاملة بنجاح',
    'toast.transaction_deleted': 'تم حذف المعاملة بنجاح',
    'toast.transaction_approved': 'تم اعتماد المعاملة',
    'toast.transaction_rejected': 'تم رفض المعاملة',
    'toast.supervisor_updated': 'تم تحديث بيانات المشرف',
    'toast.budget_updated': 'تم تحديث هدف الميزانية',
    'toast.settings_saved': 'تم حفظ الإعدادات',
    'toast.export_success': 'تم التصدير بنجاح',
    'toast.print_ready': 'جاهز للطباعة',
    'error.network': 'خطأ في الاتصال',
    'error.unauthorized': 'غير مصرح',
    'error.not_found': 'غير موجود',
    'error.server': 'خطأ في الخادم',
    'empty.no_data': 'لا توجد بيانات',
    'empty.no_transactions': 'لا توجد معاملات للعرض',
    'empty.no_pending': 'لا توجد معاملات معلقة',
    'report.monthly_report': 'التقرير المالي الشهري',
    'report.generated_on': 'تم إنشاؤه في',
    'report.generated_by': 'أُنشئ بواسطة',
    'report.summary': 'الملخص',
    'report.income': 'الإيرادات',
    'report.expenses': 'المصروفات',
    'report.balance': 'الرصيد',
    'report.pending': 'المعلق',
    'report.transactions_table': 'جدول المعاملات',
    'footer.made_by': 'تم تطويره بواسطة لجنة المالية - جمعية طلاب تقنية المعلومات',
    'footer.version': 'الإصدار 1.0.0',
  },
  en: {
    'app.name': 'IT Student Association',
    'app.tagline': 'Finance Management System - Finance Committee',
    'nav.dashboard': 'Dashboard',
    'nav.transactions': 'Transactions',
    'nav.settings': 'Settings',
    'nav.logout': 'Logout',
    'auth.login': 'Login',
    'auth.password': 'Password',
    'auth.password_placeholder': 'Enter password',
    'auth.logging_in': 'Logging in...',
    'auth.invalid_password': 'Invalid password',
    'auth.locked_out': 'Account temporarily locked. Try again later.',
    'auth.session_expired': 'Session expired. Please login again.',
    'dashboard.title': 'Financial Dashboard',
    'dashboard.welcome': 'Welcome',
    'dashboard.total_balance': 'Total Balance',
    'dashboard.total_income': 'Total Income',
    'dashboard.total_expenses': 'Total Expenses',
    'dashboard.pending_reimbursements': 'Pending Reimbursements',
    'dashboard.pending_approvals': 'Pending Approvals',
    'dashboard.my_pending': 'My Pending',
    'dashboard.recent_transactions': 'Recent Transactions',
    'dashboard.view_all': 'View All',
    'dashboard.monthly_chart': 'Monthly Income vs Expenses',
    'dashboard.category_chart': 'Expense Breakdown by Category',
    'dashboard.financial_health': 'Financial Health Score',
    'dashboard.health_score': 'Score',
    'dashboard.recommendations': 'Recommendations',
    'transactions.title': 'Transaction Management',
    'transactions.add_new': 'New Transaction',
    'transactions.amount': 'Amount',
    'transactions.type': 'Type',
    'transactions.type_income': 'Income',
    'transactions.type_expense': 'Expense',
    'transactions.category': 'Category',
    'transactions.category_events': 'Events',
    'transactions.category_equipment': 'Equipment',
    'transactions.category_software': 'Software',
    'transactions.category_marketing': 'Marketing',
    'transactions.category_misc': 'Miscellaneous',
    'transactions.date': 'Date',
    'transactions.description': 'Description',
    'transactions.description_placeholder': 'Add transaction description...',
    'transactions.supervisor': 'Supervisor',
    'transactions.status': 'Status',
    'transactions.status_approved': 'Approved',
    'transactions.status_pending': 'Pending Approval',
    'transactions.save': 'Save',
    'transactions.cancel': 'Cancel',
    'transactions.edit': 'Edit',
    'transactions.delete': 'Delete',
    'transactions.confirm_delete': 'Confirm Delete',
    'transactions.delete_message': 'Are you sure you want to delete this transaction? This action cannot be undone.',
    'transactions.search_placeholder': 'Search transactions...',
    'transactions.filter_category': 'Filter by Category',
    'transactions.filter_status': 'Filter by Status',
    'transactions.filter_all': 'All',
    'transactions.no_transactions': 'No transactions',
    'transactions.pending_banner': 'You have transactions pending approval',
    'transactions.pending_count': 'pending transactions',
    'settings.title': 'Settings',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.theme_light': 'Light',
    'settings.theme_dark': 'Dark',
    'settings.supervisors': 'Manage Supervisors',
    'settings.supervisor_name': 'Supervisor Name',
    'settings.supervisor_role': 'Role',
    'settings.supervisor_email': 'Email',
    'settings.add_supervisor': 'Add Supervisor',
    'settings.budget_goals': 'Budget Goals',
    'settings.budget_category': 'Category',
    'settings.budget_amount': 'Target Amount',
    'settings.budget_period': 'Period',
    'settings.budget_period_monthly': 'Monthly',
    'settings.budget_period_quarterly': 'Quarterly',
    'settings.budget_period_yearly': 'Yearly',
    'settings.save_changes': 'Save Changes',
    'settings.activity_log': 'Activity Log',
    'settings.activity_action': 'Action',
    'settings.activity_user': 'User',
    'settings.activity_time': 'Time',
    'settings.activity_details': 'Details',
    'settings.export_csv': 'Export CSV',
    'settings.print_report': 'Print Report',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.approve': 'Approve',
    'common.reject': 'Reject',
    'common.close': 'Close',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.warning': 'Warning',
    'common.info': 'Info',
    'common.confirm': 'Confirm',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.export': 'Export',
    'common.print': 'Print',
    'common.refresh': 'Refresh',
    'toast.login_success': 'Login successful',
    'toast.login_failed': 'Login failed',
    'toast.session_expired': 'Session expired, please login again',
    'toast.logout_success': 'Logged out successfully',
    'toast.transaction_added': 'Transaction added successfully',
    'toast.transaction_updated': 'Transaction updated successfully',
    'toast.transaction_deleted': 'Transaction deleted successfully',
    'toast.transaction_approved': 'Transaction approved',
    'toast.transaction_rejected': 'Transaction rejected',
    'toast.supervisor_updated': 'Supervisor updated',
    'toast.budget_updated': 'Budget goal updated',
    'toast.settings_saved': 'Settings saved',
    'toast.export_success': 'Exported successfully',
    'toast.print_ready': 'Ready to print',
    'error.network': 'Network error',
    'error.unauthorized': 'Unauthorized',
    'error.not_found': 'Not found',
    'error.server': 'Server error',
    'empty.no_data': 'No data available',
    'empty.no_transactions': 'No transactions to display',
    'empty.no_pending': 'No pending transactions',
    'report.monthly_report': 'Monthly Financial Report',
    'report.generated_on': 'Generated on',
    'report.generated_by': 'Generated by',
    'report.summary': 'Summary',
    'report.income': 'Income',
    'report.expenses': 'Expenses',
    'report.balance': 'Balance',
    'report.pending': 'Pending',
    'report.transactions_table': 'Transactions Table',
    'footer.made_by': 'Developed by Finance Committee - IT Student Association',
    'footer.version': 'Version 1.0.0',
  },
};

export function t(key: TranslationKey, locale: 'ar' | 'en' = 'ar'): string {
  return translations[locale][key] || key;
}

export function getLocaleDirection(locale: 'ar' | 'en'): 'rtl' | 'ltr' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}