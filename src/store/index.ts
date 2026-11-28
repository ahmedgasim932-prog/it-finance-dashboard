/**
 * Global State Store using Zustand
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Transaction,
  Supervisor,
  BudgetGoal,
  ActivityLogEntry,
  AppSettings,
  Language,
  Theme,
  Role,
  SessionData,
} from '../types';
import { ROLES, SESSION_CONFIG, PASSWORD_HASHES } from '../constants/auth';
import { generateId, verifyPassword, isSessionExpired } from '../lib/utils';

interface AuthState {
  isAuthenticated: boolean;
  role: Role | null;
  supervisorId: string | null;
  supervisorName: string | null;
  sessionData: SessionData | null;
  login: (password: string) => { success: boolean; error?: string };
  logout: () => void;
  checkSession: () => boolean;
  updateActivity: () => void;
}

interface TransactionState {
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Transaction;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  approveTransaction: (id: string, chiefId: string, chiefName: string) => void;
  rejectTransaction: (id: string) => void;
  getTransaction: (id: string) => Transaction | undefined;
}

interface SupervisorState {
  supervisors: Supervisor[];
  updateSupervisor: (id: string, updates: Partial<Supervisor>) => void;
  addSupervisor: (supervisor: Omit<Supervisor, 'id'>) => Supervisor;
  deleteSupervisor: (id: string) => void;
  getSupervisor: (id: string) => Supervisor | undefined;
  getSupervisorsByRole: (role: Role) => Supervisor[];
}

interface BudgetState {
  budgetGoals: BudgetGoal[];
  setBudgetGoal: (goal: BudgetGoal) => void;
  deleteBudgetGoal: (category: string) => void;
}

interface ActivityState {
  activityLog: ActivityLogEntry[];
  addActivity: (entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>) => void;
  getActivityLog: (supervisorId?: string, role?: Role) => ActivityLogEntry[];
}

interface SettingsState {
  settings: AppSettings;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  initializeSettings: () => void;
}

interface UIState {
  toasts: Array<{ id: string; message: string; type: 'success' | 'error' | 'warning' | 'info'; duration?: number }>;
  addToast: (message: string, type: 'success' | 'error' | 'warning' | 'info', duration?: number) => void;
  removeToast: (id: string) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

// Default supervisors
const defaultSupervisors: Supervisor[] = [
  { id: 'chief-1', name: 'أحمد محمد', role: ROLES.CHIEF, email: 'chief@itassoc.edu' },
  { id: 'member-1', name: 'سارة عبدالله', role: ROLES.MEMBER, email: 'sara@itassoc.edu' },
  { id: 'member-2', name: 'محمد علي', role: ROLES.MEMBER, email: 'mohammed@itassoc.edu' },
  { id: 'member-3', name: 'فاطمة الزهراء', role: ROLES.MEMBER, email: 'fatima@itassoc.edu' },
  { id: 'member-4', name: 'خالد بن الوليد', role: ROLES.MEMBER, email: 'khalid@itassoc.edu' },
];

// Default budget goals
const defaultBudgetGoals: BudgetGoal[] = [
  { category: 'events', amount: 10000, period: 'monthly' },
  { category: 'equipment', amount: 15000, period: 'monthly' },
  { category: 'software', amount: 5000, period: 'monthly' },
  { category: 'marketing', amount: 3000, period: 'monthly' },
  { category: 'misc', amount: 2000, period: 'monthly' },
];

// Default settings
const defaultSettings: AppSettings = {
  language: 'ar',
  theme: 'dark',
  supervisors: defaultSupervisors,
  budgetGoals: defaultBudgetGoals,
};

// Auth Store
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      role: null,
      supervisorId: null,
      supervisorName: null,
      sessionData: null,

      login: (password: string) => {
        const attempts = getLoginAttempts();
        const now = Date.now();

        // Check lockout
        if (attempts.lockedUntil && now < attempts.lockedUntil) {
          const remaining = Math.ceil((attempts.lockedUntil - now) / 60000);
          return { success: false, error: `الحساب مقفل. حاول مرة أخرى بعد ${remaining} دقيقة.` };
        }

        // Check chief password
        if (verifyPassword(password, PASSWORD_HASHES[ROLES.CHIEF])) {
          const chiefSupervisor = defaultSupervisors.find(s => s.role === ROLES.CHIEF);
          if (!chiefSupervisor) return { success: false, error: 'خطأ في إعداد المشرفين' };

          resetLoginAttempts(ROLES.CHIEF);
          const sessionData: SessionData = {
            role: ROLES.CHIEF,
            supervisorId: chiefSupervisor.id,
            supervisorName: chiefSupervisor.name,
            loginTime: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
            expiresAt: new Date(Date.now() + SESSION_CONFIG.EXPIRY_MINUTES * 60000).toISOString(),
          };

          set({
            isAuthenticated: true,
            role: ROLES.CHIEF,
            supervisorId: chiefSupervisor.id,
            supervisorName: chiefSupervisor.name,
            sessionData,
          });

          addActivityLog({
            action: 'login',
            performedBy: chiefSupervisor.id,
            performedByName: chiefSupervisor.name,
            performedByRole: ROLES.CHIEF,
            targetType: 'auth',
            details: 'تسجيل دخول رئيس المكتب',
          });

          return { success: true };
        }

        // Check member password
        if (verifyPassword(password, PASSWORD_HASHES[ROLES.MEMBER])) {
          // For demo, we'll assign the first member - in real app, each member would have unique password
          const memberSupervisor = defaultSupervisors.find(s => s.role === ROLES.MEMBER);
          if (!memberSupervisor) return { success: false, error: 'خطأ في إعداد المشرفين' };

          resetLoginAttempts(ROLES.MEMBER);
          const sessionData: SessionData = {
            role: ROLES.MEMBER,
            supervisorId: memberSupervisor.id,
            supervisorName: memberSupervisor.name,
            loginTime: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
            expiresAt: new Date(Date.now() + SESSION_CONFIG.EXPIRY_MINUTES * 60000).toISOString(),
          };

          set({
            isAuthenticated: true,
            role: ROLES.MEMBER,
            supervisorId: memberSupervisor.id,
            supervisorName: memberSupervisor.name,
            sessionData,
          });

          addActivityLog({
            action: 'login',
            performedBy: memberSupervisor.id,
            performedByName: memberSupervisor.name,
            performedByRole: ROLES.MEMBER,
            targetType: 'auth',
            details: 'تسجيل دخول عضو',
          });

          return { success: true };
        }

        // Invalid password
        incrementLoginAttempts(password);
        return { success: false, error: 'كلمة مرور غير صحيحة' };
      },

      logout: () => {
        const { supervisorId, supervisorName, role } = get();
        if (supervisorId && supervisorName && role) {
          addActivityLog({
            action: 'logout',
            performedBy: supervisorId,
            performedByName: supervisorName,
            performedByRole: role,
            targetType: 'auth',
            details: 'تسجيل خروج',
          });
        }
        set({
          isAuthenticated: false,
          role: null,
          supervisorId: null,
          supervisorName: null,
          sessionData: null,
        });
      },

      checkSession: () => {
        const { sessionData } = get();
        if (!sessionData) return false;
        if (isSessionExpired(sessionData.expiresAt)) {
          get().logout();
          return false;
        }
        return true;
      },

      updateActivity: () => {
        const { sessionData } = get();
        if (sessionData) {
          set({
            sessionData: {
              ...sessionData,
              lastActivity: new Date().toISOString(),
              expiresAt: new Date(Date.now() + SESSION_CONFIG.EXPIRY_MINUTES * 60000).toISOString(),
            },
          });
        }
      },
    }),
    {
      name: SESSION_CONFIG.STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        role: state.role,
        supervisorId: state.supervisorId,
        supervisorName: state.supervisorName,
        sessionData: state.sessionData,
      }),
    }
  )
);

// Transaction Store
export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => ({
      transactions: [],

      addTransaction: (tx) => {
        const newTx: Transaction = {
          ...tx,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set({ transactions: [newTx, ...get().transactions] });
        return newTx;
      },

      updateTransaction: (id, updates) => {
        set({
          transactions: get().transactions.map(tx =>
            tx.id === id ? { ...tx, ...updates, updatedAt: new Date().toISOString() } : tx
          ),
        });
      },

      deleteTransaction: (id) => {
        set({ transactions: get().transactions.filter(tx => tx.id !== id) });
      },

      approveTransaction: (id, chiefId) => {
        set({
          transactions: get().transactions.map(tx =>
            tx.id === id
              ? { ...tx, status: 'approved', approvedBy: chiefId, approvedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
              : tx
          ),
        });
      },

      rejectTransaction: (id) => {
        set({ transactions: get().transactions.filter(tx => tx.id !== id) });
      },

      getTransaction: (id) => {
        return get().transactions.find(tx => tx.id === id);
      },
    }),
    {
      name: 'itfin_transactions',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Supervisor Store
export const useSupervisorStore = create<SupervisorState>()(
  persist(
    (set, get) => ({
      supervisors: defaultSupervisors,

      updateSupervisor: (id, updates) => {
        set({
          supervisors: get().supervisors.map(s =>
            s.id === id ? { ...s, ...updates } : s
          ),
        });
      },

      addSupervisor: (supervisor) => {
        const newSupervisor: Supervisor = { ...supervisor, id: generateId() };
        set({ supervisors: [...get().supervisors, newSupervisor] });
        return newSupervisor;
      },

      deleteSupervisor: (id) => {
        set({ supervisors: get().supervisors.filter(s => s.id !== id) });
      },

      getSupervisor: (id) => {
        return get().supervisors.find(s => s.id === id);
      },

      getSupervisorsByRole: (role) => {
        return get().supervisors.filter(s => s.role === role);
      },
    }),
    {
      name: 'itfin_supervisors',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Budget Store
export const useBudgetStore = create<BudgetState>()(
  persist(
    (set, get) => ({
      budgetGoals: defaultBudgetGoals,

      setBudgetGoal: (goal) => {
        set({
          budgetGoals: get().budgetGoals.map(g =>
            g.category === goal.category ? goal : g
          ),
        });
      },

      deleteBudgetGoal: (category) => {
        set({ budgetGoals: get().budgetGoals.filter(g => g.category !== category) });
      },
    }),
    {
      name: 'itfin_budgets',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Activity Store
export const useActivityStore = create<ActivityState>()(
  persist(
    (set, get) => ({
      activityLog: [],

      addActivity: (entry) => {
        const newEntry: ActivityLogEntry = {
          ...entry,
          id: generateId(),
          timestamp: new Date().toISOString(),
        };
        set({ activityLog: [newEntry, ...get().activityLog].slice(0, 500) }); // Keep last 500
      },

      getActivityLog: (supervisorId, role) => {
        let log = get().activityLog;
        if (role !== ROLES.CHIEF && supervisorId) {
          log = log.filter(entry => entry.performedBy === supervisorId);
        }
        return log;
      },
    }),
    {
      name: 'itfin_activity',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Settings Store
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      setLanguage: (language) => {
        set({ settings: { ...get().settings, language } });
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
      },

      setTheme: (theme) => {
        set({ settings: { ...get().settings, theme } });
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      initializeSettings: () => {
        const { settings } = get();
        document.documentElement.lang = settings.language;
        document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
        if (settings.theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },
    }),
    {
      name: 'itfin_settings',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// UI Store
export const useUIStore = create<UIState>((set) => ({
  toasts: [],
  addToast: (message, type, duration = 4000) => {
    const id = generateId();
    set(state => ({ toasts: [...state.toasts, { id, message, type, duration }] }));
    if (duration > 0) {
      setTimeout(() => set(state => ({ toasts: state.toasts.filter(t => t.id !== id) })), duration);
    }
  },
  removeToast: (id) => {
    set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
  },
  sidebarOpen: false,
  toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));

// Helper functions for login attempts
function getLoginAttempts(): { chief: number; member: number; lastAttempt: number; lockedUntil?: number } {
  try {
    const stored = localStorage.getItem(SESSION_CONFIG.ATTEMPTS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return { chief: 0, member: 0, lastAttempt: 0 };
}

function saveLoginAttempts(attempts: { chief: number; member: number; lastAttempt: number; lockedUntil?: number }) {
  localStorage.setItem(SESSION_CONFIG.ATTEMPTS_KEY, JSON.stringify(attempts));
}

function incrementLoginAttempts(password: string) {
  const attempts = getLoginAttempts();
  const now = Date.now();
  const isChief = verifyPassword(password, PASSWORD_HASHES[ROLES.CHIEF]);
  const isMember = verifyPassword(password, PASSWORD_HASHES[ROLES.MEMBER]);

  if (isChief) {
    attempts.chief += 1;
  } else if (isMember) {
    attempts.member += 1;
  } else {
    // Wrong password entirely - increment both to prevent enumeration
    attempts.chief += 1;
    attempts.member += 1;
  }

  attempts.lastAttempt = now;

  if (attempts.chief >= SESSION_CONFIG.MAX_LOGIN_ATTEMPTS) {
    attempts.lockedUntil = now + SESSION_CONFIG.LOCKOUT_MINUTES * 60000;
  }
  if (attempts.member >= SESSION_CONFIG.MAX_LOGIN_ATTEMPTS) {
    attempts.lockedUntil = now + SESSION_CONFIG.LOCKOUT_MINUTES * 60000;
  }

  saveLoginAttempts(attempts);
}

function resetLoginAttempts(role: 'chief' | 'member') {
  const attempts = getLoginAttempts();
  attempts[role] = 0;
  attempts.lockedUntil = undefined;
  saveLoginAttempts(attempts);
}

// Export combined activity log function for use in other stores
export function addActivityLog(entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>) {
  useActivityStore.getState().addActivity(entry);
}

// Initialize stores on app load
export function initializeStores() {
  useSettingsStore.getState().initializeSettings();
  useAuthStore.getState().checkSession();
}