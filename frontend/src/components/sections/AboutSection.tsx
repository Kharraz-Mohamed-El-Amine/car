import { useTranslation } from 'react-i18next';
import { Shield, Award, Users, Sparkles } from 'lucide-react';

const AboutSection = () => {
  const { t } = useTranslation();

  const values = [
    { icon: Shield, label: t('about.values.quality') },
    { icon: Award, label: t('about.values.trust') },
    { icon: Users, label: t('about.values.customer') },
    { icon: Sparkles, label: t('about.values.innovation') },
  ];

  return (
    <section id="about" className="py-20 lg:py-28 bg-dark-800">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-4">
              {t('about.title')}
            </h2>
            <p className="text-muted-foreground text-lg">
              {t('about.subtitle')}
            </p>
          </div>

          {/* Description */}
          <div className="text-center mb-12">
            <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              {t('about.description')}
            </p>
          </div>

          {/* Mission & Vision */}
          <div className="grid md:grid-cols-2 gap-8 mb-14">
            <div className="premium-card p-8 rounded-2xl border border-border/50">
              <h3 className="text-xl font-heading font-semibold mb-4 text-primary">
                {t('about.mission.title')}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('about.mission.description')}
              </p>
            </div>
            <div className="premium-card p-8 rounded-2xl border border-border/50">
              <h3 className="text-xl font-heading font-semibold mb-4 text-primary">
                {t('about.vision.title')}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('about.vision.description')}
              </p>
            </div>
          </div>

          {/* Values */}
          <div className="text-center">
            <h3 className="text-xl font-heading font-semibold mb-8">
              {t('about.values.title')}
            </h3>
            <div className="flex flex-wrap justify-center gap-6">
              {values.map((value, index) => (
                <div
                  key={value.label}
                  className="flex items-center gap-3 px-6 py-3 bg-dark-700/50 rounded-full animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <value.icon className="h-5 w-5 text-primary" />
                  <span className="text-sm font-medium">{value.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;