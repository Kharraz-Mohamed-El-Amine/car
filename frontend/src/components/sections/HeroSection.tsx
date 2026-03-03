import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { scrollToSection } from '@/hooks/useScrollSpy';

const HeroSection = () => {
  const { t } = useTranslation();

  const highlights = [
    t('hero.highlight1'),
    t('hero.highlight2'),
    t('hero.highlight3'),
  ];

  return (
    <section id="home" className="relative min-h-[70vh] flex items-center hero-pattern overflow-hidden">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900" />

      {/* Subtle decorative accent */}
      <div className="absolute top-1/3 end-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px]" />

      <div className="container mx-auto px-4 relative z-10 py-16 lg:py-24">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full mb-6 animate-fade-in">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm text-primary font-medium">{t('hero.badge')}</span>
          </div>

          {/* Main headline - Premium, confident */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-heading font-bold mb-6 leading-tight animate-fade-in animate-delay-100">
            {t('hero.title')}
            <span className="block text-primary mt-2">{t('hero.titleAccent')}</span>
          </h1>

          {/* Subtitle - Clear value proposition */}
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed animate-fade-in animate-delay-200">
            {t('hero.subtitle')}
          </p>

          {/* Highlights */}
          <div className="flex flex-wrap justify-center gap-6 mb-10 animate-fade-in animate-delay-300">
            {highlights.map((highlight, index) => (
              <div key={index} className="flex items-center gap-2 text-base text-foreground/80">
                <CheckCircle className="h-5 w-5 text-primary" />
                <span>{highlight}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in animate-delay-400">
            <Button
              size="lg"
              onClick={() => scrollToSection('cars')}
              className="btn-primary-glow bg-primary hover:bg-primary-dark text-primary-foreground text-lg px-10 py-7 font-semibold"
            >
              {t('hero.cta')}
              <ArrowRight className="ms-2 h-6 w-6 rtl:rotate-180" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
