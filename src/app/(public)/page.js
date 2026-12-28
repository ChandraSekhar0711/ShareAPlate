import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/sections/Hero';
import { Impact } from '@/sections/Impact';
import { FeaturedListings } from '@/sections/FeaturedListings';
import { HowItWorks } from '@/sections/HowItWorks';
import { FinalCTA } from '@/sections/FinalCTA';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Impact />
        <FeaturedListings />
        <HowItWorks />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
