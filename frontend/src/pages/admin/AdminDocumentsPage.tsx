import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format, differenceInDays } from 'date-fns';
import { Plus, AlertTriangle, FileText, Trash2, Pencil, Search, Loader2, Image as ImageIcon, Eye, Download } from 'lucide-react';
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
import FileUpload from '@/components/ui/FileUpload';
import { useStore } from '@/stores/useStore';
import { useToast } from '@/hooks/use-toast';
import { documentsApi } from '@/services/api';
import { Document, DocumentType } from '@/types';

const documentTypes: DocumentType[] = ['insurance', 'registration', 'inspection', 'contract', 'invoice', 'other'];

/**
 * Compute document status from expiry date
 * Status is AUTO-COMPUTED, not manually set
 */
const computeDocumentStatus = (expiryDate?: string): Document['status'] => {
  if (!expiryDate) return 'valid';
  const expiry = new Date(expiryDate);
  const now = new Date();
  const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring';
  return 'valid';
};

/** Build the full public URL for a stored document */
const getFileUrl = (fileUrl?: string): string | null => {
  if (!fileUrl) return null;
  if (fileUrl.startsWith('http')) return fileUrl;
  // Ensure leading slash
  const path = fileUrl.startsWith('/') ? fileUrl : `/${fileUrl}`;
  return `http://127.0.0.1:8000${path}`;
};

