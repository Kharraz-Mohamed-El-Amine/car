import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format, isToday, isThisWeek, isThisMonth } from 'date-fns';
import { DollarSign, CreditCard, Banknote, Search, Trash2, Pencil, Loader2, Printer } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import AdminLayout from '@/components/layout/AdminLayout';
import { useStore } from '@/stores/useStore';
import { useToast } from '@/hooks/use-toast';
import { paymentsApi } from '@/services/api';
import { Payment, PaymentMethod, PaymentStatus } from '@/types';

const paymentStatuses: PaymentStatus[] = ['pending', 'paid', 'partial', 'refunded'];
const paymentMethods: PaymentMethod[] = ['cash', 'card', 'transfer', 'not_set'];

const AdminPaymentsPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const {
    payments,
    reservations,
    cars,
    updatePayment,
    deletePayment,
    fetchPayments,
    fetchReservations,
    fetchCars,
  } = useStore();

  useEffect(() => {
    fetchPayments();
    fetchReservations();
    fetchCars();
  }, [fetchPayments, fetchReservations, fetchCars]);

  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatusId, setLoadingStatusId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    amount: 0,
    amountPaid: 0,
    method: 'cash' as PaymentMethod,
    status: 'pending' as PaymentStatus,
    reference: '',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      amount: 0,
      amountPaid: 0,
      method: 'cash',
      status: 'pending',
      reference: '',
      notes: '',
    });
    setFormErrors({});
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (formData.amount <= 0) {
      errors.amount = t('admin.payments.errors.amountRequired');
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEdit = (payment: Payment) => {
    setEditingPayment(payment);
    setFormData({
      amount: payment.amount,
      amountPaid: payment.amountPaid,
      method: payment.method,
      status: payment.status,
      reference: payment.reference || '',
      notes: payment.notes || '',
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!validateForm() || !editingPayment) return;

    setIsLoading(true);
    try {
      await paymentsApi.update(editingPayment.id, formData);

      const updates: Partial<Payment> = { ...formData };
      if (formData.status === 'paid' && editingPayment.status !== 'paid') {
        updates.paidAt = new Date().toISOString();
      }

      updatePayment(editingPayment.id, updates);
      toast({
        title: t('common.success'),
        description: t('admin.payments.updateSuccess'),
      });
      setIsDialogOpen(false);
      setEditingPayment(null);
      resetForm();
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.payments.saveFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle inline status change with API call
   * REAL functional status dropdown that updates state and prepares API payload
   */
  const handleStatusChange = async (id: string, newStatus: PaymentStatus) => {
    setLoadingStatusId(id);
    try {
      await paymentsApi.updateStatus(id, newStatus);

      const updates: Partial<Payment> = { status: newStatus };
      if (newStatus === 'paid') {
        updates.paidAt = new Date().toISOString();
      }

      updatePayment(id, updates);
      toast({
        title: t('common.success'),
        description: t('admin.payments.statusUpdated'),
      });
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.payments.statusUpdateFailed'),
        variant: 'destructive',
      });
    } finally {
      setLoadingStatusId(null);
    }
  };

  /**
   * Handle inline method change with API call
   */
  const handleMethodChange = async (id: string, newMethod: PaymentMethod) => {
    setLoadingStatusId(id);
    try {
      await paymentsApi.update(id, { method: newMethod });
      updatePayment(id, { method: newMethod });
      toast({
        title: t('common.success'),
        description: t('admin.payments.methodUpdated'),
      });
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.payments.methodUpdateFailed'),
        variant: 'destructive',
      });
    } finally {
      setLoadingStatusId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setIsLoading(true);
    try {
      await paymentsApi.delete(id);
      deletePayment(id);
      toast({
        title: t('common.success'),
        description: t('admin.payments.deleteSuccess'),
      });
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.payments.deleteFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPayments = payments.filter(payment => {
    const reservation = reservations.find(r => r.id === payment.reservationId);
    const matchesSearch =
      reservation?.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.reference?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || payment.method === methodFilter;
    return matchesSearch && matchesStatus && matchesMethod;
  });

  // COMPUTED REVENUE TOTALS - All dynamically calculated from payments list
  const { todayRevenue, weekRevenue, monthRevenue, pendingAmount, paidCount, pendingCount } = useMemo(() => {
    let today = 0;
    let week = 0;
    let month = 0;
    let pending = 0;
    let paidCnt = 0;
    let pendingCnt = 0;

    payments.forEach(payment => {
      // Only count paid payments for revenue
      if (payment.status === 'paid' && payment.paidAt) {
        const paidDate = new Date(payment.paidAt);

        if (isToday(paidDate)) {
          today += payment.amount;
        }
        if (isThisWeek(paidDate)) {
          week += payment.amount;
        }
        if (isThisMonth(paidDate)) {
          month += payment.amount;
        }
        paidCnt++;
      }

      // Count pending amounts
      if (payment.status === 'pending') {
        pending += payment.amount;
        pendingCnt++;
      }
    });

    return {
      todayRevenue: today,
      weekRevenue: week,
      monthRevenue: month,
      pendingAmount: pending,
      paidCount: paidCnt,
      pendingCount: pendingCnt,
    };
  }, [payments]);

  const getStatusVariant = (status: PaymentStatus) => {
    const styles = {
      pending: 'bg-warning/20 text-warning border-warning/30',
      paid: 'bg-success/20 text-success border-success/30',
      partial: 'bg-primary/20 text-primary border-primary/30',
      refunded: 'bg-muted text-muted-foreground border-muted',
    };
    return styles[status];
  };

  const getMethodIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'cash':
        return <Banknote className="h-4 w-4" />;
      case 'card':
        return <CreditCard className="h-4 w-4" />;
      case 'transfer':
        return <DollarSign className="h-4 w-4" />;
      case 'not_set':
        return <Search className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold">{t('admin.payments.title')}</h1>
          <p className="text-muted-foreground">{payments.length} {t('admin.payments.total')}</p>
        </div>

        {/* Revenue Cards - DYNAMICALLY COMPUTED */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{todayRevenue.toLocaleString()} MAD</p>
                <p className="text-sm text-muted-foreground">{t('admin.payments.today')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{weekRevenue.toLocaleString()} MAD</p>
                <p className="text-sm text-muted-foreground">{t('admin.payments.thisWeek')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{monthRevenue.toLocaleString()} MAD</p>
                <p className="text-sm text-muted-foreground">{t('admin.payments.thisMonth')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingAmount.toLocaleString()} MAD</p>
                <p className="text-sm text-muted-foreground">
                  {t('admin.payments.pending')} ({pendingCount})
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('common.search')}
              className="ps-10 bg-dark-700 border-border"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] bg-dark-700">
              <SelectValue placeholder={t('admin.payments.filterStatus')} />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              {paymentStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {t(`admin.payments.status.${status}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="w-[180px] bg-dark-700">
              <SelectValue placeholder={t('admin.payments.filterMethod')} />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              {paymentMethods.map((method) => (
                <SelectItem key={method} value={method}>
                  {t(`admin.payments.methods.${method}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Payments Table */}
        <Card className="bg-dark-800 border-border/50">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>{t('admin.reservations.customer')}</TableHead>
                    <TableHead>{t('admin.reservations.car')}</TableHead>
                    <TableHead>{t('admin.payments.amount')}</TableHead>
                    <TableHead>{t('admin.payments.method')}</TableHead>
                    <TableHead>{t('admin.payments.date')}</TableHead>
                    <TableHead>{t('admin.reservations.status')}</TableHead>
                    <TableHead>{t('admin.reservations.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.map((payment) => {
                    const reservation = reservations.find(r => r.id === payment.reservationId);
                    const car = reservation ? cars.find(c => c.id === reservation.carId) : null;
                    const isStatusLoading = loadingStatusId === payment.id;

                    return (
                      <TableRow key={payment.id} className="border-border">
                        <TableCell>
                          <div>
                            <div className="font-medium">{payment.customerName || reservation?.customerName || 'N/A'}</div>
                            <div className="text-sm text-muted-foreground">
                              {payment.customerPhone || reservation?.customerPhone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {payment.carBrand
                              ? `${payment.carBrand} ${payment.carModel}`
                              : car?.name || 'N/A'}
                          </span>
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="text-lg">
                            {payment.status === 'partial'
                              ? `${payment.amountPaid.toLocaleString()} / ${payment.amount.toLocaleString()}`
                              : payment.amount.toLocaleString()
                            } MAD
                          </div>
                          {payment.status === 'partial' && (
                            <div className="text-sm text-warning font-semibold">
                              Reste: {(payment.amount - payment.amountPaid).toLocaleString()} MAD
                            </div>
                          )}
                        </TableCell>

                        {/* FUNCTIONAL METHOD DROPDOWN */}
                        <TableCell>
                          <div className="relative">
                            {isStatusLoading ? (
                              <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                              </div>
                            ) : (
                              <Select
                                value={payment.method}
                                onValueChange={(value) => handleMethodChange(payment.id, value as PaymentMethod)}
                              >
                                <SelectTrigger className="w-[120px] h-8 bg-dark-700">
                                  <SelectValue>
                                    <div className="flex items-center gap-2">
                                      {getMethodIcon(payment.method)}
                                      <span className="capitalize">{t(`admin.payments.methods.${payment.method}`)}</span>
                                    </div>
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent className="bg-card">
                                  {paymentMethods.map((method) => (
                                    <SelectItem key={method} value={method}>
                                      <div className="flex items-center gap-2">
                                        {getMethodIcon(method)}
                                        <span>{t(`admin.payments.methods.${method}`)}</span>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          {payment.createdAt ? (
                            <div>
                              <div>{format(new Date(payment.createdAt), 'dd/MM/yyyy')}</div>
                              <div className="text-sm text-muted-foreground">
                                {format(new Date(payment.createdAt), 'HH:mm')}
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>

                        {/* FUNCTIONAL STATUS DROPDOWN */}
                        <TableCell>
                          <div className="relative">
                            {isStatusLoading ? (
                              <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span className="text-sm text-muted-foreground">{t('common.updating')}</span>
                              </div>
                            ) : (
                              <Select
                                value={payment.status}
                                onValueChange={(value) => handleStatusChange(payment.id, value as PaymentStatus)}
                              >
                                <SelectTrigger className={`w-[120px] h-8 ${getStatusVariant(payment.status)} border`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-card">
                                  {paymentStatuses.map((status) => (
                                    <SelectItem key={status} value={status}>
                                      {t(`admin.payments.status.${status}`)}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(payment)}
                              className="h-8 w-8"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => paymentsApi.downloadReceipt(payment.id)}
                              className="h-8 w-8 text-blue-500 hover:text-blue-600"
                              title="Générer Reçu"
                            >
                              <Printer className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-card border-border">
                                <AlertDialogHeader>
                                  <AlertDialogTitle>{t('admin.payments.deleteTitle')}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t('admin.payments.deleteDesc')}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(payment.id)}
                                    className="bg-destructive text-destructive-foreground"
                                  >
                                    {t('common.delete')}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                  {filteredPayments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        {t('admin.payments.noPayments')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingPayment(null);
            resetForm();
          }
        }}>
          <DialogContent className="bg-card border-border max-w-md">
            <DialogHeader>
              <DialogTitle>{t('admin.payments.edit')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{t('admin.payments.amount')} (MAD) *</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })}
                  className={`bg-dark-700 ${formErrors.amount ? 'border-destructive' : ''}`}
                />
                {formErrors.amount && <p className="text-sm text-destructive">{formErrors.amount}</p>}
              </div>

              {formData.status === 'partial' && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Montant versé (MAD)</Label>
                    <Input
                      type="number"
                      min="0"
                      max={formData.amount}
                      value={formData.amountPaid}
                      onChange={(e) => setFormData({ ...formData, amountPaid: parseInt(e.target.value) || 0 })}
                      className="bg-dark-700"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Reste à payer</Label>
                    <div className="h-10 flex items-center px-3 bg-dark-800 rounded-md border border-border text-warning font-bold">
                      {(formData.amount - formData.amountPaid).toLocaleString()} MAD
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>{t('admin.payments.method')}</Label>
                <Select
                  value={formData.method}
                  onValueChange={(v) => setFormData({ ...formData, method: v as PaymentMethod })}
                >
                  <SelectTrigger className="bg-dark-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    {paymentMethods.map((method) => (
                      <SelectItem key={method} value={method}>
                        <div className="flex items-center gap-2">
                          {getMethodIcon(method)}
                          <span>{t(`admin.payments.methods.${method}`)}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t('admin.reservations.status')}</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => setFormData({ ...formData, status: v as PaymentStatus })}
                >
                  <SelectTrigger className="bg-dark-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    {paymentStatuses.map((status) => (
                      <SelectItem key={status} value={status}>
                        {t(`admin.payments.status.${status}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{t('admin.payments.reference')}</Label>
                <Input
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  className="bg-dark-700"
                  placeholder={t('admin.payments.referencePlaceholder')}
                />
              </div>

              <div className="space-y-2">
                <Label>{t('admin.payments.notes')}</Label>
                <Input
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="bg-dark-700"
                />
              </div>

              <Button
                onClick={handleSave}
                className="w-full bg-gradient-gold text-primary-foreground"
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
                {t('common.save')}
              </Button>

              {/* API Ready Notice */}
              <p className="text-xs text-muted-foreground text-center">
                {t('admin.apiNotice')}
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminPaymentsPage;
