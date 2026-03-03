import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { Check, X, Eye, Loader2, CheckCircle, Ban, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import AdminLayout from '@/components/layout/AdminLayout';
import { useReservations, useUpdateReservationStatus } from '@/hooks/useReservations';
import { ReservationStatus } from '@/types';

const AdminReservationsPage = () => {
  const { t } = useTranslation();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data: reservations = [], isLoading } = useReservations(
    statusFilter !== 'all' ? { status: statusFilter } : {}
  );

  const updateStatusMutation = useUpdateReservationStatus();

  const handleStatusChange = (id: string, newStatus: ReservationStatus) => {
    updateStatusMutation.mutate({ id, status: newStatus });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
      confirmed: 'bg-green-500/10 text-green-500 border-green-500/20',
      active: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
      completed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
      cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
      refused: 'bg-red-500/10 text-red-500 border-red-500/20',
    };
    return (
      <Badge variant="outline" className={`${styles[status] || 'bg-slate-500/10 text-slate-500 border-slate-500/20'} capitalize`}>
        {t(`reservation.status.${status}`)}
      </Badge>
    );
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">{t('admin.reservations.title')}</h1>
            <p className="text-muted-foreground">{reservations.length} total reservations</p>
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] bg-dark-700">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              <SelectItem value="pending">{t('reservation.status.pending')}</SelectItem>
              <SelectItem value="confirmed">{t('reservation.status.confirmed')}</SelectItem>
              <SelectItem value="active">{t('reservation.status.active')}</SelectItem>
              <SelectItem value="completed">{t('reservation.status.completed')}</SelectItem>
              <SelectItem value="cancelled">{t('reservation.status.cancelled')}</SelectItem>
              <SelectItem value="refused">{t('reservation.status.refused')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Reservations Table */}
        <Card className="bg-dark-800 border-border/50">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-muted-foreground">Loading reservations...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead>{t('admin.reservations.customer')}</TableHead>
                      <TableHead>{t('admin.reservations.car')}</TableHead>
                      <TableHead>{t('admin.reservations.dates')}</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>{t('reservation.totalPrice')}</TableHead>
                      <TableHead>{t('admin.reservations.status')}</TableHead>
                      <TableHead className="text-right">{t('admin.reservations.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reservations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                          No reservations found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      reservations.map(reservation => (
                        <TableRow key={reservation.id} className="border-border">
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {reservation.customerName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {reservation.customerEmail}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {reservation.customerPhone}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {reservation.car?.image && (
                                <img
                                  src={reservation.car.image.startsWith('http')
                                    ? reservation.car.image
                                    : `http://127.0.0.1:8000/storage/${reservation.car.image.replace(/^\//, '').replace(/^storage\//, '')}`}
                                  alt={`${reservation.car.brand} ${reservation.car.model}`}
                                  className="w-12 h-8 rounded object-cover bg-dark-700"
                                />
                              )}
                              <div>
                                <div className="font-medium">
                                  {reservation.car?.brand} {reservation.car?.model}
                                </div>
                                <div className="text-xs text-muted-foreground">{reservation.car?.name}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{format(new Date(reservation.pickupDate), 'dd/MM/yyyy')}</div>
                              <div className="text-muted-foreground">
                                → {format(new Date(reservation.returnDate), 'dd/MM/yyyy')}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>{reservation.pickupLocation}</div>
                              {reservation.pickupLocation !== reservation.returnLocation && (
                                <div className="text-muted-foreground">
                                  → {reservation.returnLocation}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-primary">
                            {reservation.totalPrice.toLocaleString()} MAD
                          </TableCell>
                          <TableCell>{getStatusBadge(reservation.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {updateStatusMutation.isPending && updateStatusMutation.variables?.id === reservation.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end" className="bg-dark-800 border-border">
                                    {(reservation.status === 'pending') && (
                                      <>
                                        <DropdownMenuItem
                                          onClick={() => handleStatusChange(reservation.id, 'confirmed')}
                                          className="text-green-500 focus:text-green-500 focus:bg-green-500/10"
                                        >
                                          <CheckCircle className="mr-2 h-4 w-4" /> Confirmer
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => handleStatusChange(reservation.id, 'refused')}
                                          className="text-red-500 focus:text-red-500 focus:bg-red-500/10"
                                        >
                                          <Ban className="mr-2 h-4 w-4" /> Refuser
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => handleStatusChange(reservation.id, 'cancelled')}
                                          className="text-red-500 focus:text-red-500 focus:bg-red-500/10"
                                        >
                                          <X className="mr-2 h-4 w-4" /> Annuler
                                        </DropdownMenuItem>
                                      </>
                                    )}
                                    {(reservation.status === 'confirmed') && (
                                      <DropdownMenuItem
                                        onClick={() => handleStatusChange(reservation.id, 'active')}
                                        className="text-blue-500 focus:text-blue-500 focus:bg-blue-500/10"
                                      >
                                        <Clock className="mr-2 h-4 w-4" /> Démarrer la location
                                      </DropdownMenuItem>
                                    )}
                                    {(reservation.status === 'confirmed' || reservation.status === 'active') && (
                                      <>
                                        <DropdownMenuItem
                                          onClick={() => handleStatusChange(reservation.id, 'completed')}
                                          className="text-emerald-500 focus:text-emerald-500 focus:bg-emerald-500/10"
                                        >
                                          <CheckCircle className="mr-2 h-4 w-4" /> Terminer (Retour)
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => handleStatusChange(reservation.id, 'cancelled')}
                                          className="text-red-500 focus:text-red-500 focus:bg-red-500/10"
                                        >
                                          <Ban className="mr-2 h-4 w-4" /> Annuler
                                        </DropdownMenuItem>
                                      </>
                                    )}

                                  </DropdownMenuContent>
                                </DropdownMenu>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminReservationsPage;
