/**
 * Login Page
 */

import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, Crown, Users, Shield } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useAuthStore } from '../store';
import { useSettingsStore } from '../store';
import { t } from '../lib/translations';
import { ROLES, SESSION_CONFIG, ROLE_LABELS, ROLE_BADGE_CLASSES } from '../constants/auth';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { settings } = useSettingsStore();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState({ chief: 0, member: 0, lockedUntil: 0 });
  const passwordRef = useRef<HTMLInputElement>(null);

  // Focus password input on mount
  useEffect(() => {
    passwordRef.current?.focus();
  }, []);

  // Check for lockout
  useEffect(() => {
    const stored = localStorage.getItem('itfin_login_attempts');
    if (stored) {
      const parsed = JSON.parse(stored);
      setAttempts(parsed);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(password);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error || t('auth.invalid_password', settings.language));
      // Refresh attempts
      const stored = localStorage.getItem('itfin_login_attempts');
      if (stored) setAttempts(JSON.parse(stored));
    }

    setLoading(false);
  };

  const isLocked = Boolean(attempts.lockedUntil && Date.now() < attempts.lockedUntil);
  const lockoutMinutes = isLocked ? Math.ceil((attempts.lockedUntil! - Date.now()) / 60000) : 0;

  // Pre-compute strings to avoid JSX parsing issues
  const appName = t('app.name', settings.language);
  const appTagline = t('app.tagline', settings.language);
  const loginTitle = t('auth.login', settings.language);
  const passwordPlaceholder = t('auth.password_placeholder', settings.language);
  const passwordLabel = t('auth.password', settings.language);
  const secureSystemTitle = settings.language === 'ar' ? 'نظام آمن' : 'Secure System';
  const secureSystemDesc = settings.language === 'ar'
    ? 'كلمة المرور تحدد صلاحياتك تلقائياً - لا يظهر اختيار الدور للأمان'
    : 'Password determines your permissions automatically - no role selector for security';
  const passwordHint = settings.language === 'ar'
    ? 'كلمة مرور رئيس المكتب: ITFin-Chief-2025 | كلمة مرور الأعضاء: ITFin-Member-2025'
    : 'Chief: ITFin-Chief-2025 | Members: ITFin-Member-2025';
  const demoCredentialsTitle = settings.language === 'ar' ? 'بيانات الدخول التجريبية' : 'Demo Credentials';
  const chiefLabel = ROLE_LABELS[ROLES.CHIEF][settings.language];
  const memberLabel = ROLE_LABELS[ROLES.MEMBER][settings.language];
  const footerText = settings.language === 'ar' ? 'جمعية طلاب تقنية المعلومات' : 'IT Student Association';
  const loginButtonText = loading ? t('auth.logging_in', settings.language) : loginTitle;
  const lockedOutText = t('auth.locked_out', settings.language).replace('مؤقتاً', `مؤقتاً (${lockoutMinutes} ${settings.language === 'ar' ? 'دقيقة' : 'min'})`);
  const attemptsText = settings.language === 'ar'
    ? `محاولات فاشلة: ${Math.max(attempts.chief, attempts.member)} من ${SESSION_CONFIG.MAX_LOGIN_ATTEMPTS}`
    : `Failed attempts: ${Math.max(attempts.chief, attempts.member)} of ${SESSION_CONFIG.MAX_LOGIN_ATTEMPTS}`;

  return (
    <div className="w-full max-w-md">
      {/* Logo & Title */}
      <div className="text-center mb-8 animate-fade-in">
        <div className="mx-auto mb-6 w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-500/25">
          <Crown className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">{appName}</h1>
        <p className="text-navy-400">{appTagline}</p>
      </div>

      {/* Login Card */}
      <Card variant="glass" padding="lg" className="animate-slide-up">
        <CardHeader>
          <CardTitle className="text-center">{loginTitle}</CardTitle>
          <CardDescription className="text-center">{passwordPlaceholder}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Role Badges Display */}
          <div className="flex justify-center gap-3 mb-2" role="status" aria-live="polite">
            <Badge variant="gold" className={ROLE_BADGE_CLASSES[ROLES.CHIEF]}>
              <Crown className="w-3 h-3 ml-1" />
              {chiefLabel}
            </Badge>
            <Badge variant="emerald" className={ROLE_BADGE_CLASSES[ROLES.MEMBER]}>
              <Users className="w-3 h-3 ml-1" />
              {memberLabel}
            </Badge>
          </div>

          {/* Security Notice */}
          <div className="flex items-start gap-3 p-3 rounded-xl bg-navy-900/50 border border-navy-700">
            <Shield className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-navy-300">
              <p className="font-medium mb-1">{secureSystemTitle}</p>
              <p>{secureSystemDesc}</p>
            </div>
          </div>

          {/* Password Input */}
          <form onSubmit={handleSubmit}>
            <div className="relative">
              <Input
                ref={passwordRef}
                type={showPassword ? 'text' : 'password'}
                id="password"
                label={passwordLabel}
                placeholder={passwordPlaceholder}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit(e)}
                disabled={loading || isLocked}
                error={error}
                autoComplete="current-password"
                aria-describedby="password-hint"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-navy-400 hover:text-white transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <p id="password-hint" className="text-xs text-navy-500 text-center">{passwordHint}</p>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 animate-shake" role="alert">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            {/* Lockout Notice */}
            {isLocked && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20" role="alert">
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                <p className="text-sm text-amber-300">{lockedOutText}</p>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              loading={loading}
            >
              {loginButtonText}
            </Button>
          </form>

          {/* Attempts Counter */}
          {!isLocked && (attempts.chief > 0 || attempts.member > 0) && (
            <p className="text-xs text-navy-500 text-center">{attemptsText}</p>
          )}
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-navy-400">{footerText}</p>
        </CardFooter>
      </Card>

      {/* Demo Credentials */}
      <div className="mt-6 p-4 rounded-xl bg-navy-900/30 border border-navy-700 animate-fade-in">
        <h3 className="font-medium text-navy-200 mb-3 text-center">{demoCredentialsTitle}</h3>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-lg bg-navy-800/50">
            <p className="font-medium text-gold-400 mb-1">{chiefLabel}</p>
            <code className="text-navy-300 font-mono text-xs break-all">ITFin-Chief-2025</code>
          </div>
          <div className="p-3 rounded-lg bg-navy-800/50">
            <p className="font-medium text-emerald-400 mb-1">{memberLabel}</p>
            <code className="text-navy-300 font-mono text-xs break-all">ITFin-Member-2025</code>
          </div>
        </div>
      </div>
    </div>
  );
}