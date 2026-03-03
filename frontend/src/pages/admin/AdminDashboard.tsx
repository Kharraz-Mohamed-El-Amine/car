import { useTranslation } from 'react-i18next';
import {
  Car,
  Calendar,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import AdminLayout from '@/components/layout/AdminLayout';
import { format } from 'date-fns';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { Loader2 } from 'lucide-react';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const { data: statsData, isLoading, error } = useDashboardStats();

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground">{t('common.loading', 'Chargement des statistiques...')}</p>
        </div>
      </AdminLayout>
    );
  }

  if (error || !statsData) {
    return (
      <AdminLayout>
        <div className="p-8 text-center text-destructive bg-destructive/10 rounded-xl border border-destructive/20">
          {t('common.error', 'Une erreur est survenue lors de la récupération des données.')}
        </div>
      </AdminLayout>
    );
  }

  const { totalCars, activeReservations, monthlyRevenue, upcomingReservations } = statsData;

  const stats = [
    {
      title: t('admin.dashboard.totalCars'),
      value: totalCars,
      icon: Car,
      trend: '+0', // Mock trend for now
      trendUp: true,
    },
    {
      title: t('admin.dashboard.availableCars'),
      value: totalCars - activeReservations, // Calculated
      icon: Car,
      trend: `${Math.round(((totalCars - activeReservations) / (totalCars || 1)) * 100)}%`,
      trendUp: true,
    },
    {
      title: t('admin.dashboard.activeReservations', 'Réservations Actives'),
      value: activeReservations,
      icon: Calendar,
      trend: '+0',
      trendUp: true,
    },
    {
      title: t('admin.dashboard.revenue'),
      value: `${monthlyRevenue.toLocaleString()} MAD`,
      icon: DollarSign,
      trend: '+0%',
      trendUp: true,
    },
  ];

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'badge-pending',
      confirmed: 'badge-confirmed',
      refused: 'badge-unavailable',
      completed: 'bg-muted text-muted-foreground',
    };
    return <Badge className={styles[status] || ''}>{t(`reservation.status.${status}`)}</Badge>;
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold">{t('admin.dashboard.title')}</h1>
          <p className="text-muted-foreground">{t('admin.dashboard.welcome')}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {stats.map((stat, index) => (
            <Card
              key={stat.title}
              className="bg-dark-800 border-border/50 hover:border-primary/30 transition-colors animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div className="text-2xl lg:text-3xl font-bold">{stat.value}</div>
                  <div className={`flex items-center text-sm ${stat.trendUp ? 'text-success' : 'text-destructive'}`}>
                    {stat.trendUp ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4" />
                    )}
                    {stat.trend}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Reservations */}
        <Card className="bg-dark-800 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-heading">
              {t('admin.dashboard.recentReservations')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>{t('admin.reservations.customer')}</TableHead>
                    <TableHead>{t('admin.reservations.car')}</TableHead>
                    <TableHead>{t('admin.reservations.dates')}</TableHead>
                    <TableHead>{t('reservation.totalPrice')}</TableHead>
                    <TableHead>{t('admin.reservations.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {upcomingReservations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        {t('admin.dashboard.noUpcoming', 'Aucune réservation à venir')}
                      </TableCell>
                    </TableRow>
                  ) : (
                    upcomingReservations.map((reservation) => (
                      <TableRow key={reservation.id} className="border-border">
                        <TableCell>
                          <div>
                            <div className="font-medium">{reservation.customerName}</div>
                            <div className="text-sm text-muted-foreground">
                              {reservation.customerEmail}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{reservation.car?.name || reservation.car?.brand || 'N/A'}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {format(new Date(reservation.pickupDate), 'dd/MM/yyyy')}
                            <span className="text-muted-foreground"> → </span>
                            {format(new Date(reservation.returnDate), 'dd/MM/yyyy')}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {reservation.totalPrice.toLocaleString()} MAD
                        </TableCell>
                        <TableCell>{getStatusBadge(reservation.status)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
