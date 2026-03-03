import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle, Calendar as CalendarIcon, Search } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useBookingStore } from '@/hooks/useBookingStore';
import { scrollToSection } from '@/hooks/useScrollSpy';
import { cn } from '@/lib/utils';

const HeroSection = () => {
  const { t } = useTranslation();
  const { startDate, endDate, setDates } = useBookingStore();

  const sDate = startDate ? parseISO(startDate) : undefined;
  const eDate = endDate ? parseISO(endDate) : undefined;

  const handleStartDateSelect = (date: Date | undefined) => {
    setDates(date || null, eDate || null);
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    setDates(sDate || null, date || null);
  };

  const highlights = [
    t('hero.highlight1'),
    t('hero.highlight2'),
    t('hero.highlight3'),
  ];

  return (
    <section id="home" className="relative min-h-[85vh] flex items-center hero-pattern overflow-hidden">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900" />

      {/* Subtle decorative accent */}
      <div className="absolute top-1/3 end-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px]" />

      <div className="container mx-auto px-4 relative z-10 py-16 lg:py-24">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 max-w-2xl text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full mb-6 animate-fade-in">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="text-sm text-primary font-medium">{t('hero.badge')}</span>
            </div>

            {/* Main headline - Premium, confident */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold mb-5 leading-tight animate-fade-in animate-delay-100">
              {t('hero.title')}
              <span className="block text-primary mt-2">{t('hero.titleAccent')}</span>
            </h1>

            {/* Subtitle - Clear value proposition */}
            <p className="text-lg text-muted-foreground mb-8 max-w-xl leading-relaxed animate-fade-in animate-delay-200 mx-auto lg:mx-0">
              {t('hero.subtitle')}
            </p>

            {/* Highlights */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-8 animate-fade-in animate-delay-300">
              {highlights.map((highlight, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-foreground/80">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 animate-fade-in animate-delay-400">
              <Button
                size="lg"
                onClick={() => scrollToSection('cars')}
                className="btn-primary-glow bg-primary hover:bg-primary-dark text-primary-foreground text-base px-8 py-6 font-medium"
              >
                {t('hero.cta')}
                <ArrowRight className="ms-2 h-5 w-5 rtl:rotate-180" />
              </Button>
            </div>
          </div>

          {/* Search Box */}
          <div className="w-full max-w-md animate-fade-in animate-delay-300">
            <div className="bg-dark-800/80 backdrop-blur-xl border border-border/50 p-6 rounded-3xl shadow-2xl">
              <h3 className="text-xl font-heading font-bold mb-6 flex items-center gap-2">
                <Search className="h-5 w-5 text-primary" />
                Trouver un véhicule
              </h3>

              <div className="space-y-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Date de début</label>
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
                        {sDate ? format(sDate, "PPP") : <span>Choisir une date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-dark-800 border-border" align="start">
                      <Calendar
                        mode="single"
                        selected={sDate}
                        onSelect={handleStartDateSelect}
                        initialFocus
                        disabled={(date) => date < new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="grid gap-2">
                  <label className="text-sm font-medium text-muted-foreground">Date de fin</label>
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
                        {eDate ? format(eDate, "PPP") : <span>Choisir une date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-dark-800 border-border" align="start">
                      <Calendar
                        mode="single"
                        selected={eDate}
                        onSelect={handleEndDateSelect}
                        initialFocus
                        disabled={(date) => date < (sDate || new Date())}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <Button
                  className="w-full bg-primary hover:bg-primary-dark text-primary-foreground h-12 rounded-xl font-bold btn-primary-glow mt-2"
                  onClick={() => scrollToSection('cars')}
                >
                  Rechercher
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
