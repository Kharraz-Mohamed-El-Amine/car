import { useTranslation } from 'react-i18next';
import { Car, Clock, MapPin, Truck } from 'lucide-react';

const ServicesSection = () => {
  const { t } = useTranslation();

  const services = [
    {
      icon: Car,
      title: t('services.rental.title'),
      description: t('services.rental.description'),
    },
    {
      icon: Clock,
      title: t('services.shortLong.title'),
      description: t('services.shortLong.description'),
    },
    {
      icon: Truck,
      title: t('services.delivery.title'),
      description: t('services.delivery.description'),
    },
    {
      icon: MapPin,
      title: t('services.airport.title'),
      description: t('services.airport.description'),
    },
  ];

  return (
    <section id="services" className="py-16 lg:py-20 bg-dark-800/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold mb-3">
            {t('services.title')}
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            {t('services.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <div
              key={index}
              className="text-center p-6 rounded-2xl bg-dark-700/30 border border-border/20 animate-fade-in"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                <service.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-base font-heading font-semibold mb-2">
                {service.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
