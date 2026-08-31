import LandingNav from "@/components/landing/LandingNav";
import Hero from "@/components/landing/Hero";
import TrustStrip from "@/components/landing/TrustStrip";
import HowItWorks from "@/components/landing/HowItWorks";
import ProductWalkthrough from "@/components/landing/ProductWalkthrough";
import ManualVsAuto from "@/components/landing/ManualVsAuto";
import FeatureGrid from "@/components/landing/FeatureGrid";
import UseCases from "@/components/landing/UseCases";
import ProofSection from "@/components/landing/ProofSection";
import Faq from "@/components/landing/Faq";
import FinalCta, { Footer } from "@/components/landing/FinalCta";

export default function HomePage() {
  return (
    <>
      <LandingNav />
      <main className="flex-1">
        <Hero />
        <TrustStrip />
        <HowItWorks />
        <ProductWalkthrough />
        <ManualVsAuto />
        <FeatureGrid />
        <UseCases />
        <ProofSection />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
