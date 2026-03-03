import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Trash2, Search, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import AdminLayout from '@/components/layout/AdminLayout';
import FileUpload from '@/components/ui/FileUpload';
import { useCars, useCreateCar, useUpdateCar, useDeleteCar } from '@/hooks/useCars';
import { Car } from '@/types';

interface CarFormData {
  name: string;
  brand: string;
  model: string;
  year: number;
  pricePerDay: number;
  transmission: 'automatic' | 'manual';
  fuelType: 'petrol' | 'diesel' | 'hybrid' | 'electric';
  seats: number;
  doors: number;
  luggage: number;
  hasAC: boolean;
  available: boolean;
  licensePlate: string;
  vin: string;
  images: File[];
  imagePreview: string;
}

const defaultFormData: CarFormData = {
  name: '',
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  pricePerDay: 0,
  transmission: 'manual',
  fuelType: 'petrol',
  seats: 5,
  doors: 5,
  luggage: 2,
  hasAC: true,
  available: true,
  licensePlate: '',
  vin: '',
  images: [],
  imagePreview: '',
};

/**
 * Admin Cars Page - API Ready
 * 
 * All CRUD operations are prepared for Laravel API integration.
 * File uploads use real file handling (not URL inputs).
 * 
 * API Endpoints (Laravel):
 * - GET /api/admin/cars - List all cars
 * - POST /api/admin/cars - Create car
 * - PUT /api/admin/cars/:id - Update car
 * - DELETE /api/admin/cars/:id - Delete car
 * - POST /api/admin/cars/:id/images - Upload car images
 */
