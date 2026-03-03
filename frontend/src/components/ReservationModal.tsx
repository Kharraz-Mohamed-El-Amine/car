import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format, differenceInDays } from 'date-fns';
import { Calendar, User, CheckCircle, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Car } from '@/types';
import { locations } from '@/data/mockData';
import { useCreateReservation } from '@/hooks/useReservations';

interface ReservationModalProps {
  car: Car | null;
  isOpen: boolean;
  onClose: () => void;
}

const ReservationModal = ({ car, isOpen, onClose }: ReservationModalProps) => {
  const { t } = useTranslation();
  const createReservation = useCreateReservation();
  
  const [step, setStep] = useState<'dates' | 'info' | 'success'>('dates');
  const [pickupDate, setPickupDate] = useState<Date>();
  const [returnDate, setReturnDate] = useState<Date>();
  const [pickupLocation, setPickupLocation] = useState('');
  const [returnLocation, setReturnLocation] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    idNumber: '',
  });

  const days = pickupDate && returnDate ? differenceInDays(returnDate, pickupDate) : 0;
  const totalPrice = car ? days * car.pricePerDay : 0;

  const handleSubmit = async () => {
    if (!car || !pickupDate || !returnDate) return;

    try {
      await createReservation.mutateAsync({
        car_id: car.id,
        customer_name: formData.fullName,
        customer_email: formData.email,
        customer_phone: formData.phone,
        customer_id_number: formData.idNumber,
        pickup_date: format(pickupDate, 'yyyy-MM-dd'),
        return_date: format(returnDate, 'yyyy-MM-dd'),
        pickup_location: pickupLocation,
        return_location: returnLocation,
        total_price: totalPrice,
      });
      setStep('success');
    } catch (error) {
      // Error is handled by the hook
    }
  };

  const handleClose = () => {
    setStep('dates');
    setPickupDate(undefined);
    setReturnDate(undefined);
    setPickupLocation('');
    setReturnLocation('');
    setFormData({ fullName: '', email: '', phone: '', idNumber: '' });
    onClose();
  };

  if (!car) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-xl font-heading flex items-center gap-3">
            {step === 'success' ? (
              <CheckCircle className="h-6 w-6 text-success" />
            ) : (
              <Calendar className="h-6 w-6 text-primary" />
            )}
            {step === 'success' ? t('reservation.success') : t('reservation.title')}
          </DialogTitle>
        </DialogHeader>

        {step === 'success' ? (
          <div className="py-8 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-success/20 flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-success" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{t('reservation.success')}</h3>
            <p className="text-muted-foreground mb-6">{t('reservation.successMessage')}</p>
            <Button onClick={handleClose} className="bg-primary hover:bg-primary-dark text-primary-foreground">
              {t('common.confirm')}
            </Button>
          </div>
        ) : (
          <>
            {/* Car Summary */}
            <div className="flex items-center gap-4 p-4 bg-dark-700 rounded-lg mb-4">
              <img
                src={car.image}
                alt={car.name}
                className="w-20 h-14 object-cover rounded-lg"
              />
              <div>
                <h4 className="font-semibold">{car.name}</h4>
                <p className="text-sm text-muted-foreground">
                  {car.pricePerDay} {t('common.currency')}{t('common.perDay')}
                </p>
              </div>
            </div>

            {step === 'dates' && (
              <div className="space-y-4">
                {/* Pickup Date */}
                <div className="space-y-2">
                  <Label>{t('reservation.pickupDate')}</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-start font-normal ${
                          !pickupDate ? 'text-muted-foreground' : ''
                        }`}
                      >
                        <Calendar className="me-2 h-4 w-4" />
                        {pickupDate ? format(pickupDate, 'PPP') : t('reservation.pickupDate')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-card" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={pickupDate}
                        onSelect={setPickupDate}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Return Date */}
                <div className="space-y-2">
                  <Label>{t('reservation.returnDate')}</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={`w-full justify-start text-start font-normal ${
                          !returnDate ? 'text-muted-foreground' : ''
                        }`}
                      >
                        <Calendar className="me-2 h-4 w-4" />
                        {returnDate ? format(returnDate, 'PPP') : t('reservation.returnDate')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-card" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={returnDate}
                        onSelect={setReturnDate}
                        disabled={(date) => date <= (pickupDate || new Date())}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Pickup Location */}
                <div className="space-y-2">
                  <Label>{t('reservation.pickupLocation')}</Label>
                  <Select value={pickupLocation} onValueChange={setPickupLocation}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('reservation.pickupLocation')} />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      {locations.map((loc) => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Return Location */}
                <div className="space-y-2">
                  <Label>{t('reservation.returnLocation')}</Label>
                  <Select value={returnLocation} onValueChange={setReturnLocation}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('reservation.returnLocation')} />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      {locations.map((loc) => (
                        <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Total Price Preview */}
                {days > 0 && (
                  <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">
                        {days} {t('reservation.days')} × {car.pricePerDay} {t('common.currency')}
                      </span>
                      <span className="text-xl font-bold text-primary">
                        {totalPrice} {t('common.currency')}
                      </span>
                    </div>
                  </div>
                )}

                <Button
                  onClick={() => setStep('info')}
                  disabled={!pickupDate || !returnDate || !pickupLocation || !returnLocation}
                  className="w-full bg-primary hover:bg-primary-dark text-primary-foreground"
                >
                  {t('common.confirm')}
                </Button>
              </div>
            )}

            {step === 'info' && (
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  {t('reservation.personalInfo')}
                </h4>

                <div className="space-y-2">
                  <Label>{t('reservation.fullName')}</Label>
                  <Input
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder={t('reservation.fullName')}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t('reservation.email')}</Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t('reservation.email')}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t('reservation.phone')}</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder={t('reservation.phone')}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t('reservation.idNumber')}</Label>
                  <Input
                    value={formData.idNumber}
                    onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                    placeholder={t('reservation.idNumber')}
                  />
                </div>

                {/* Total Summary */}
                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground">{t('reservation.totalPrice')}</span>
                    <span className="text-2xl font-bold text-primary">
                      {totalPrice} {t('common.currency')}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {pickupDate && format(pickupDate, 'dd/MM/yyyy')} → {returnDate && format(returnDate, 'dd/MM/yyyy')}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep('dates')}
                    className="flex-1"
                    disabled={createReservation.isPending}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!formData.fullName || !formData.email || !formData.phone || !formData.idNumber || createReservation.isPending}
                    className="flex-1 bg-primary hover:bg-primary-dark text-primary-foreground"
                  >
                    {createReservation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('common.loading')}
                      </>
                    ) : (
                      t('reservation.confirmReservation')
                    )}
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ReservationModal;
