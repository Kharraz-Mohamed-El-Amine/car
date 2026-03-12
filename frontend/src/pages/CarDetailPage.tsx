import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import {
    ArrowLeft,
    Users,
    Gauge,
    Fuel,
    DoorClosed,
    Briefcase,
    Check,
    Loader2,
    Zap,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Header from '@/components/layout/Header';
import FooterSection from '@/components/sections/FooterSection';
import WhatsAppButton from '@/components/WhatsAppButton';
import { useCar } from '@/hooks/useCars';
import BookingForm from '@/components/booking/BookingForm';

const CarDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { data: car, isLoading } = useCar(id);
    const [activeIdx, setActiveIdx] = useState(0);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-dark-900">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

    if (!car) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-dark-900 px-4">
                <h2 className="text-2xl font-bold mb-4">Véhicule non trouvé</h2>
                <Button onClick={() => navigate('/')}>Retour à l'accueil</Button>
            </div>
        );
    }

    // Build the full image list: main image first, then any extra images
    const toAbsolute = (src: string) =>
        src?.startsWith('http') ? src : `http://127.0.0.1:8000${src}`;

    const allImages: string[] = [
        ...(car.image ? [toAbsolute(car.image)] : []),
        ...((car.images ?? []).map(toAbsolute)),
    ].filter(Boolean);

    if (allImages.length === 0) allImages.push('/placeholder-car.jpg');

    const prevImage = () =>
        setActiveIdx((prev) => (prev - 1 + allImages.length) % allImages.length);
    const nextImage = () =>
        setActiveIdx((prev) => (prev + 1) % allImages.length);

    return (
        <div className="min-h-screen bg-dark-900">
            <Header />

            <main className="pt-24 pb-20">
                <div className="container mx-auto px-4">
                    {/* Back Button */}
                    <Button
                        variant="ghost"
                        className="mb-8 text-muted-foreground hover:text-foreground"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {t('common.back')}
                    </Button>

                    <div className="grid lg:grid-cols-2 gap-12">
                        {/* ── Left column: Gallery + Feature Tags ── */}
                        <div className="space-y-4">
                            {/* Main image with prev/next navigation */}
                            <div className="relative aspect-[16/10] rounded-3xl overflow-hidden border border-border/50 shadow-2xl group">
                                <img
                                    src={allImages[activeIdx]}
                                    alt={`${car.name} - photo ${activeIdx + 1}`}
                                    className="w-full h-full object-cover transition-opacity duration-300"
                                />
                                {allImages.length > 1 && (
                                    <>
                                        <button
                                            onClick={prevImage}
                                            aria-label="Image précédente"
                                            className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </button>
                                        <button
                                            onClick={nextImage}
                                            aria-label="Image suivante"
                                            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/75 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <ChevronRight className="h-5 w-5" />
                                        </button>
                                        {/* Dot indicators */}
                                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                            {allImages.map((_, i) => (
                                                <button
                                                    key={i}
                                                    onClick={() => setActiveIdx(i)}
                                                    className={`h-1.5 rounded-full transition-all ${
                                                        i === activeIdx
                                                            ? 'w-5 bg-white'
                                                            : 'w-1.5 bg-white/50'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Thumbnail strip */}
                            {allImages.length > 1 && (
                                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                                    {allImages.map((src, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setActiveIdx(i)}
                                            className={`flex-shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                                                i === activeIdx
                                                    ? 'border-primary scale-105'
                                                    : 'border-transparent opacity-60 hover:opacity-100'
                                            }`}
                                        >
                                            <img
                                                src={src}
                                                alt={`miniature ${i + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Feature Tags */}
                            <div className="flex flex-wrap gap-2">
                                {car.hasAC && (
                                    <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 py-1.5 px-4 rounded-xl">
                                        {t('cars.specs.air_conditioning')}
                                    </Badge>
                                )}
                                <Badge variant="outline" className="bg-dark-700 border-border py-1.5 px-4 rounded-xl">
                                    {car.transmission === 'automatic' ? t('cars.filters.automatic') : t('cars.filters.manual')}
                                </Badge>
                                <Badge variant="outline" className="bg-dark-700 border-border py-1.5 px-4 rounded-xl capitalize">
                                    {t(`cars.filters.${car.fuelType}`, car.fuelType)}
                                </Badge>
                            </div>
                        </div>

                        {/* ── Right column: Info Area ── */}
                        <div className="space-y-8">
                            <div>
                                <div className="flex items-center gap-3 mb-4">
                                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/10">
                                        {t('common.available')}
                                    </Badge>
                                    <span className="text-muted-foreground">{car.year}</span>
                                </div>
                                <h1 className="text-4xl lg:text-5xl font-heading font-bold mb-4">
                                    {car.brand} <span className="text-primary">{car.model}</span>
                                </h1>
                                <p className="text-xl text-muted-foreground leading-relaxed">
                                    {car.name} — {t('cars.description_fallback')}
                                </p>
                            </div>

                            {/* Specs Grid */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div className="bg-dark-800 p-4 rounded-2xl border border-border/50 flex flex-col items-start">
                                    <Users className="h-5 w-5 text-primary mb-2" />
                                    <div className="text-sm text-muted-foreground">{t('cars.specs.seats')}</div>
                                    <div className="font-bold">{car.seats}</div>
                                </div>
                                <div className="bg-dark-800 p-4 rounded-2xl border border-border/50 flex flex-col items-start">
                                    <Gauge className="h-5 w-5 text-primary mb-2" />
                                    <div className="text-sm text-muted-foreground">{t('cars.specs.transmission')}</div>
                                    <div className="font-bold">{car.transmission === 'automatic' ? t('cars.filters.automatic') : t('cars.filters.manual')}</div>
                                </div>
                                <div className="bg-dark-800 p-4 rounded-2xl border border-border/50 flex flex-col items-start">
                                    <Fuel className="h-5 w-5 text-primary mb-2" />
                                    <div className="text-sm text-muted-foreground">{t('cars.specs.fuel')}</div>
                                    <div className="font-bold capitalize">{t(`cars.filters.${car.fuelType}`, car.fuelType)}</div>
                                </div>
                                <div className="bg-dark-800 p-4 rounded-2xl border border-border/50 flex flex-col items-start">
                                    <DoorClosed className="h-5 w-5 text-primary mb-2" />
                                    <div className="text-sm text-muted-foreground">{t('cars.specs.doors')}</div>
                                    <div className="font-bold">{car.doors}</div>
                                </div>
                                <div className="bg-dark-800 p-4 rounded-2xl border border-border/50 flex flex-col items-start">
                                    <Briefcase className="h-5 w-5 text-primary mb-2" />
                                    <div className="text-sm text-muted-foreground">{t('cars.specs.luggage')}</div>
                                    <div className="font-bold">{car.luggage}</div>
                                </div>
                                <div className="bg-dark-800 p-4 rounded-2xl border border-border/50 flex flex-col items-start">
                                    <Zap className="h-5 w-5 text-primary mb-2" />
                                    <div className="text-sm text-muted-foreground">{t('cars.specs.air_conditioning')}</div>
                                    <div className="font-bold">{car.hasAC ? t('admin.documents.status.valid', 'Oui') : t('common.no', 'Non')}</div>
                                </div>
                            </div>

                            {/* Price & Booking Card */}
                            <BookingForm car={car} />

                            {/* Trust Features */}
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                        <Check className="h-4 w-4" />
                                    </div>
                                    Assurance tous risques incluse
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                        <Check className="h-4 w-4" />
                                    </div>
                                    Kilométrage illimité
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                        <Check className="h-4 w-4" />
                                    </div>
                                    Assistance 24/7 disponible
                                </div>
                                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                    <div className="h-8 w-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                        <Check className="h-4 w-4" />
                                    </div>
                                    Entretien rigoureux garanti
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <FooterSection />
            <WhatsAppButton />
        </div>
    );
};

export default CarDetailPage;
