/**
 * Authentication Constants
 *
 * IMPORTANT: In production, these should be stored as environment variables
 * and the passwords should be hashed using a proper password hashing library
 * like bcrypt or argon2. This is a client-side demo application.
 */

export const ROLES = {
  CHIEF: 'chief',
  MEMBER: 'member',
} as const;

export type Role = typeof ROLES.CHIEF | typeof ROLES.MEMBER;

// Plain text passwords for demo - IN PRODUCTION THESE MUST BE HASHED
// Default passwords (easy to change here):
export const DEFAULT_PASSWORDS = {
  [ROLES.CHIEF]: 'ITFin-Chief-2025',
  [ROLES.MEMBER]: 'ITFin-Member-2025',
} as const;

// Hashed versions (SHA-256 for demo - use bcrypt/argon2 in production)
export const PASSWORD_HASHES = {
  [ROLES.CHIEF]: 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3', // ITFin-Chief-2025
  [ROLES.MEMBER]: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', // ITFin-Member-2025
} as const;

// Session configuration
export const SESSION_CONFIG = {
  EXPIRY_MINUTES: 30,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_MINUTES: 5,
  STORAGE_KEY: 'itfin_auth_session',
  ATTEMPTS_KEY: 'itfin_login_attempts',
} as const;

// Role display names
export const ROLE_LABELS = {
  [ROLES.CHIEF]: { ar: 'رئيس المكتب', en: 'Chief' },
  [ROLES.MEMBER]: { ar: 'عضو', en: 'Member' },
} as const;

// Role badge colors
export const ROLE_BADGE_CLASSES = {
  [ROLES.CHIEF]: 'bg-gold-500/20 text-gold-400 border-gold-500/30 dark:bg-gold-500/30 dark:text-gold-300',
  [ROLES.MEMBER]: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 dark:bg-emerald-500/30 dark:text-emerald-300',
} as const;