const AdminCarsPage = () => {
  const { t } = useTranslation();
  const { data: cars = [], isLoading: isFetching } = useCars();
  const createCar = useCreateCar();
  const updateCar = useUpdateCar();
  const deleteCar = useDeleteCar();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [formData, setFormData] = useState<CarFormData>(defaultFormData);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filteredCars = cars.filter(
    car =>
      (car.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (car.brand || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.brand.trim()) errors.brand = 'Brand is required';
    if (!formData.model.trim()) errors.model = 'Model is required';
    if (!formData.name.trim()) errors.name = 'Car name is required';
    if (!formData.licensePlate.trim()) errors.licensePlate = 'License plate is required';
    if (!formData.vin.trim()) errors.vin = 'VIN is required';
    if (formData.pricePerDay <= 0) errors.pricePerDay = 'Price must be greater than 0';
    if (formData.year < 1990 || formData.year > new Date().getFullYear() + 1) {
      errors.year = 'Invalid year';
    }
    if (!editingCar && formData.images.length === 0 && !formData.imagePreview) {
      errors.images = 'At least one image is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEdit = (car: Car) => {
    setEditingCar(car);
    setFormData({
      name: car.name,
      brand: car.brand,
      model: car.model,
      year: car.year,
      pricePerDay: car.pricePerDay,
      transmission: car.transmission,
      fuelType: car.fuelType,
      seats: car.seats,
      doors: car.doors,
      luggage: car.luggage,
      hasAC: car.hasAC,
      available: car.available,
      licensePlate: car.licensePlate || '',
      vin: car.vin || '',
      images: [],
      imagePreview: car.image,
    });
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const handleDelete = async (carId: string) => {
    if (!confirm(t('common.confirmDelete', 'Êtes-vous sûr de vouloir supprimer ce véhicule ?'))) return;
    deleteCar.mutate(carId);
  };

  const handleImageUpload = useCallback((files: File[]) => {
    if (files.length > 0) {
      const preview = URL.createObjectURL(files[0]);
      setFormData(prev => ({
        ...prev,
        images: files,
        imagePreview: preview,
      }));
      // Clear image error if exists
      setFormErrors(prev => {
        const { images, ...rest } = prev;
        return rest;
      });
    }
  }, []);

  /**
   * Create or Update Car - API Ready
   * This will persist once Laravel backend is connected.
   */
  const handleSave = async () => {
    if (!validateForm()) return;

    const data = new FormData();
    data.append('name', formData.name);
    data.append('brand', formData.brand);
    data.append('model', formData.model);
    data.append('year', String(formData.year));
    data.append('price_per_day', String(formData.pricePerDay));
    data.append('transmission', formData.transmission);
    data.append('fuel_type', formData.fuelType);
    data.append('seats', String(formData.seats));
    data.append('doors', String(formData.doors));
    data.append('luggage', String(formData.luggage));
    data.append('has_ac', formData.hasAC ? '1' : '0');
    data.append('available', formData.available ? '1' : '0');
    data.append('license_plate', formData.licensePlate);
    data.append('vin', formData.vin);

    if (formData.images.length > 0) {
      data.append('image', formData.images[0]);
    }

    if (editingCar) {
      updateCar.mutate({ id: editingCar.id, formData: data }, {
        onSuccess: () => {
          setIsDialogOpen(false);
          setEditingCar(null);
          setFormData(defaultFormData);
        }
      });
    } else {
      createCar.mutate(data, {
        onSuccess: () => {
          setIsDialogOpen(false);
          setFormData(defaultFormData);
        }
      });
    }
  };

  const openAddDialog = () => {
    setEditingCar(null);
    setFormData(defaultFormData);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">{t('admin.cars.title')}</h1>
            <p className="text-muted-foreground">
              {cars.length} cars in fleet
              <span className="ml-2 text-xs text-primary/60">• Ready for Laravel API</span>
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-primary hover:bg-primary-dark text-primary-foreground"
                onClick={openAddDialog}
              >
                <Plus className="h-5 w-5 mr-2" />
                {t('admin.cars.addCar')}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-heading">
                  {editingCar ? t('admin.cars.editCar') : t('admin.cars.addCar')}
                </DialogTitle>
                <DialogDescription>
                  Ready for Laravel API integration
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">
                {/* Car Images Upload */}
                <div className="space-y-2">
                  <Label className="text-base font-medium">{t('admin.cars.uploadImage')}</Label>

                  {formData.imagePreview && (
                    <div className="relative w-full h-48 rounded-xl overflow-hidden bg-dark-700 mb-4">
                      <img
                        src={formData.imagePreview?.startsWith('http') || formData.imagePreview?.startsWith('blob') ? formData.imagePreview : `http://127.0.0.1:8000${formData.imagePreview}`}
                        alt="Car preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <FileUpload
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    maxSize={5}
                    onFilesChange={handleImageUpload}
                    description="Upload car photos (PNG, JPG, WEBP up to 5MB each)"
                  />
                  {formErrors.images && (
                    <p className="text-sm text-destructive">{formErrors.images}</p>
                  )}
                </div>

                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.cars.brand')}</Label>
                    <Input
                      value={formData.brand}
                      onChange={e => setFormData({ ...formData, brand: e.target.value })}
                      className={`bg-dark-700 ${formErrors.brand ? 'border-destructive' : ''}`}
                      placeholder="e.g., Toyota"
                    />
                    {formErrors.brand && (
                      <p className="text-xs text-destructive">{formErrors.brand}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.cars.model')}</Label>
                    <Input
                      value={formData.model}
                      onChange={e => setFormData({ ...formData, model: e.target.value })}
                      className={`bg-dark-700 ${formErrors.model ? 'border-destructive' : ''}`}
                      placeholder="e.g., Corolla"
                    />
                    {formErrors.model && (
                      <p className="text-xs text-destructive">{formErrors.model}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Plaque d'immatriculation</Label>
                    <Input
                      value={formData.licensePlate}
                      onChange={e => setFormData({ ...formData, licensePlate: e.target.value })}
                      className={`bg-dark-700 ${formErrors.licensePlate ? 'border-destructive' : ''}`}
                      placeholder="e.g., 12345-A-1"
                    />
                    {formErrors.licensePlate && (
                      <p className="text-xs text-destructive">{formErrors.licensePlate}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>VIN (Numéro de série)</Label>
                    <Input
                      value={formData.vin}
                      onChange={e => setFormData({ ...formData, vin: e.target.value })}
                      className={`bg-dark-700 ${formErrors.vin ? 'border-destructive' : ''}`}
                      placeholder="e.g., ABC123456789"
                    />
                    {formErrors.vin && (
                      <p className="text-xs text-destructive">{formErrors.vin}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>{t('admin.cars.carName')}</Label>
                  <Input
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className={`bg-dark-700 ${formErrors.name ? 'border-destructive' : ''}`}
                    placeholder="e.g., Toyota Corolla 2024"
                  />
                  {formErrors.name && (
                    <p className="text-xs text-destructive">{formErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.cars.year')}</Label>
                    <Input
                      type="number"
                      value={formData.year}
                      onChange={e => setFormData({ ...formData, year: parseInt(e.target.value) || 2024 })}
                      className={`bg-dark-700 ${formErrors.year ? 'border-destructive' : ''}`}
                      min={1990}
                      max={new Date().getFullYear() + 1}
                    />
                    {formErrors.year && (
                      <p className="text-xs text-destructive">{formErrors.year}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.cars.pricePerDay')} (MAD)</Label>
                    <Input
                      type="number"
                      value={formData.pricePerDay}
                      onChange={e => setFormData({ ...formData, pricePerDay: parseInt(e.target.value) || 0 })}
                      className={`bg-dark-700 ${formErrors.pricePerDay ? 'border-destructive' : ''}`}
                      min={0}
                    />
                    {formErrors.pricePerDay && (
                      <p className="text-xs text-destructive">{formErrors.pricePerDay}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.cars.transmission')}</Label>
                    <Select
                      value={formData.transmission}
                      onValueChange={v => setFormData({ ...formData, transmission: v as 'automatic' | 'manual' })}
                    >
                      <SelectTrigger className="bg-dark-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        <SelectItem value="automatic">{t('cars.filters.automatic')}</SelectItem>
                        <SelectItem value="manual">{t('cars.filters.manual')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.cars.fuelType')}</Label>
                    <Select
                      value={formData.fuelType}
                      onValueChange={v => setFormData({ ...formData, fuelType: v as any })}
                    >
                      <SelectTrigger className="bg-dark-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        <SelectItem value="petrol">{t('cars.filters.petrol')}</SelectItem>
                        <SelectItem value="diesel">{t('cars.filters.diesel')}</SelectItem>
                        <SelectItem value="hybrid">{t('cars.filters.hybrid')}</SelectItem>
                        <SelectItem value="electric">{t('cars.filters.electric')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.cars.seats')}</Label>
                    <Input
                      type="number"
                      value={formData.seats}
                      onChange={e => setFormData({ ...formData, seats: parseInt(e.target.value) || 5 })}
                      className="bg-dark-700"
                      min={2}
                      max={9}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Doors</Label>
                    <Input
                      type="number"
                      value={formData.doors}
                      onChange={e => setFormData({ ...formData, doors: parseInt(e.target.value) || 5 })}
                      className="bg-dark-700"
                      min={2}
                      max={5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Luggage</Label>
                    <Input
                      type="number"
                      value={formData.luggage}
                      onChange={e => setFormData({ ...formData, luggage: parseInt(e.target.value) || 2 })}
                      className="bg-dark-700"
                      min={0}
                      max={5}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-dark-700/50">
                  <div>
                    <Label className="text-base">{t('admin.cars.availability')}</Label>
                    <p className="text-sm text-muted-foreground">Make this car available for booking</p>
                  </div>
                  <Switch
                    checked={formData.available}
                    onCheckedChange={checked => setFormData({ ...formData, available: checked })}
                  />
                </div>

                <Button
                  onClick={handleSave}
                  disabled={createCar.isPending || updateCar.isPending}
                  className="w-full bg-primary hover:bg-primary-dark text-primary-foreground h-12"
                >
                  {(createCar.isPending || updateCar.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {createCar.isPending || updateCar.isPending ? t('common.saving', 'Enregistrement...') : t('common.save')}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('common.search')}
            className="pl-10 bg-dark-700 border-border"
          />
        </div>

        {/* Cars Table */}
        <Card className="bg-dark-800 border-border/50">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>Car</TableHead>
                    <TableHead>{t('admin.cars.year')}</TableHead>
                    <TableHead>{t('admin.cars.pricePerDay')}</TableHead>
                    <TableHead>{t('admin.cars.transmission')}</TableHead>
                    <TableHead>{t('admin.cars.availability')}</TableHead>
                    <TableHead>{t('admin.reservations.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCars.map(car => (
                    <TableRow key={car.id} className="border-border">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img
                            src={car.image?.startsWith('http') ? car.image : `http://127.0.0.1:8000${car.image}`}
                            alt={car.name}
                            className="w-16 h-10 rounded-lg object-cover bg-dark-700"
                          />
                          <div>
                            <div className="font-medium">{car.name}</div>
                            <div className="text-sm text-muted-foreground">{car.brand}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{car.year}</TableCell>
                      <TableCell>{car.pricePerDay} MAD</TableCell>
                      <TableCell>
                        <span className="text-sm capitalize">
                          {car.transmission === 'automatic' ? t('cars.filters.automatic') : t('cars.filters.manual')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={car.available}
                          onCheckedChange={(checked) => {
                            const data = new FormData();
                            data.append('available', checked ? '1' : '0');
                            updateCar.mutate({ id: car.id, formData: data });
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(car)}
                            className="h-8 w-8"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(car.id)}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminCarsPage;
