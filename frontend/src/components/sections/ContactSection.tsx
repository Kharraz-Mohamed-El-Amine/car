import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { defaultSettings } from '@/data/mockData';

const ContactSection = () => {
  const { t, i18n } = useTranslation();

  const handleWhatsApp = () => {
    const message = encodeURIComponent(t('whatsapp.defaultMessage'));
    window.open(`https://wa.me/${defaultSettings.whatsapp}?text=${message}`, '_blank');
  };

  return (
    <section id="contact" className="py-20 lg:py-28 bg-dark-800">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-4">
            {t('contact.title')}
          </h2>
          <p className="text-muted-foreground text-lg">
            {t('contact.subtitle')}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info */}
          <div className="space-y-8">
            <h3 className="text-xl font-heading font-semibold">
              {t('contact.getInTouch')}
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium mb-1">{t('contact.address')}</h4>
                  <p className="text-muted-foreground">
                    {defaultSettings.address}<br />
                    {defaultSettings.city}, {t('contact.country')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium mb-1">{t('contact.phone')}</h4>
                  <a href={`tel:${defaultSettings.phone}`} className="text-muted-foreground hover:text-primary transition-colors">
                    {defaultSettings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium mb-1">{t('contact.email')}</h4>
                  <a href={`mailto:${defaultSettings.email}`} className="text-muted-foreground hover:text-primary transition-colors">
                    {defaultSettings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium mb-1">{t('contact.workingHours')}</h4>
                  <p className="text-muted-foreground">
                    {t('contact.everyday')}: {defaultSettings.workingHours}
                  </p>
                </div>
              </div>
            </div>

            {/* WhatsApp Button */}
            <Button
              onClick={handleWhatsApp}
              size="lg"
              className="w-full sm:w-auto bg-primary hover:bg-primary-dark text-primary-foreground"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              {t('contact.whatsapp')}
            </Button>

            {/* Map */}
            <div className="rounded-2xl overflow-hidden border border-border h-64">
              <iframe
                src={defaultSettings.mapUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Location Map"
              />
            </div>
          </div>

          {/* Contact Form */}
          <div className="premium-card p-8 rounded-2xl border border-border/50">
            <h3 className="text-xl font-heading font-semibold mb-6">
              {t('contact.sendMessage')}
            </h3>
            <form className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t('contact.name')}
                </label>
                <Input 
                  placeholder={t('contact.name')}
                  className="bg-dark-700 border-border"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t('contact.email')}
                </label>
                <Input 
                  type="email"
                  placeholder={t('footer.enterEmail')}
                  className="bg-dark-700 border-border"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t('contact.phone')}
                </label>
                <Input 
                  type="tel"
                  placeholder="+212 6 00 00 00 00"
                  className="bg-dark-700 border-border"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t('contact.message')}
                </label>
                <Textarea 
                  placeholder={t('contact.message')}
                  rows={4}
                  className="bg-dark-700 border-border resize-none"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full bg-primary hover:bg-primary-dark text-primary-foreground btn-primary-glow"
              >
                {t('contact.sendMessage')}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;