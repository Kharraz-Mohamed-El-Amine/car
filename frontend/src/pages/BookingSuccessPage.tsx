import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Calendar, Home, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Header from '@/components/layout/Header';
import FooterSection from '@/components/sections/FooterSection';
import WhatsAppButton from '@/components/WhatsAppButton';
import { format, parseISO } from 'date-fns';
import { Reservation } from '@/types';
import { useTranslation } from 'react-i18next';

const BookingSuccessPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const reservation = location.state?.reservation as any;

    const sDateStr = reservation?.pickup_date || reservation?.pickupDate;
    const eDateStr = reservation?.return_date || reservation?.returnDate;

    const sDate = sDateStr ? parseISO(sDateStr) : null;
    const eDate = eDateStr ? parseISO(eDateStr) : null;

    return (
        <div className="min-h-screen bg-dark-900">
            <Header />

            <main className="pt-32 pb-20">
                <div className="container mx-auto px-4 max-w-2xl text-center">
                    {/* Success Icon */}
                    <div className="mb-8 inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-500/10 text-emerald-500 animate-bounce-in">
                        <CheckCircle className="h-12 w-12" />
                    </div>

                    <h1 className="text-4xl font-heading font-bold mb-4">{t('booking_success.title')}</h1>
                    <p className="text-xl text-muted-foreground mb-12">
                        {t('booking_success.description')}
                    </p>

                    <Card className="bg-dark-800 border-border/50 rounded-3xl overflow-hidden mb-12 text-left">
                        <CardContent className="p-8 space-y-6">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <Info className="h-5 w-5 text-primary" />
                                {reservation?.car ? `${reservation.car.brand} ${reservation.car.model}` : t('booking_success.summary')}
                            </h3>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        {t('booking_success.start_date')}
                                    </div>
                                    <div className="font-bold">
                                        {sDate ? format(sDate, "dd/MM/yyyy") : "N/A"}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        {t('booking_success.end_date')}
                                    </div>
                                    <div className="font-bold">
                                        {eDate ? format(eDate, "dd/MM/yyyy") : "N/A"}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-primary/5 rounded-2xl p-4 flex items-start gap-3 border border-primary/20 mt-4">
                                <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                                <p className="text-sm text-muted-foreground">
                                    {t('booking_success.info_message')}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex justify-center">
                        <Button
                            variant="outline"
                            className="rounded-2xl h-14 px-8 border-border w-full sm:w-auto"
                            onClick={() => navigate('/')}
                        >
                            <Home className="mr-2 h-5 w-5" />
                            {t('booking_success.back_home')}
                        </Button>
                    </div>
                </div>
            </main>

            <FooterSection />
            <WhatsAppButton />
        </div>
    );
};

export default BookingSuccessPage;