const AdminDocumentsPage = () => {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { documents, cars, addDocument, updateDocument, deleteDocument, fetchDocuments, fetchCars } = useStore();

  useEffect(() => {
    fetchDocuments();
    fetchCars();
  }, [fetchDocuments, fetchCars]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // File upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>('');

  const [formData, setFormData] = useState({
    carId: 'none',
    type: 'insurance' as DocumentType,
    name: '',
    expiryDate: '',
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      carId: 'none',
      type: 'insurance',
      name: '',
      expiryDate: '',
      notes: '',
    });
    setEditingDocument(null);
    setFormErrors({});
    setUploadedFile(null);
    setUploadedFileUrl('');
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = t('admin.documents.errors.nameRequired');
    }
    if (!uploadedFile && !editingDocument?.fileUrl) {
      errors.file = t('admin.documents.errors.fileRequired');
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEdit = (doc: Document) => {
    setEditingDocument(doc);
    setFormData({
      carId: doc.carId || 'none',
      type: doc.type,
      name: doc.name,
      expiryDate: doc.expiryDate || '',
      notes: doc.notes || '',
    });
    setUploadedFileUrl(doc.fileUrl);
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const handleFileSelect = async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setUploadedFile(file);

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setUploadedFileUrl(previewUrl);

      // Auto-fill name if empty
      if (!formData.name) {
        setFormData(prev => ({ ...prev, name: file.name.replace(/\.[^/.]+$/, '') }));
      }
    }
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      let fileUrl = uploadedFileUrl;

      if (editingDocument) {
        // Edit mode: local-only update (no backend update endpoint yet)
        const dataToSave = {
          ...formData,
          carId: formData.carId === 'none' ? '' : formData.carId,
          fileUrl,
        };
        updateDocument(editingDocument.id, dataToSave);
        toast({
          title: t('common.success'),
          description: t('admin.documents.updateSuccess'),
        });
      } else {
        // Create mode: send FormData with the actual file
        if (!uploadedFile) {
          setFormErrors({ file: t('admin.documents.errors.fileRequired') });
          setIsLoading(false);
          return;
        }
        const newDoc = await documentsApi.create({
          name: formData.name,
          type: formData.type,
          file: uploadedFile,
          carId: formData.carId === 'none' ? undefined : formData.carId,
          expiryDate: formData.expiryDate || undefined,
          notes: formData.notes || undefined,
        });
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { car: _car, ...docWithoutCar } = newDoc;
        addDocument(docWithoutCar);
        toast({
          title: t('common.success'),
          description: t('admin.documents.createSuccess'),
        });
      }

      setIsDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.documents.saveFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsLoading(true);
    try {
      await documentsApi.delete(id);
      deleteDocument(id);
      toast({
        title: t('common.success'),
        description: t('admin.documents.deleteSuccess'),
      });
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('admin.documents.deleteFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // DOCUMENTS WITH AUTO-COMPUTED STATUS
  const documentsWithStatus = useMemo(() => {
    return documents.map(doc => ({
      ...doc,
      status: computeDocumentStatus(doc.expiryDate),
    }));
  }, [documents]);

  const filteredDocuments = documentsWithStatus.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || doc.type === typeFilter;
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusBadge = (status: Document['status']) => {
    const styles = {
      valid: 'bg-success/20 text-success border-success/30',
      expiring: 'bg-warning/20 text-warning border-warning/30',
      expired: 'bg-destructive/20 text-destructive border-destructive/30',
    };
    return (
      <Badge className={`${styles[status]} border`}>
        {status === 'expiring' && <AlertTriangle className="h-3 w-3 me-1" />}
        {status === 'expired' && <AlertTriangle className="h-3 w-3 me-1" />}
        {t(`admin.documents.status.${status}`)}
      </Badge>
    );
  };

  // COMPUTED COUNTS - Dynamically calculated
  const expiringCount = documentsWithStatus.filter(d => d.status === 'expiring').length;
  const expiredCount = documentsWithStatus.filter(d => d.status === 'expired').length;
  const validCount = documentsWithStatus.filter(d => d.status === 'valid').length;

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold">{t('admin.documents.title')}</h1>
            <p className="text-muted-foreground">{documents.length} {t('admin.documents.total')}</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-gold text-primary-foreground">
                <Plus className="h-5 w-5 me-2" />
                {t('admin.documents.add')}
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingDocument ? t('admin.documents.edit') : t('admin.documents.add')}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* Car Selection */}
                <div className="space-y-2">
                  <Label>{t('admin.documents.car')}</Label>
                  <Select
                    value={formData.carId}
                    onValueChange={(v) => setFormData({ ...formData, carId: v })}
                  >
                    <SelectTrigger className="bg-dark-700">
                      <SelectValue placeholder={t('admin.documents.selectCar')} />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      <SelectItem value="none">{t('admin.documents.noCar')}</SelectItem>
                      {cars.map((car) => (
                        <SelectItem key={car.id} value={String(car.id)}>
                          {car.brand ? `${car.brand} ${car.model}` : car.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Type Selection */}
                <div className="space-y-2">
                  <Label>{t('admin.documents.type')}</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(v) => setFormData({ ...formData, type: v as DocumentType })}
                  >
                    <SelectTrigger className="bg-dark-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      {documentTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {t(`admin.documents.types.${type}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Document Name */}
                <div className="space-y-2">
                  <Label>{t('admin.documents.name')} *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={`bg-dark-700 ${formErrors.name ? 'border-destructive' : ''}`}
                    placeholder={t('admin.documents.namePlaceholder')}
                  />
                  {formErrors.name && <p className="text-sm text-destructive">{formErrors.name}</p>}
                </div>

                {/* FILE UPLOAD - Real device picker, NO URL input */}
                <div className="space-y-2">
                  <Label>{t('admin.documents.file')} *</Label>
                  <FileUpload
                    onFilesChange={handleFileSelect}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    maxSize={10}
                  />
                  {uploadedFileUrl && (
                    <div className="flex items-center gap-2 p-2 bg-dark-700 rounded-md">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm truncate flex-1">
                        {uploadedFile?.name || editingDocument?.name || 'Document'}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {t('admin.documents.uploaded')}
                      </Badge>
                    </div>
                  )}
                  {formErrors.file && <p className="text-sm text-destructive">{formErrors.file}</p>}
                </div>

                {/* Expiry Date */}
                <div className="space-y-2">
                  <Label>{t('admin.documents.expiryDate')}</Label>
                  <Input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="bg-dark-700"
                  />
                  {formData.expiryDate && (
                    <p className={`text-sm ${computeDocumentStatus(formData.expiryDate) === 'expired' ? 'text-destructive' :
                      computeDocumentStatus(formData.expiryDate) === 'expiring' ? 'text-warning' :
                        'text-success'
                      }`}>
                      {t('admin.documents.statusWillBe')}: {t(`admin.documents.status.${computeDocumentStatus(formData.expiryDate)}`)}
                    </p>
                  )}
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label>{t('admin.documents.notes')}</Label>
                  <Input
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="bg-dark-700"
                    placeholder={t('admin.documents.notesPlaceholder')}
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

        {/* Alert Cards - DYNAMICALLY COMPUTED */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-success/10 border-success/30">
            <CardContent className="flex items-center gap-4 p-4">
              <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center">
                <FileText className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-success">{validCount}</p>
                <p className="text-sm text-muted-foreground">{t('admin.documents.validDocuments')}</p>
              </div>
            </CardContent>
          </Card>

          {expiringCount > 0 && (
            <Card className="bg-warning/10 border-warning/30">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="w-12 h-12 rounded-xl bg-warning/20 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-warning">{expiringCount} {t('admin.documents.expiringSoon')}</p>
                  <p className="text-sm text-muted-foreground">{t('admin.documents.expiringDesc')}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {expiredCount > 0 && (
            <Card className="bg-destructive/10 border-destructive/30">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="w-12 h-12 rounded-xl bg-destructive/20 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-destructive">{expiredCount} {t('admin.documents.expired')}</p>
                  <p className="text-sm text-muted-foreground">{t('admin.documents.expiredDesc')}</p>
                </div>
              </CardContent>
            </Card>
          )}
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
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px] bg-dark-700">
              <SelectValue placeholder={t('admin.documents.filterType')} />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              {documentTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {t(`admin.documents.types.${type}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] bg-dark-700">
              <SelectValue placeholder={t('admin.documents.filterStatus')} />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              <SelectItem value="valid">{t('admin.documents.status.valid')}</SelectItem>
              <SelectItem value="expiring">{t('admin.documents.status.expiring')}</SelectItem>
              <SelectItem value="expired">{t('admin.documents.status.expired')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Documents Table */}
        <Card className="bg-dark-800 border-border/50">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead>{t('admin.documents.name')}</TableHead>
                    <TableHead>{t('admin.documents.type')}</TableHead>
                    <TableHead>{t('admin.documents.car')}</TableHead>
                    <TableHead>{t('admin.documents.expiryDate')}</TableHead>
                    <TableHead>{t('admin.reservations.status')}</TableHead>
                    <TableHead>{t('admin.reservations.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((doc) => {
                    const daysUntilExpiry = doc.expiryDate
                      ? differenceInDays(new Date(doc.expiryDate), new Date())
                      : null;

                    return (
                      <TableRow key={doc.id} className="border-border">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              {doc.fileUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                <ImageIcon className="h-5 w-5 text-primary" />
                              ) : (
                                <FileText className="h-5 w-5 text-primary" />
                              )}
                            </div>
                            <div>
                              <div className="font-medium">{doc.name}</div>
                              {doc.notes && (
                                <div className="text-sm text-muted-foreground truncate max-w-[200px]">
                                  {doc.notes}
                                </div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {t(`admin.documents.types.${doc.type}`)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {(() => {
                            const car = cars.find((c) => String(c.id) === String(doc.carId));
                            return car ? (car.brand ? `${car.brand} ${car.model}` : car.name) : '-';
                          })()}
                        </TableCell>
                        <TableCell>
                          {doc.expiryDate ? (
                            <div>
                              <div>{format(new Date(doc.expiryDate), 'dd/MM/yyyy')}</div>
                              {daysUntilExpiry !== null && (
                                <div className={`text-sm ${daysUntilExpiry < 0 ? 'text-destructive' :
                                  daysUntilExpiry <= 30 ? 'text-warning' :
                                    'text-muted-foreground'
                                  }`}>
                                  {daysUntilExpiry < 0
                                    ? t('admin.documents.daysExpired', { days: Math.abs(daysUntilExpiry) })
                                    : t('admin.documents.daysLeft', { days: daysUntilExpiry })}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">{t('admin.documents.noExpiry')}</span>
                          )}
                        </TableCell>
                        {/* STATUS IS AUTO-COMPUTED */}
                        <TableCell>{getStatusBadge(doc.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {/* View */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              disabled={!doc.fileUrl}
                              onClick={() => {
                                const url = getFileUrl(doc.fileUrl);
                                if (url) {
                                  window.open(url, '_blank');
                                } else {
                                  toast({ title: t('common.error'), description: t('admin.documents.noFile'), variant: 'destructive' });
                                }
                              }}
                              title={t('common.view')}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            {/* Download */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              disabled={!doc.fileUrl}
                              onClick={() => {
                                const url = getFileUrl(doc.fileUrl);
                                if (url) {
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = doc.name || 'document';
                                  a.target = '_blank';
                                  document.body.appendChild(a);
                                  a.click();
                                  document.body.removeChild(a);
                                } else {
                                  toast({ title: t('common.error'), description: t('admin.documents.noFile'), variant: 'destructive' });
                                }
                              }}
                              title={t('common.download')}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            {/* Edit */}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(doc)}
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
                                  <AlertDialogTitle>{t('admin.documents.deleteTitle')}</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t('admin.documents.deleteDesc')}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(doc.id)}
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

                  {filteredDocuments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {t('admin.documents.noDocuments')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout >
  );
};

export default AdminDocumentsPage;
