import { useState } from 'react';
import Header from '@/components/layout/Header';
import WhatsAppButton from '@/components/WhatsAppButton';
import ReservationModal from '@/components/ReservationModal';
import { useCars } from '@/hooks/useCars';
import { Car } from '@/types';

// Sections - Agency Portfolio Structure
import HeroSection from '@/components/sections/HeroSection';
import ServicesSection from '@/components/sections/ServicesSection';
import CarsSection from '@/components/sections/CarsSection';
import HowItWorksSection from '@/components/sections/HowItWorksSection';
import BenefitsSection from '@/components/sections/BenefitsSection';
import FAQSection from '@/components/sections/FAQSection';
import ContactSection from '@/components/sections/ContactSection';
import FooterSection from '@/components/sections/FooterSection';

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <Header />

      <main>
        {/* 1. Hero - Agency Identity */}
        <HeroSection />

        {/* 2. Services - What the agency offers */}
        <ServicesSection />

        {/* 3. Vehicles - Cars available */}
        <CarsSection />

        {/* 4. How It Works - Simple rental steps */}
        <HowItWorksSection />

        {/* 5. Why Choose This Agency - Trust reasons */}
        <BenefitsSection />

        {/* 6. FAQ - Client questions */}
        <FAQSection />

        {/* 7. Contact - Get in touch */}
        <ContactSection />
      </main>

      <FooterSection />
      <WhatsAppButton />
    </div>
  );
};

export default LandingPage;
