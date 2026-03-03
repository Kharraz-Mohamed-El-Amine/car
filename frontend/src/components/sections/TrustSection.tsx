import { useTranslation } from 'react-i18next';
import { Car, Users, Calendar, Star } from 'lucide-react';

const TrustSection = () => {
  const { t } = useTranslation();

  const stats = [
    {
      icon: Calendar,
      value: '10+',
      label: t('trust.yearsExperience'),
    },
    {
      icon: Car,
      value: '50+',
      label: t('trust.vehiclesFleet'),
    },
    {
      icon: Users,
      value: '5000+',
      label: t('trust.happyClients'),
    },
    {
      icon: Star,
      value: '4.9',
      label: t('trust.rating'),
    },
  ];

  return (
    <section className="py-12 bg-dark-800/30 border-y border-border/30">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center p-4 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl lg:text-4xl font-heading font-bold text-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
