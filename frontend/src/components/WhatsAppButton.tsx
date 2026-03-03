import { useTranslation } from 'react-i18next';
import { MessageCircle } from 'lucide-react';
import { defaultSettings } from '@/data/mockData';

const WhatsAppButton = () => {
  const { t } = useTranslation();

  const handleClick = () => {
    const message = encodeURIComponent(t('whatsapp.defaultMessage'));
    window.open(`https://wa.me/${defaultSettings.whatsapp}?text=${message}`, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className="whatsapp-float hover:scale-110 transition-transform"
      aria-label={t('contact.whatsapp')}
    >
      <MessageCircle className="h-7 w-7" />
    </button>
  );
};

export default WhatsAppButton;
