import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import {
  FileText,
  Eye,
  Trash2,
  Printer,
  Search,
  Plus,
  FileCheck,
  Calendar,
  User,
  Car,
  ChevronRight,
  Download,
  Check,
  AlertTriangle,
  Languages,
  Info,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import AdminLayout from '@/components/layout/AdminLayout';
import { useStore } from '@/stores/useStore';
import { useToast } from '@/hooks/use-toast';
import ContractPDFPreview from '@/components/admin/ContractPDFPreview';
import { contractsApi } from '@/services/api';
import { Reservation, Contract } from '@/types';

const AdminContractsPage = () => {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const {
    contracts,
    reservations,
    cars,
    settings,
    createContract,
    deleteContract,
    fetchContracts,
    fetchCars,
    fetchReservations,
  } = useStore();

  useEffect(() => {
    fetchContracts();
    fetchCars();
    fetchReservations();
  }, [fetchContracts, fetchCars, fetchReservations]);

  // Wizard state
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'fr' | 'ar'>(
    (i18n.language as 'en' | 'fr' | 'ar') || 'fr'
  );
  const [contractNotes, setContractNotes] = useState('');
  const [contractStartDate, setContractStartDate] = useState<string>('');
  const [contractEndDate, setContractEndDate] = useState<string>('');
  const [contractTotalPrice, setContractTotalPrice] = useState<string>('');
  const [wizardErrors, setWizardErrors] = useState<{ startDate?: string; endDate?: string; totalPrice?: string }>({});
  const [isGenerating, setIsGenerating] = useState(false);

  // Preview state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<string | null>(null);

  // Get reservations without contracts
  const reservationsWithoutContract = useMemo(() =>
    reservations.filter(
      r => !contracts.some(c => String(c.reservationId) === String(r.id)) &&
        // Owner-friendly: allow creating a draft contract even if reservation is still pending.
        (r.status === 'pending' || r.status === 'confirmed' || r.status === 'active')
    ), [reservations, contracts]
  );

  // Selected car details
  const selectedCar = useMemo(() => {
    if (!selectedReservation) return null;
    const cid = (selectedReservation as any).car_id || selectedReservation.carId;
    return cars.find(c => String(c.id) === String(cid));
  }, [selectedReservation, cars]);

  const openWizard = () => {
    setWizardStep(1);
    setSelectedReservation(null);
    setContractNotes('');
    setContractStartDate('');
    setContractEndDate('');
    setContractTotalPrice('');
    setWizardErrors({});
    setWizardOpen(true);
  };

  const handleGoToStep2 = () => {
    console.log("[ContractWizard] handleGoToStep2 - Selected Reservation:", selectedReservation);
    if (!selectedReservation) {
      console.warn("[ContractWizard] No reservation selected");
      return;
    }
    
    // Support both snake_case (Laravel) and camelCase (Types)
    const pickupDate = (selectedReservation as any).pickup_date || selectedReservation.pickupDate;
    const returnDate = (selectedReservation as any).return_date || selectedReservation.returnDate;
    const totalPrice = (selectedReservation as any).total_price || selectedReservation.totalPrice;

    setContractStartDate(pickupDate);
    setContractEndDate(returnDate);
    setContractTotalPrice(String(totalPrice));
    
    console.log("[ContractWizard] Moving to Step 2 with:", { pickupDate, returnDate, totalPrice, selectedCar });
    setWizardStep(2);
  };

  const validateStep2 = () => {
    const nextErrors: { startDate?: string; endDate?: string; totalPrice?: string } = {};
    if (!contractStartDate) nextErrors.startDate = t('admin.contracts.errors.start_date_required');
    if (!contractEndDate) nextErrors.endDate = t('admin.contracts.errors.end_date_required');
    if (contractStartDate && contractEndDate && new Date(contractEndDate) < new Date(contractStartDate)) {
      nextErrors.endDate = t('admin.contracts.errors.end_before_start');
    }

    const price = Number(contractTotalPrice);
    if (!contractTotalPrice || Number.isNaN(price) || price <= 0) {
      nextErrors.totalPrice = t('admin.contracts.errors.total_price_invalid');
    }

    setWizardErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleGenerate = async () => {
    if (!selectedReservation) return;

    if (!validateStep2()) {
      return;
    }

    setIsGenerating(true);
    try {
      const contract = await createContract(selectedReservation.id, selectedLanguage, {
        startDate: contractStartDate,
        endDate: contractEndDate,
        totalPrice: Number(contractTotalPrice),
        notes: contractNotes.trim() || undefined,
      });

      // Generate the PDF immediately after creation
      await contractsApi.generatePdf(contract.id);

      // Refresh the list to get the updated pdfUrl
      await fetchContracts();

      toast({
        title: t('admin.contracts.generated'),
        description: t('admin.contracts.generatedDesc', { number: contract.contractNumber }),
      });
      setWizardOpen(false);
    } catch (error: any) {
      const msg = error?.response?.data?.message || String(error);
      toast({
        title: t('admin.contracts.error'),
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleViewExistingContract = (reservationId: string) => {
    const contract = contracts.find(c => String(c.reservationId) === String(reservationId));
    if (contract) {
      setWizardOpen(false);
      handlePreview(contract.id);
    }
  };

  const handlePreview = (contractId: string) => {
    setSelectedContract(contractId);
    setIsPreviewOpen(true);
  };

  const getContractUrl = (contract: Contract) => {
    if (!contract.pdfUrl) return '';

    const baseUrl = 'http://127.0.0.1:8000';

    // If it's already a full URL, ensure it has /storage/
    if (contract.pdfUrl.startsWith('http')) {
      return contract.pdfUrl.replace(/^(http:\/\/[^\/]+)\/(?!storage\/)(.*)/, '$1/storage/$2');
    }

    const cleanPath = contract.pdfUrl.replace(/^\/?storage\//, '').replace(/^\//, '');
    return `${baseUrl}/storage/${cleanPath}`;
  };

  const handleDownloadContract = (contract: Contract) => {
    const url = getContractUrl(contract);
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `Contrat_${contract.contractNumber}.pdf`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteContract(id);
      toast({
        title: t('admin.contracts.deleted'),
        description: t('admin.contracts.deletedDesc'),
      });
    } catch (error: any) {
      toast({
        title: t('common.error'),
        description: error?.response?.data?.message || String(error),
        variant: 'destructive',
      });
    }
  };

  // Get contract for preview
  const previewContract = selectedContract
    ? contracts.find(c => c.id === selectedContract)
    : null;
  const previewReservation = previewContract
    ? reservations.find(r => r.id === previewContract.reservationId)
    : null;
  const previewCar = previewReservation
    ? cars.find(c => String(c.id) === String(previewReservation.carId))
    : null;

  const getLanguageLabel = (lang: 'en' | 'fr' | 'ar') => {
    const labels = { en: 'English', fr: 'Français', ar: 'العربية' };
    return labels[lang];
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header - Simple and clear */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold">{t('admin.contracts.title')}</h1>
            <p className="text-muted-foreground mt-1">
              {t('admin.contracts.pageDesc')}
            </p>
          </div>

          <Button
            onClick={openWizard}
            disabled={reservationsWithoutContract.length === 0}
            className="bg-primary hover:bg-primary-dark text-primary-foreground"
            size="lg"
          >
            <FileText className="h-5 w-5 me-2" />
            {t('admin.contracts.newContract')}
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-dark-800/50 border-border/50">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-heading font-bold">{contracts.length}</p>
                <p className="text-sm text-muted-foreground">{t('admin.contracts.totalContracts')}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-dark-800/50 border-border/50">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileCheck className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-heading font-bold">{contracts.filter(c => c.signedAt).length}</p>
                <p className="text-sm text-muted-foreground">{t('admin.contracts.signedContracts')}</p>
              </div>
            </CardContent>
          </Card>

          {reservationsWithoutContract.length > 0 && (
            <Card className="bg-primary/10 border-primary/30">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Info className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-heading font-bold text-primary">{reservationsWithoutContract.length}</p>
                  <p className="text-sm text-muted-foreground">{t('admin.contracts.needContracts')}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Contracts List - Card-based for simplicity */}
        {contracts.length === 0 ? (
          <Card className="bg-dark-800/50 border-border/50">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                <FileText className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-heading font-semibold mb-2">{t('admin.contracts.noContracts')}</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                {t('admin.contracts.noContractsDesc')}
              </p>
              {reservationsWithoutContract.length > 0 && (
                <Button onClick={openWizard} className="bg-primary hover:bg-primary-dark">
                  <FileText className="h-4 w-4 me-2" />
                  {t('admin.contracts.createFirst')}
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {contracts.map((contract) => {
              const reservation = reservations.find(r => r.id === contract.reservationId);
              const car = reservation ? cars.find(c => c.id === reservation.carId) : null;

              return (
                <Card key={contract.id} className="bg-dark-800/50 border-border/50 hover:border-primary/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                      {/* Contract Info */}
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <FileText className="h-6 w-6 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-medium">{contract.contractNumber}</span>
                            <Badge variant="outline" className="text-xs">
                              {getLanguageLabel(contract.language)}
                            </Badge>
                            <Badge
                              className={contract.status === 'signed'
                                ? 'bg-primary/20 text-primary border-primary/30 text-xs'
                                : 'bg-secondary text-secondary-foreground border-border text-xs'
                              }
                            >
                              {contract.status === 'signed' ? t('admin.contracts.signed') : t('contract_draft_status', 'Brouillon')}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {t('admin.contracts.createdOn')} {format(new Date(contract.createdAt), 'dd/MM/yyyy')}
                          </p>
                        </div>
                      </div>

                      {/* Customer & Car */}
                      <div className="flex items-center gap-6 text-sm">
                        {reservation && (
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>{reservation.customerName}</span>
                          </div>
                        )}
                        {car && (
                          <div className="flex items-center gap-2">
                            <Car className="h-4 w-4 text-muted-foreground" />
                            <span>{car.name}</span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {!contract.pdfUrl ? (
                          <div className="flex items-center gap-2 px-3 py-1 text-xs text-muted-foreground bg-dark-700/50 rounded-lg animate-pulse">
                            <span className="h-2 w-2 bg-blue-500 rounded-full animate-ping" />
                            Génération en cours...
                          </div>
                        ) : (
                          <TooltipProvider delayDuration={300}>
                            {/* Preview Button */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-block"> {/* wrapper span for disabled button tooltip trigger */}
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!contract.pdfUrl}
                                    onClick={() => window.open(getContractUrl(contract), '_blank')}
                                    className="border-border hover:bg-dark-700 disabled:pointer-events-none"
                                  >
                                    <Eye className="h-4 w-4 me-2" />
                                    {t('common.view', 'Visualiser')}
                                  </Button>
                                </span>
                              </TooltipTrigger>
                              {!contract.pdfUrl && (
                                <TooltipContent>
                                  <p>PDF en cours de génération</p>
                                </TooltipContent>
                              )}
                            </Tooltip>

                            {/* Download Button */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-block">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!contract.pdfUrl}
                                    onClick={() => handleDownloadContract(contract)}
                                    className="border-border hover:bg-dark-700 disabled:pointer-events-none"
                                  >
                                    <Download className="h-4 w-4 me-2" />
                                    {t('common.download', 'Télécharger')}
                                  </Button>
                                </span>
                              </TooltipTrigger>
                              {!contract.pdfUrl && (
                                <TooltipContent>
                                  <p>PDF en cours de génération</p>
                                </TooltipContent>
                              )}
                            </Tooltip>

                            {/* Print Button */}
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="inline-block">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={!contract.pdfUrl}
                                    onClick={() => {
                                      const url = getContractUrl(contract);
                                      const printWindow = window.open(url, '_blank');
                                      if (printWindow) {
                                        // Most browsers will show the PDF with print options
                                        // but we can help it if needed once loaded.
                                      }
                                    }}
                                    className="border-border hover:bg-dark-700 disabled:pointer-events-none"
                                  >
                                    <Printer className="h-4 w-4 me-2" />
                                    {t('common.print', 'Imprimer')}
                                  </Button>
                                </span>
                              </TooltipTrigger>
                              {!contract.pdfUrl && (
                                <TooltipContent>
                                  <p>PDF en cours de génération</p>
                                </TooltipContent>
                              )}
                            </Tooltip>
                          </TooltipProvider>
                        )}
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="bg-card border-border">
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t('admin.contracts.deleteTitle')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t('admin.contracts.deleteDesc')}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(contract.id)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                {t('common.delete')}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Contract Generation Wizard */}
        <Dialog open={wizardOpen} onOpenChange={setWizardOpen}>
          <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
            <DialogHeader className="p-6 pb-2">
              <DialogTitle className="text-xl font-heading">
                {t('admin.contracts.wizardTitle')}
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto p-6 pt-0 flex flex-col">
              {/* Step Indicators */}
              <div className="flex items-center gap-2 py-4 border-b border-border sticky top-0 bg-card z-10 mb-4">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center gap-2 flex-1">
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors
                    ${wizardStep >= step
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-dark-700 text-muted-foreground'
                    }
                  `}>
                    {wizardStep > step ? <Check className="h-4 w-4" /> : step}
                  </div>
                  <span className={`text-sm hidden sm:block ${wizardStep >= step ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {step === 1 && t('admin.contracts.stepReservation')}
                    {step === 2 && t('admin.contracts.stepReview')}
                    {step === 3 && t('admin.contracts.stepGenerate')}
                  </span>
                  {step < 3 && <ChevronRight className="h-4 w-4 text-muted-foreground ms-auto rtl:rotate-180" />}
                </div>
              ))}
            </div>

            {/* Step 1: Select Reservation */}
            {wizardStep === 1 && (
              <div className="space-y-4 py-4">
                <p className="text-muted-foreground">
                  {t('admin.contracts.step1Desc')}
                </p>

                <div className="space-y-2">
                  {reservationsWithoutContract.map((reservation) => {
                    const cid = (reservation as any).car_id || reservation.carId;
                    const car = cars.find(c => String(c.id) === String(cid));
                    const isSelected = selectedReservation?.id === reservation.id;

                    return (
                      <button
                        key={reservation.id}
                        onClick={() => setSelectedReservation(reservation)}
                        className={`
                          w-full p-4 rounded-xl border text-start transition-all
                          ${isSelected
                            ? 'border-primary bg-primary/10'
                            : 'border-border bg-dark-700/50 hover:border-primary/50'
                          }
                        `}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected ? 'bg-primary/20' : 'bg-dark-600'}`}>
                              <User className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{reservation.customerName}</p>
                              <p className="text-sm text-muted-foreground">
                                {car?.name} • {format(new Date((reservation as any).pickup_date || reservation.pickupDate), 'dd/MM')} - {format(new Date((reservation as any).return_date || reservation.returnDate), 'dd/MM')}
                              </p>
                            </div>
                          </div>
                          {isSelected && (
                            <Check className="h-5 w-5 text-primary" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    onClick={handleGoToStep2}
                    disabled={!selectedReservation}
                    className="bg-primary hover:bg-primary-dark"
                  >
                    {t('common.continue')}
                    <ChevronRight className="h-4 w-4 ms-2 rtl:rotate-180" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Review & Edit */}
            {wizardStep === 2 && (
              <div className="space-y-4 py-4">
                <p className="text-muted-foreground">
                  {t('admin.contracts.step2Desc')}
                </p>

                {/* Existing contract check */}
                {selectedReservation && contracts.some(c => String(c.reservationId) === String(selectedReservation.id)) && (
                  <div className="p-4 mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-500 flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5" />
                      <p className="font-semibold">Un contrat existe déjà pour cette réservation.</p>
                    </div>
                    <p className="text-sm">Voulez-vous voir le contrat existant au lieu d'en créer un nouveau ?</p>
                    <Button 
                      variant="outline" 
                      className="border-amber-500 text-amber-500 hover:bg-amber-500/20 self-start"
                      onClick={() => handleViewExistingContract(selectedReservation.id)}
                    >
                      Voir le contrat existant
                    </Button>
                  </div>
                )}

                {!selectedReservation || !selectedCar ? (
                  <div className="p-4 text-center rounded-xl border border-destructive/20 bg-destructive/10 text-destructive">
                    <p className="font-medium">Aucune donnée trouvée.</p>
                    <p className="text-sm mt-1">Veuillez retourner à l'étape précédente et sélectionner une réservation.</p>
                    <Button
                      variant="outline"
                      className="mt-4 border-destructive text-destructive hover:bg-destructive/20"
                      onClick={() => setWizardStep(1)}
                    >
                      Retourner à l'étape 1
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* Auto-filled Summary */}
                    <Card className="bg-dark-700/50 border-border/50">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{t('admin.contracts.client')}:</span>
                          <span className="font-medium">{selectedReservation.customerName}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Car className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{t('admin.contracts.vehicle')}:</span>
                          <span className="font-medium">{selectedCar.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{t('admin.contracts.period')}:</span>
                          <span className="font-medium">
                            {format(new Date((selectedReservation as any).pickup_date || selectedReservation.pickupDate), 'dd/MM/yyyy')} → {format(new Date((selectedReservation as any).return_date || selectedReservation.returnDate), 'dd/MM/yyyy')}
                          </span>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Editable Fields */}
                    <div className="grid gap-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{t('admin.contracts.start_date')}</Label>
                          <Input
                            type="date"
                            value={contractStartDate}
                            onChange={(e) => setContractStartDate(e.target.value)}
                            className="bg-dark-700"
                          />
                          {wizardErrors.startDate && (
                            <p className="text-sm text-destructive">{wizardErrors.startDate}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label>{t('admin.contracts.end_date')}</Label>
                          <Input
                            type="date"
                            value={contractEndDate}
                            onChange={(e) => setContractEndDate(e.target.value)}
                            className="bg-dark-700"
                          />
                          {wizardErrors.endDate && (
                            <p className="text-sm text-destructive">{wizardErrors.endDate}</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>{t('admin.contracts.total_price')}</Label>
                        <Input
                          inputMode="numeric"
                          value={contractTotalPrice}
                          onChange={(e) => setContractTotalPrice(e.target.value)}
                          placeholder={String((selectedReservation as any).total_price || selectedReservation.totalPrice)}
                          className="bg-dark-700"
                        />
                        {wizardErrors.totalPrice && (
                          <p className="text-sm text-destructive">{wizardErrors.totalPrice}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label>{t('admin.contracts.language')}</Label>
                        <Select
                          value={selectedLanguage}
                          onValueChange={(v) => setSelectedLanguage(v as 'en' | 'fr' | 'ar')}
                        >
                          <SelectTrigger className="bg-dark-700">
                            <Languages className="h-4 w-4 me-2 text-muted-foreground" />
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-card">
                            <SelectItem value="fr">Français</SelectItem>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="ar">العربية</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>{t('admin.contracts.notes')}</Label>
                        <Textarea
                          value={contractNotes}
                          onChange={(e) => setContractNotes(e.target.value)}
                          placeholder={t('admin.contracts.notesPlaceholder')}
                          className="bg-dark-700 min-h-[80px]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between pt-4">
                      <Button
                        variant="outline"
                        onClick={() => setWizardStep(1)}
                        className="border-border"
                      >
                        {t('common.back')}
                      </Button>
                      <Button
                        onClick={() => {
                          if (validateStep2()) setWizardStep(3);
                        }}
                        className="bg-primary hover:bg-primary-dark"
                      >
                        {t('common.continue')}
                        <ChevronRight className="h-4 w-4 ms-2 rtl:rotate-180" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Step 3: Generate */}
            {wizardStep === 3 && selectedReservation && selectedCar && (
              <div className="space-y-4 py-4">
                <div className="text-center py-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <FileCheck className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-heading font-semibold mb-2">
                    {t('admin.contracts.readyToGenerate')}
                  </h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    {t('admin.contracts.generateDesc')}
                  </p>
                </div>

                {/* Summary with compact gap */}
                <Card className="bg-dark-700/50 border-border/50">
                  <CardContent className="p-3">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <span className="text-xs text-muted-foreground uppercase">{t('admin.contracts.client')}</span>
                        <p className="font-medium truncate">{selectedReservation.customerName}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground uppercase">{t('admin.contracts.vehicle')}</span>
                        <p className="font-medium truncate">{selectedCar.name}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground uppercase">{t('admin.contracts.language')}</span>
                        <p className="font-medium">{getLanguageLabel(selectedLanguage)}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground uppercase">{t('admin.contracts.period')}</span>
                        <p className="font-medium">
                          {format(new Date((selectedReservation as any).pickup_date || selectedReservation.pickupDate), 'dd/MM')} - {format(new Date((selectedReservation as any).return_date || selectedReservation.returnDate), 'dd/MM')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-between pt-4 mt-auto">
                  <Button
                    variant="outline"
                    onClick={() => setWizardStep(2)}
                    className="border-border"
                  >
                    {t('common.back')}
                  </Button>
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="bg-primary hover:bg-primary-dark"
                  >
                    {isGenerating ? (
                      <>
                        <span className="animate-spin me-2">⏳</span>
                        {t('common.loading')}
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4 me-2" />
                        {t('admin.contracts.generateNow')}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Contract Preview Dialog */}
        <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
          <DialogContent className="bg-card border-border max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>{t('admin.contracts.preview')}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.print()}
                  className="print:hidden"
                >
                  <Printer className="h-4 w-4 me-2" />
                  {t('admin.contracts.print')}
                </Button>
              </DialogTitle>
            </DialogHeader>
            {previewContract && previewReservation && previewCar && (
              <ContractPDFPreview
                contract={previewContract}
                reservation={previewReservation}
                car={previewCar}
                settings={settings}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default AdminContractsPage;
