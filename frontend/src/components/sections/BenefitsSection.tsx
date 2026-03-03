import { useTranslation } from 'react-i18next';
import { Shield, Sparkles, Zap, MapPin, Clock, CreditCard } from 'lucide-react';

const BenefitsSection = () => {
  const { t } = useTranslation();

  const benefits = [
    {
      icon: Shield,
      title: t('benefits.noHiddenFees.title'),
      description: t('benefits.noHiddenFees.description'),
    },
    {
      icon: Sparkles,
      title: t('benefits.newVehicles.title'),
      description: t('benefits.newVehicles.description'),
    },
    {
      icon: Zap,
      title: t('benefits.fastBooking.title'),
      description: t('benefits.fastBooking.description'),
    },
    {
      icon: MapPin,
      title: t('benefits.localAgency.title'),
      description: t('benefits.localAgency.description'),
    },
    {
      icon: Clock,
      title: t('benefits.support24.title'),
      description: t('benefits.support24.description'),
    },
    {
      icon: CreditCard,
      title: t('benefits.flexiblePayment.title'),
      description: t('benefits.flexiblePayment.description'),
    },
  ];

  return (
    <section id="benefits" className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14 animate-fade-in">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            {t('benefits.badge')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-4">
            {t('benefits.title')}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t('benefits.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="group p-6 rounded-2xl bg-dark-800/30 border border-border/20 hover:border-primary/30 hover:bg-dark-800/50 transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 transition-colors">
                <benefit.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-base font-heading font-semibold mb-2 text-foreground">
                {benefit.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
