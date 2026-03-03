import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format, differenceInDays, parseISO, isBefore, startOfToday, addDays } from 'date-fns';
import { Calendar as CalendarIcon, Loader2, CreditCard, Clock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useBookingStore } from '@/hooks/useBookingStore';
import { useAuth } from '@/contexts/AuthContext';
import { reservationService } from '@/services/reservationService';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Car } from '@/types';
import { Input } from '@/components/ui/input';
import { User, Mail, Phone } from 'lucide-react';

interface BookingFormProps {
    car: Car;
}

const BookingForm = ({ car }: BookingFormProps) => {
    console.log('BookingForm Car Data:', car);
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, user } = useAuth();
    const { startDate, endDate, setDates } = useBookingStore();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Form state
    const [customerName, setCustomerName] = useState(user?.name || '');
    const [customerEmail, setCustomerEmail] = useState(user?.email || '');
    const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
    const [pickupLocation, setPickupLocation] = useState('Agence Elite Car Tanger');
    const [returnLocation, setReturnLocation] = useState('Agence Elite Car Tanger');

    const sDate = useMemo(() => startDate ? parseISO(startDate) : startOfToday(), [startDate]);
    const eDate = useMemo(() => endDate ? parseISO(endDate) : addDays(startOfToday(), 1), [endDate]);

    const totalDays = useMemo(() => {
        const diff = differenceInDays(eDate, sDate);
        return diff <= 0 ? 1 : diff;
    }, [sDate, eDate]);

    const totalPrice = useMemo(() => {
        if (totalDays <= 0) return 0;
        return totalDays * Number(car.pricePerDay || 0);
    }, [totalDays, car.pricePerDay]);

    const handleStartDateSelect = (date: Date | undefined) => {
        setDates(date || null, eDate || null);
    };

    const handleEndDateSelect = (date: Date | undefined) => {
        setDates(sDate || null, date || null);
    };

    const handleBooking = async () => {
        if (!sDate || !eDate) {
            toast.error(t('booking.errors.dates'));
            return;
        }

        const effectiveName = customerName || user?.name;
        const effectiveEmail = customerEmail || user?.email;
        const effectivePhone = customerPhone || user?.phone;

        if (!effectiveName || !effectiveEmail || !effectivePhone) {
            toast.error(t('booking.errors.contact'));
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                car_id: car.id,
                pickup_date: format(sDate, 'yyyy-MM-dd'),
                return_date: format(eDate, 'yyyy-MM-dd'),
                pickup_location: pickupLocation,
                return_location: returnLocation,
                customer_name: effectiveName || '',
                customer_email: effectiveEmail || '',
                customer_phone: effectivePhone || '',
            };

            const response = await reservationService.create(payload);
            toast.success(t('booking.success'));
            navigate('/booking/success', {
                state: {
                    reservation: {
                        ...response,
                        car: car,
                        pickupDate: format(sDate, 'yyyy-MM-dd'),
                        returnDate: format(eDate, 'yyyy-MM-dd')
                    }
                }
            });
        } catch (error: any) {
            console.error('Booking failed:', error);
            toast.error(error.response?.data?.message || "Une erreur est survenue lors de la réservation");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card className="sticky top-24 border-border/50 bg-dark-800/50 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden">
            <CardHeader className="border-b border-border/50 pb-6">
                <CardTitle className="text-xl font-heading font-bold flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    {t('booking.title')}
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
                {/* Date Selection */}
                <div className="space-y-4">
                    <div className="grid gap-2">
                        <label className="text-sm font-medium text-muted-foreground">{t('booking.startDate')}</label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "w-full justify-start text-left font-normal bg-dark-700 border-border h-12 rounded-xl",
                                        !sDate && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {sDate ? format(sDate, "PPP") : <span>{t('booking.startDate')}</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-dark-800 border-border" align="start">
                                <Calendar
                                    mode="single"
                                    selected={sDate}
                                    onSelect={handleStartDateSelect}
                                    initialFocus
                                    disabled={(date) => isBefore(date, startOfToday())}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>

                    <div className="grid gap-2">
                        <label className="text-sm font-medium text-muted-foreground">{t('booking.endDate')}</label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        "w-full justify-start text-left font-normal bg-dark-700 border-border h-12 rounded-xl",
                                        !eDate && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {eDate ? format(eDate, "PPP") : <span>{t('booking.endDate')}</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 bg-dark-800 border-border" align="start">
                                <Calendar
                                    mode="single"
                                    selected={eDate}
                                    onSelect={handleEndDateSelect}
                                    initialFocus
                                    disabled={(date) => !sDate || isBefore(date, sDate)}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>

                {/* Price Breakdown */}
                <div className="bg-dark-700/50 rounded-2xl p-4 space-y-3 border border-border/30">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{t('booking.pricePerDay')}</span>
                        <span className="font-medium">{(Number(car.pricePerDay) || 0).toLocaleString()} {t('common.currency')}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{t('booking.duration')}</span>
                        <span className="font-medium">{totalDays} {t('booking.days')}</span>
                    </div>
                    <div className="pt-3 border-t border-border/30 flex justify-between items-center">
                        <span className="font-bold">{t('booking.total')}</span>
                        <span className="text-2xl font-bold text-primary">{(totalPrice || 0).toLocaleString()} {t('common.currency')}</span>
                    </div>
                </div>

                {/* Additional Info / Guest Info forced visibility */}
                <div className="space-y-6 pt-4 border-t border-border/50">
                    {/* Contact Infos - Show if not logged in OR if profile is missing info */}
                    {(!user || !user.name || !user.email || !user.phone) && (
                        <div id="guest-fields" className="space-y-4 my-6 p-4 border border-gray-700 rounded-lg">
                            <h4 className="text-sm font-semibold uppercase tracking-wider text-primary mb-2">
                                {t('booking.contactInfo')}
                            </h4>
                            {user && (
                                <p className="text-xs text-yellow-500 mb-4">
                                    {t('booking.completeProfileMsg')}
                                </p>
                            )}
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-gray-200">{t('booking.name')}</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder={t('booking.name')}
                                        className="pl-10 bg-dark-700 h-11 text-white border-border"
                                        value={customerName || user?.name || ''}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-gray-200">{t('booking.email')}</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="email"
                                        placeholder={t('booking.email')}
                                        className="pl-10 bg-dark-700 h-11 text-white border-border"
                                        value={customerEmail || user?.email || ''}
                                        onChange={(e) => setCustomerEmail(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-gray-200">{t('booking.phone')}</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder={t('booking.phone')}
                                        className="pl-10 bg-dark-700 h-11 text-white border-border"
                                        value={customerPhone || user?.phone || ''}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Locations - Always show to be sure */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-gray-200">{t('booking.pickupLocation')}</label>
                            <Input
                                value={pickupLocation}
                                onChange={(e) => setPickupLocation(e.target.value)}
                                className="bg-dark-700 h-11 rounded-xl text-white border-border"
                                placeholder={t('booking.pickupLocation')}
                            />
                        </div>
                        <div className="grid gap-2">
                            <label className="text-sm font-medium text-gray-200">{t('booking.returnLocation')}</label>
                            <Input
                                value={returnLocation}
                                onChange={(e) => setReturnLocation(e.target.value)}
                                className="bg-dark-700 h-11 rounded-xl text-white border-border"
                                placeholder={t('booking.returnLocation')}
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex items-start gap-2 text-xs text-muted-foreground">
                        <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{t('booking.freeCancellation')}</span>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-muted-foreground">
                        <CreditCard className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{t('booking.payOnSite')}</span>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="pb-8">
                <Button
                    className="w-full bg-primary hover:bg-primary-dark text-primary-foreground h-14 rounded-2xl font-bold btn-primary-glow text-lg"
                    disabled={
                        isSubmitting ||
                        (!user && (!customerName || !customerEmail || !customerPhone))
                    }
                    onClick={handleBooking}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            {t('booking.submitting')}
                        </>
                    ) : (
                        t('common.bookNow')
                    )}
                </Button>
            </CardFooter>
        </Card>
    );
};

export default BookingForm;
