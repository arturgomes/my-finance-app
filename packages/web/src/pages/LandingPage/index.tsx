import { BenefitsSection } from './BenefitsSection';
import { CTASection } from './CTASection';
import { FAQSection } from './FAQSection';
import { FeaturesSection } from './FeaturesSection';
import { HeroSection } from './HeroSection';
import { PricingSection } from './PricingSection';

export function LandingPage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <BenefitsSection />
      <PricingSection />
      <FAQSection />
      <CTASection />
    </>
  );
}
