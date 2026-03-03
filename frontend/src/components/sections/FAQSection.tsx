import { useTranslation } from 'react-i18next';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const FAQSection = () => {
  const { t } = useTranslation();

  const faqItems = [
    { key: 'age' },
    { key: 'documents' },
    { key: 'cancellation' },
    { key: 'mileage' },
    { key: 'payment' },
    { key: 'insurance' },
  ];

  return (
    <section id="faq" className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-4">
              {t('faq.title')}
            </h2>
            <p className="text-muted-foreground text-lg">
              {t('faq.subtitle')}
            </p>
          </div>

          {/* Accordion */}
          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={item.key}
                value={item.key}
                className="premium-card border border-border/50 rounded-2xl px-6 overflow-hidden animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <AccordionTrigger className="text-left font-heading font-semibold py-5 hover:no-underline hover:text-primary transition-colors">
                  {t(`faq.questions.${item.key}.question`)}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                  {t(`faq.questions.${item.key}.answer`)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;