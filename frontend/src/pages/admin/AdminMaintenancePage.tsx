import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { Plus, Wrench, Trash2, Pencil, Search, DollarSign, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  DialogTrigger,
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
import { maintenanceApi } from '@/services/api';
import { MaintenanceRecord, MaintenanceType, MaintenanceStatus } from '@/types';

const maintenanceTypes: MaintenanceType[] = [
  'oil_change', 'tire_rotation', 'brake_service', 'general_service', 'repair', 'inspection', 'other'
];

const maintenanceStatuses: MaintenanceStatus[] = ['scheduled', 'in_progress', 'completed', 'cancelled'];

const AdminMaintenancePage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { maintenanceRecords, cars, addMaintenance, updateMaintenance, deleteMaintenance, fetchCars } = useStore();

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MaintenanceRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatusId, setLoadingStatusId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    carId: '',
    type: 'general_service' as MaintenanceType,
    description: '',
    cost: 0,
    mileageAtService: 0,
    scheduledDate: new Date().toISOString().split('T')[0],
    status: 'scheduled' as MaintenanceStatus,
    vendor: '',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      carId: '',
      type: 'general_service',
      description: '',
      cost: 0,
      mileageAtService: 0,
      scheduledDate: new Date().toISOString().split('T')[0],
      status: 'scheduled',
      vendor: '',
      notes: '',
    });
    setEditingRecord(null);
    setFormErrors({});
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.carId) {
      errors.carId = t('admin.maintenance.errors.carRequired');
    }
    if (!formData.description.trim()) {
      errors.description = t('admin.maintenance.errors.descriptionRequired');
    }
    if (formData.cost < 0) {
      errors.cost = t('admin.maintenance.errors.costInvalid');
    }
    if (!formData.scheduledDate) {
      errors.scheduledDate = t('admin.maintenance.errors.dateRequired');
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEdit = (record: MaintenanceRecord) => {
    setEditingRecord(record);
    setFormData({
      carId: record.carId,
      type: record.type,
      description: record.description,
      cost: record.cost,
      mileageAtService: record.mileageAtService || 0,
      scheduledDate: record.scheduledDate,
      status: record.status,
      vendor: record.vendor || '',
      notes: record.notes || '',
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      if (editingRecord) {
        // API call for update
        await maintenanceApi.update(editingRecord.id, formData);
        updateMaintenance(editingRecord.id, formData);
        toast({
          title: t('common.success'),
          description: t('admin.maintenance.updateSuccess'),
        });
      } else {
        // API call for create
        const newRecord = await maintenanceApi.create(formData);
        addMaintenance({ ...newRecord, carId: String(newRecord.carId) });
        toast({
          title: t('common.success'),
          description: t('admin.maintenance.createSuccess'),
        });
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.maintenance.saveFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle inline status change with API call
   * This is the REAL functional status dropdown
   */
  const handleStatusChange = async (id: string, newStatus: MaintenanceStatus) => {
    setLoadingStatusId(id);
    try {
      // API call to update status
      await maintenanceApi.updateStatus(id, newStatus);

      // Update local state
      const updates: Partial<MaintenanceRecord> = { status: newStatus };
      if (newStatus === 'completed') {
        updates.completedDate = new Date().toISOString().split('T')[0];
      }
      updateMaintenance(id, updates);

      toast({
        title: t('common.success'),
        description: t('admin.maintenance.statusUpdated'),
      });
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.maintenance.statusUpdateFailed'),
        variant: 'destructive',
      });
    } finally {
      setLoadingStatusId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setIsLoading(true);
    try {
      await maintenanceApi.delete(id);
      deleteMaintenance(id);
      toast({
        title: t('common.success'),
        description: t('admin.maintenance.deleteSuccess'),
      });
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.maintenance.deleteFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRecords = maintenanceRecords.filter(record => {
    const car = cars.find(c => c.id === record.carId);
    const matchesSearch =
      record.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // COMPUTED VALUES - All dynamically calculated from records
  const totalCost = maintenanceRecords
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => sum + r.cost, 0);

  const scheduledCount = maintenanceRecords.filter(r => r.status === 'scheduled').length;
  const inProgressCount = maintenanceRecords.filter(r => r.status === 'in_progress').length;
  const completedCount = maintenanceRecords.filter(r => r.status === 'completed').length;

  const getStatusVariant = (status: MaintenanceStatus) => {
    const styles = {
      scheduled: 'bg-primary/20 text-primary border-primary/30',
      in_progress: 'bg-warning/20 text-warning border-warning/30',
      completed: 'bg-success/20 text-success border-success/30',
      cancelled: 'bg-muted text-muted-foreground border-muted',
    };
    return styles[status];
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">{t('admin.maintenance.title')}</h1>
            <p className="text-muted-foreground">{maintenanceRecords.length} {t('admin.maintenance.total')}</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-gold text-primary-foreground">
                <Plus className="h-5 w-5 me-2" />
                {t('admin.maintenance.add')}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingRecord ? t('admin.maintenance.edit') : t('admin.maintenance.add')}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* Car Selection */}
                <div className="space-y-2">
                  <Label>{t('admin.maintenance.car')} *</Label>
                  <Select
                    value={formData.carId}
                    onValueChange={(v) => setFormData({ ...formData, carId: v })}
                  >
                    <SelectTrigger className={`bg-dark-700 ${formErrors.carId ? 'border-destructive' : ''}`}>
                      <SelectValue placeholder={t('admin.maintenance.selectCar')} />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      {cars.map((car) => (
                        <SelectItem key={car.id} value={String(car.id)}>
                          {car.brand} {car.model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formErrors.carId && <p className="text-sm text-destructive">{formErrors.carId}</p>}
                </div>

                {/* Type Selection */}
                <div className="space-y-2">
                  <Label>{t('admin.maintenance.type')}</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) => setFormData({ ...formData, type: v as MaintenanceType })}
                  >
                    <SelectTrigger className="bg-dark-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      {maintenanceTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {t(`admin.maintenance.types.${type}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label>{t('admin.maintenance.description')} *</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className={`bg-dark-700 ${formErrors.description ? 'border-destructive' : ''}`}
                    rows={3}
                  />
                  {formErrors.description && <p className="text-sm text-destructive">{formErrors.description}</p>}
                </div>

                {/* Cost & Mileage */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.maintenance.cost')}</Label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: parseInt(e.target.value) || 0 })}
                      className={`bg-dark-700 ${formErrors.cost ? 'border-destructive' : ''}`}
                    />
                    {formErrors.cost && <p className="text-sm text-destructive">{formErrors.cost}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.maintenance.mileage')}</Label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.mileageAtService}
                      onChange={(e) => setFormData({ ...formData, mileageAtService: parseInt(e.target.value) || 0 })}
                      className="bg-dark-700"
                    />
                  </div>
                </div>

                {/* Date & Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.maintenance.scheduledDate')} *</Label>
                    <Input
                      type="date"
                      value={formData.scheduledDate}
                      onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                      className={`bg-dark-700 ${formErrors.scheduledDate ? 'border-destructive' : ''}`}
                    />
                    {formErrors.scheduledDate && <p className="text-sm text-destructive">{formErrors.scheduledDate}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.reservations.status')}</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(v) => setFormData({ ...formData, status: v as MaintenanceStatus })}
                    >
                      <SelectTrigger className="bg-dark-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        {maintenanceStatuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {t(`admin.maintenance.status.${status}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Vendor */}
                <div className="space-y-2">
                  <Label>{t('admin.maintenance.vendor')}</Label>
                  <Input
                    value={formData.vendor}
                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                    className="bg-dark-700"
                    placeholder={t('admin.maintenance.vendorPlaceholder')}
                  />
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label>{t('admin.maintenance.notes')}</Label>
                  <Input
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="bg-dark-700"
                  />
                </div>

                {/* Submit Button */}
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

        {/* Stats Cards - DYNAMICALLY COMPUTED */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Wrench className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{scheduledCount}</p>
                <p className="text-sm text-muted-foreground">{t('admin.maintenance.scheduled')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Wrench className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{inProgressCount}</p>
                <p className="text-sm text-muted-foreground">{t('admin.maintenance.inProgress')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <Wrench className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedCount}</p>
                <p className="text-sm text-muted-foreground">{t('admin.maintenance.completed')}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-dark-800 border-border/50">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalCost.toLocaleString()} MAD</p>
                <p className="text-sm text-muted-foreground">{t('admin.maintenance.totalCost')}</p>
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
              <SelectValue placeholder={t('admin.maintenance.filterStatus')} />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              {maintenanceStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {t(`admin.maintenance.status.${status}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Maintenance Table */}
        <Card className="bg-dark-800 border-border/50">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>{t('admin.maintenance.car')}</TableHead>
                    <TableHead>{t('admin.maintenance.type')}</TableHead>
                    <TableHead>{t('admin.maintenance.description')}</TableHead>
                    <TableHead>{t('admin.maintenance.scheduledDate')}</TableHead>
                    <TableHead>{t('admin.maintenance.cost')}</TableHead>
                    <TableHead>{t('admin.reservations.status')}</TableHead>
                    <TableHead>{t('admin.reservations.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => {
                    const car = cars.find((c) => String(c.id) === String(record.carId));
                    const isStatusLoading = loadingStatusId === record.id;

                    return (
                      <TableRow key={record.id} className="border-border">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {car && (
                              <img
                                src={car.image?.startsWith('http')
                                  ? car.image
                                  : `http://127.0.0.1:8000/storage/${car.image?.replace(/^\//, '').replace(/^storage\//, '')}`}
                                alt={`${car.brand} ${car.model}`}
                                className="w-12 h-8 rounded object-cover bg-dark-700"
                              />
                            )}
                            <span className="font-medium">
                              {car ? (car.brand ? `${car.brand} ${car.model}` : car.name) : 'N/A'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {t(`admin.maintenance.types.${record.type}`)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-[200px] truncate">{record.description}</div>
                          {record.vendor && (
                            <div className="text-sm text-muted-foreground">{record.vendor}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div>{format(new Date(record.scheduledDate), 'dd/MM/yyyy')}</div>
                          {record.completedDate && (
                            <div className="text-sm text-muted-foreground">
                              ✓ {format(new Date(record.completedDate), 'dd/MM/yyyy')}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">
                          {Number(record.cost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {t('common.currency')}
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
                                value={record.status}
                                onValueChange={(value) => handleStatusChange(record.id, value as MaintenanceStatus)}
                              >
                                <SelectTrigger className={`w-[140px] h-8 ${getStatusVariant(record.status)} border`}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-card">
                                  {maintenanceStatuses.map((status) => (
                                    <SelectItem key={status} value={status}>
                                      <span className="flex items-center gap-2">
                                        {t(`admin.maintenance.status.${status}`)}
                                      </span>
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
                              onClick={() => handleEdit(record)}
                              className="h-8 w-8"
                            >
                              <Pencil className="h-4 w-4" />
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
                                  <AlertDialogTitle>{t('admin.maintenance.deleteTitle')}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t('admin.maintenance.deleteDesc')}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(record.id)}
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

                  {filteredRecords.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        {t('admin.maintenance.noRecords')}
                      </TableCell>
                    </TableRow>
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

export default AdminMaintenancePage;
