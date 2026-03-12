import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Car,
  Calendar,
  FileText,
  Wrench,
  FileCheck,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { cn } from '@/lib/utils';
import BrandMark from '@/components/branding/BrandMark';
import NotificationBell from '@/components/admin/NotificationBell';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.language === 'ar';
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const allNavItems = [
    { href: '/admin/dashboard', icon: LayoutDashboard, label: t('admin.nav.dashboard'), roles: ['admin'] },
    { href: '/admin/cars', icon: Car, label: t('admin.nav.cars'), roles: ['admin', 'staff'] },
    { href: '/admin/reservations', icon: Calendar, label: t('admin.nav.reservations'), roles: ['admin', 'staff'] },
    { href: '/admin/documents', icon: FileText, label: t('admin.nav.documents'), roles: ['admin', 'staff'] },
    { href: '/admin/maintenance', icon: Wrench, label: t('admin.nav.maintenance'), roles: ['admin', 'staff'] },
    { href: '/admin/contracts', icon: FileCheck, label: t('admin.nav.contracts'), roles: ['admin', 'staff'] },
    { href: '/admin/payments', icon: CreditCard, label: t('admin.nav.payments'), roles: ['admin'] },
    { href: '/admin/settings', icon: Settings, label: t('admin.nav.settings'), roles: ['admin'] },
  ];

  const navItems = allNavItems.filter(item => 
    !user || item.roles.includes(user.role)
  );

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background" dir={isRtl ? "rtl" : "ltr"}>
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-50 bg-dark-800 border-b border-border h-16 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-dark-700 transition-colors"
          >
            {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <BrandMark size="sm" showName={false} />
        </div>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <LanguageSwitcher variant="compact" />
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 z-40 h-screen w-64 bg-dark-800 border-border transition-transform duration-300',
          isRtl ? 'right-0 border-l' : 'left-0 border-r',
          'lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full' : '-translate-x-full')
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="hidden lg:flex items-center gap-3 p-6 border-b border-border">
            <BrandMark showName />
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto mt-16 lg:mt-0">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                  isActive(item.href)
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-muted-foreground hover:text-foreground hover:bg-dark-700'
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border space-y-3">
            <div className="hidden lg:block">
              <LanguageSwitcher />
            </div>
            <Button
              onClick={handleLogout}
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-destructive"
            >
              <LogOut className={cn("h-5 w-5", isRtl ? "ml-3" : "mr-3")} />
              {t('admin.nav.logout')}
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className={cn('min-h-screen pt-16 lg:pt-0', isRtl ? 'lg:pr-64' : 'lg:pl-64')}>
        {/* Desktop Top Bar */}
        <div className="hidden lg:flex items-center justify-end gap-4 p-4 border-b border-border bg-dark-800/50">
          <NotificationBell />
          <LanguageSwitcher variant="compact" />
        </div>
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
