import { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Pencil, Trash2, Search, Loader2, X, AlertTriangle } from 'lucide-react';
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
};

/**
 * Admin Cars Page — Multi-Image Cumulative Management
 *
 * State description:
 *   existingImages   → full URLs of images already on the server
 *   imagesToDelete   → subset of existingImages URLs marked for removal
 *   newFiles         → File objects picked by the user (to be uploaded)
 *   newPreviews      → Blob URLs for previewing newFiles before upload
 *
 * On submit (edit mode):
 *   FormData sends images[]         for each new file
 *   FormData sends deleted_images[] for each URL the user marked for deletion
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

  // ── Image state ────────────────────────────────────────────────────────────
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);

  // ── Derived count for the "min 1 image" guard ──────────────────────────────
  const visibleExisting = existingImages.filter(url => !imagesToDelete.includes(url));
  const totalImages = visibleExisting.length + newFiles.length;

  // ── Helpers ────────────────────────────────────────────────────────────────
  const toAbsolute = (src: string) =>
    src?.startsWith('http') || src?.startsWith('blob') ? src : `http://127.0.0.1:8000${src}`;

  const resetImageState = () => {
    newPreviews.forEach(URL.revokeObjectURL);
    setExistingImages([]);
    setImagesToDelete([]);
    setNewFiles([]);
    setNewPreviews([]);
  };

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filteredCars = cars.filter(
    car =>
      (car.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (car.brand || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── Validation ─────────────────────────────────────────────────────────────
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
    if (!editingCar && newFiles.length === 0 && existingImages.length === 0) {
      errors.images = 'At least one image is required';
    }
    if (totalImages === 0) {
      errors.images = 'Une voiture doit conserver au moins une photo.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ── Toggle deletion mark on an existing image ──────────────────────────────
  const toggleDeleteExisting = (url: string) => {
    setImagesToDelete(prev => {
      const isMarked = prev.includes(url);

      // Prevent marking if only 1 image would remain and this is not yet marked
      if (!isMarked && totalImages <= 1) return prev;

      return isMarked
        ? prev.filter(u => u !== url)   // unmark
        : [...prev, url];               // mark for deletion
    });
  };

  // ── Remove a newly added file before upload ────────────────────────────────
  const removeNewFile = (idx: number) => {
    URL.revokeObjectURL(newPreviews[idx]);
    setNewFiles(prev => prev.filter((_, i) => i !== idx));
    setNewPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  // ── File picker ────────────────────────────────────────────────────────────
  const handleImageUpload = useCallback((files: File[]) => {
    if (files.length === 0) return;
    newPreviews.forEach(URL.revokeObjectURL);
    const previews = files.map(f => URL.createObjectURL(f));
    setNewFiles(files);
    setNewPreviews(previews);
    setFormErrors(prev => { const { images, ...rest } = prev; return rest; });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Dialog openers ─────────────────────────────────────────────────────────
  const openAddDialog = () => {
    setEditingCar(null);
    setFormData(defaultFormData);
    setFormErrors({});
    resetImageState();
    setIsDialogOpen(true);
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
    });
    setFormErrors({});
    setImagesToDelete([]);
    setNewFiles([]);
    setNewPreviews([]);
    // Populate existing images from the car object
    const existing: string[] = [];
    if (car.image) existing.push(car.image);
    if (car.images) existing.push(...car.images.filter(img => img !== car.image));
    setExistingImages(existing);
    setIsDialogOpen(true);
  };

  const handleDelete = async (carId: string) => {
    if (!confirm(t('common.confirmDelete', 'Êtes-vous sûr de vouloir supprimer ce véhicule ?'))) return;
    deleteCar.mutate(carId);
  };

  // ── Save ───────────────────────────────────────────────────────────────────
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

    // New images → always in images[] (backend decides on primary logic)
    newFiles.forEach(file => data.append('images[]', file));

    // URLs to delete (only relevant on edit)
    if (editingCar) {
      imagesToDelete.forEach(url => data.append('deleted_images[]', url));
    }

    const onSuccess = () => {
      setIsDialogOpen(false);
      setEditingCar(null);
      setFormData(defaultFormData);
      resetImageState();
    };

    if (editingCar) {
      updateCar.mutate({ id: editingCar.id, formData: data }, { onSuccess });
    } else {
      createCar.mutate(data, { onSuccess });
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">{t('admin.cars.title')}</h1>
            <p className="text-muted-foreground">
              {cars.length} cars in fleet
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
                
              </DialogHeader>

              <div className="space-y-6 py-4">

                {/* ── Image Management Section ────────────────────────────── */}
                <div className="space-y-3">
                  <Label className="text-base font-medium">{t('admin.cars.uploadImage')}</Label>

                  {/* Existing images (server-side) */}
                  {existingImages.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {t('admin.cars.currentImages', 'Images actuelles')}
                        {imagesToDelete.length > 0 && (
                          <span className="ml-2 text-destructive font-medium">
                            · {imagesToDelete.length} {t('admin.cars.markedForDeletion', 'marquée(s) pour suppression')}
                          </span>
                        )}
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {existingImages.map((url, i) => {
                          const isMarked = imagesToDelete.includes(url);
                          // Disable the delete button when only 1 image would remain
                          const isOnlyOne = totalImages <= 1 && !isMarked;

                          return (
                            <div
                              key={i}
                              className={`relative group aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                                isMarked
                                  ? 'border-destructive opacity-50'
                                  : 'border-transparent'
                              }`}
                            >
                              <img
                                src={toAbsolute(url)}
                                alt={`image ${i + 1}`}
                                className="w-full h-full object-cover bg-dark-700"
                              />

                              {/* Red overlay badge when marked */}
                              {isMarked && (
                                <div className="absolute inset-0 bg-destructive/20 flex items-center justify-center pointer-events-none">
                                  <AlertTriangle className="h-6 w-6 text-destructive" />
                                </div>
                              )}

                              {/* Toggle mark button */}
                              <button
                                type="button"
                                title={
                                  isOnlyOne
                                    ? t('admin.cars.minImageRequired', 'Au moins une image est requise')
                                    : isMarked
                                    ? t('admin.cars.cancelDeletion', 'Annuler la suppression')
                                    : t('admin.cars.markForDeletion', 'Marquer pour suppression')
                                }
                                disabled={isOnlyOne}
                                onClick={() => toggleDeleteExisting(url)}
                                className={`absolute top-1 right-1 rounded-full p-0.5 transition-all opacity-0 group-hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-30 ${
                                  isMarked
                                    ? 'bg-destructive text-white opacity-100'
                                    : 'bg-black/60 hover:bg-destructive text-white'
                                }`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Newly selected files preview */}
                  {newPreviews.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">{t('admin.cars.newPhotosSelected', 'Nouvelles photos sélectionnées')}</p>
                      <div className="grid grid-cols-4 gap-2">
                        {newPreviews.map((src, i) => (
                          <div key={i} className="relative group aspect-square rounded-xl overflow-hidden border-2 border-primary/40 bg-dark-700">
                            <img src={src} alt={`new ${i + 1}`} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removeNewFile(i)}
                              className="absolute top-1 right-1 bg-black/60 hover:bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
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

                {/* ── Basic Info ──────────────────────────────────────────── */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.cars.brand')}</Label>
                    <Input
                      value={formData.brand}
                      onChange={e => setFormData({ ...formData, brand: e.target.value })}
                      className={`bg-dark-700 ${formErrors.brand ? 'border-destructive' : ''}`}
                      placeholder="e.g., Toyota"
                    />
                    {formErrors.brand && <p className="text-xs text-destructive">{formErrors.brand}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.cars.model')}</Label>
                    <Input
                      value={formData.model}
                      onChange={e => setFormData({ ...formData, model: e.target.value })}
                      className={`bg-dark-700 ${formErrors.model ? 'border-destructive' : ''}`}
                      placeholder="e.g., Corolla"
                    />
                    {formErrors.model && <p className="text-xs text-destructive">{formErrors.model}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.cars.licensePlate', 'Plaque d\'immatriculation')}</Label>
                    <Input
                      value={formData.licensePlate}
                      onChange={e => setFormData({ ...formData, licensePlate: e.target.value })}
                      className={`bg-dark-700 ${formErrors.licensePlate ? 'border-destructive' : ''}`}
                      placeholder="e.g., 12345-A-1"
                    />
                    {formErrors.licensePlate && <p className="text-xs text-destructive">{formErrors.licensePlate}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.cars.vin', 'VIN (Numéro de série)')}</Label>
                    <Input
                      value={formData.vin}
                      onChange={e => setFormData({ ...formData, vin: e.target.value })}
                      className={`bg-dark-700 ${formErrors.vin ? 'border-destructive' : ''}`}
                      placeholder="e.g., ABC123456789"
                    />
                    {formErrors.vin && <p className="text-xs text-destructive">{formErrors.vin}</p>}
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
                  {formErrors.name && <p className="text-xs text-destructive">{formErrors.name}</p>}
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
                    {formErrors.year && <p className="text-xs text-destructive">{formErrors.year}</p>}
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
                    {formErrors.pricePerDay && <p className="text-xs text-destructive">{formErrors.pricePerDay}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>{t('admin.cars.transmission')}</Label>
                    <Select
                      value={formData.transmission}
                      onValueChange={v => setFormData({ ...formData, transmission: v as 'automatic' | 'manual' })}
                    >
                      <SelectTrigger className="bg-dark-700"><SelectValue /></SelectTrigger>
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
                      <SelectTrigger className="bg-dark-700"><SelectValue /></SelectTrigger>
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
                    <Input type="number" value={formData.seats} onChange={e => setFormData({ ...formData, seats: parseInt(e.target.value) || 5 })} className="bg-dark-700" min={2} max={9} />
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.cars.doors')}</Label>
                    <Input type="number" value={formData.doors} onChange={e => setFormData({ ...formData, doors: parseInt(e.target.value) || 5 })} className="bg-dark-700" min={2} max={5} />
                  </div>
                  <div className="space-y-2">
                    <Label>{t('admin.cars.luggage')}</Label>
                    <Input type="number" value={formData.luggage} onChange={e => setFormData({ ...formData, luggage: parseInt(e.target.value) || 2 })} className="bg-dark-700" min={0} max={5} />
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
                  {createCar.isPending || updateCar.isPending
                    ? t('common.saving', 'Enregistrement...')
                    : t('common.save')}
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
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(car)} className="h-8 w-8">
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
