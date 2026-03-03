import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Filter, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import CarCard from '@/components/CarCard';
import { useCars } from '@/hooks/useCars';

interface CarsSectionProps {
  onReserve: (carId: string) => void;
}

const CarsSection = () => {
  const { t } = useTranslation();
  const { data: cars = [], isLoading } = useCars();
  const [transmissionFilter, setTransmissionFilter] = useState<string>('all');
  const [fuelFilter, setFuelFilter] = useState<string>('all');

  const filteredCars = useMemo(() => {
    return cars.filter(car => {
      // Public view: only show available cars
      if (!car.available) return false;

      if (transmissionFilter !== 'all' && car.transmission !== transmissionFilter) return false;
      if (fuelFilter !== 'all' && car.fuelType !== fuelFilter) return false;
      return true;
    });
  }, [cars, transmissionFilter, fuelFilter]);

  const resetFilters = () => {
    setTransmissionFilter('all');
    setFuelFilter('all');
  };



  return (
    <section id="cars" className="py-20 lg:py-28 bg-dark-800">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-4">
            {t('cars.title')}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {t('cars.subtitle')}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-10 p-4 bg-dark-700/50 rounded-2xl">
          <Filter className="h-5 w-5 text-primary" />

          <Select value={transmissionFilter} onValueChange={setTransmissionFilter}>
            <SelectTrigger className="w-[150px] bg-dark-700 border-border">
              <SelectValue placeholder={t('cars.filters.transmission')} />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              <SelectItem value="automatic">{t('cars.filters.automatic')}</SelectItem>
              <SelectItem value="manual">{t('cars.filters.manual')}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={fuelFilter} onValueChange={setFuelFilter}>
            <SelectTrigger className="w-[150px] bg-dark-700 border-border">
              <SelectValue placeholder={t('cars.filters.fuel')} />
            </SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="all">{t('cars.filters.all')}</SelectItem>
              <SelectItem value="petrol">{t('cars.filters.petrol')}</SelectItem>
              <SelectItem value="diesel">{t('cars.filters.diesel')}</SelectItem>
              <SelectItem value="hybrid">{t('cars.filters.hybrid')}</SelectItem>
              <SelectItem value="electric">{t('cars.filters.electric')}</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={resetFilters} className="border-border">
            {t('common.reset')}
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Cars Grid */}
        {!isLoading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        )}

        {!isLoading && filteredCars.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            {t('common.noResults')}
          </div>
        )}
      </div>
    </section>
  );
};

export default CarsSection;
