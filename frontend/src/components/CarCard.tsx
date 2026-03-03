import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Car as CarIcon, Gauge, Fuel, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CarCardProps {
  car: {
    id: string | number;
    name: string;
    brand: string;
    model?: string;
    pricePerDay: number;
    transmission: 'automatic' | 'manual';
    fuelType: string;
    seats: number;
    doors: number;
    luggage: number;
    hasAC: boolean;
    available: boolean;
    image: string;
    year: number;
  };
  onReserve?: (carId: string) => void;
}

const CarCard = ({ car, onReserve }: CarCardProps) => {
  console.log('CarCard Data:', car);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const imageUrl = car.image?.startsWith('http')
    ? car.image
    : `http://127.0.0.1:8000${car.image}`;

  return (
    <div className="premium-card rounded-2xl overflow-hidden border border-border/50 group">
      {/* Image Container */}
      <div className="car-image-container relative h-48 sm:h-56">
        <img
          src={imageUrl}
          alt={car.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-transparent to-transparent" />

        {/* Availability Badge */}
        <div className="absolute top-4 end-4">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${car.available ? 'badge-available' : 'badge-unavailable'
              }`}
          >
            {car.available ? t('common.available') : t('common.unavailable')}
          </span>
        </div>

        {/* Price Tag */}
        <div className="absolute bottom-4 start-4">
          <div className="bg-primary text-primary-foreground px-4 py-2 rounded-lg">
            <span className="text-2xl font-bold">{(Number(car.pricePerDay) || 0).toLocaleString()}</span>
            <span className="text-sm ms-1">{t('common.currency')}{t('common.perDay')}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
              {car.brand} {car.model || car.name}
            </h3>
            <p className="text-sm text-muted-foreground">{car.name} • {car.year}</p>
          </div>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-4 gap-2 mb-4 text-center">
          <div className="bg-dark-700 rounded-lg p-2">
            <span className="text-xs text-muted-foreground block">{t('cars.specs.seats')}</span>
            <span className="text-sm font-medium text-foreground">{car.seats}</span>
          </div>
          <div className="bg-dark-700 rounded-lg p-2">
            <span className="text-xs text-muted-foreground block">{t('cars.specs.doors')}</span>
            <span className="text-sm font-medium text-foreground">{car.doors}</span>
          </div>
          <div className="bg-dark-700 rounded-lg p-2">
            <span className="text-xs text-muted-foreground block">{t('cars.specs.luggage')}</span>
            <span className="text-sm font-medium text-foreground">{car.luggage}</span>
          </div>
          <div className="bg-dark-700 rounded-lg p-2">
            <span className="text-xs text-muted-foreground block">{t('cars.specs.ac')}</span>
            <span className="text-sm font-medium text-foreground">{car.hasAC ? '✓' : '✗'}</span>
          </div>
        </div>

        {/* Transmission & Fuel */}
        <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground">
          <span className="px-2 py-1 bg-dark-700 rounded text-xs">
            {car.transmission === 'automatic' ? t('cars.filters.automatic') : t('cars.filters.manual')}
          </span>
          <span className="px-2 py-1 bg-dark-700 rounded text-xs capitalize">
            {t(`cars.filters.${car.fuelType}`)}
          </span>
        </div>

        {/* Reserve Button */}
        <Button
          onClick={() => navigate(`/cars/${car.id}`)}
          disabled={!car.available}
          className={`w-full ${car.available
            ? 'bg-primary hover:bg-primary-dark text-primary-foreground btn-primary-glow'
            : 'bg-dark-600 text-muted-foreground cursor-not-allowed'
            }`}
        >
          <CarIcon className="h-5 w-5 me-2" />
          {t('common.bookNow')}
        </Button>
      </div>
    </div>
  );
};

export default CarCard;