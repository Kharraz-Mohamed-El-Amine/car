import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Car, Lock, Mail, Loader2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const AdminLoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user, isAdmin, isLoading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  // Target path after login
  const getRedirectPath = (u: any) => {
    if (location.state?.from?.pathname) {
      return location.state.from.pathname;
    }
    return u?.role === 'admin' ? '/admin/dashboard' : '/admin/reservations';
  };

  // Redirect if already logged in - Correctly in useEffect
  useEffect(() => {
    if (user && !authLoading) {
      navigate(getRedirectPath(user), { replace: true });
    }
  }, [user, authLoading, navigate, location.state]);

  // Don't render the login form while session is being restored
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // If already logged in, the useEffect will handle it, but for extra safety return null here 
  // ONLY if we are sure navigation is triggered or in progress
  if (user) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isSignUp) {
        setError('Le mode inscription n\'est pas activé pour les administrateurs.');
        setIsLoading(false);
      } else {
        try {
          await login({ email, password });
          // TODO: Laravel - on success context will set user, redirect happens via (user && isAdmin) above
        } catch {
          setError(t('admin.login.invalidCredentials', 'Invalid credentials'));
        }
        setIsLoading(false);
        return;
      }
    } catch (err) {
      setError(t('admin.login.error', 'An error occurred. Please try again.'));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-gold flex items-center justify-center">
            <Car className="h-7 w-7 text-primary-foreground" />
          </div>
          <span className="text-2xl font-heading font-bold text-gold-gradient">
            RentaCar Admin
          </span>
        </div>

        {/* Login Card */}
        <div className="luxury-card p-8 rounded-2xl border border-border/50">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-heading font-bold mb-2">
              {isSignUp ? t('admin.login.createAccount', 'Create Account') : t('admin.login.title')}
            </h1>
            <p className="text-muted-foreground">
              {isSignUp
                ? t('admin.login.signUpSubtitle', 'Create your admin account')
                : t('admin.login.subtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                {error}
              </div>
            )}

            {isSignUp && (
              <div className="space-y-2">
                <Label>{t('admin.login.fullName', 'Full Name')}</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    className="pl-10 bg-dark-700 border-border"
                    required={isSignUp}
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>{t('admin.login.email')}</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="pl-10 bg-dark-700 border-border"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('admin.login.password')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 bg-dark-700 border-border"
                  required
                  disabled={isLoading}
                  minLength={6}
                />
              </div>
              {isSignUp && (
                <p className="text-xs text-muted-foreground">
                  {t('admin.login.passwordHint', 'Minimum 6 characters')}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-gradient-gold text-primary-foreground btn-gold-glow"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isSignUp
                    ? t('admin.login.creatingAccount', 'Creating account...')
                    : t('admin.login.signingIn', 'Signing in...')}
                </>
              ) : (
                isSignUp
                  ? t('admin.login.createAccountBtn', 'Create Account')
                  : t('admin.login.signIn')
              )}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError('');
              }}
              className="text-sm text-primary hover:underline"
              disabled={isLoading}
            >
              {isSignUp
                ? t('admin.login.haveAccount', 'Already have an account? Sign in')
                : t('admin.login.needAccount', "Don't have an account? Sign up")}
            </button>
            <p className="text-xs text-muted-foreground">
              {t('admin.login.secureAccess', 'Secure admin access only')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
