import { useTranslation } from 'react-i18next';
import { ArrowRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { scrollToSection } from '@/hooks/useScrollSpy';
import { useStore } from '@/stores/useStore';

const CTASection = () => {
  const { t } = useTranslation();
  const { settings } = useStore();

  return (
    <section className="py-20 lg:py-24 relative overflow-hidden">
      {/* Subtle background */}
      <div className="absolute inset-0 bg-gradient-to-b from-dark-800/50 to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-2xl mx-auto text-center animate-fade-in">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold mb-4">
            {t('cta.title')}
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            {t('cta.subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              size="lg"
              onClick={() => scrollToSection('cars')}
              className="btn-primary-glow bg-primary hover:bg-primary-dark text-primary-foreground px-8 py-6 font-medium"
            >
              {t('cta.button')}
              <ArrowRight className="ms-2 h-5 w-5 rtl:rotate-180" />
            </Button>
            
            <Button
              size="lg"
              variant="outline"
              asChild
              className="px-8 py-6 border-border hover:bg-dark-700"
            >
              <a href={`tel:${settings.phone}`}>
                <Phone className="me-2 h-5 w-5" />
                {t('cta.callUs')}
              </a>
            </Button>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            {t('cta.noCommitment')}
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
