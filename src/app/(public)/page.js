import { Navbar } from '@/components/layout/Navbar';
import { HomeFooter } from '@/components/home/HomeFooter';
import { HeroSection } from '@/components/home/HeroSection';
import { MissionSection } from '@/components/home/MissionSection';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { FeaturedFoodSection } from '@/components/home/FeaturedFoodSection';
import { ImpactSection } from '@/components/home/ImpactSection';
import { ParticipantsSection } from '@/components/home/ParticipantsSection';
import { CommunityStoriesSection } from '@/components/home/CommunityStoriesSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { VolunteerPartnerSection } from '@/components/home/VolunteerPartnerSection';
import { JournalSection } from '@/components/home/JournalSection';
import { CampaignsSection } from '@/components/home/CampaignsSection';
import { EventsSection } from '@/components/home/EventsSection';
import { FAQSection } from '@/components/home/FAQSection';
import { FinalCTASection } from '@/components/home/FinalCTASection';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#FBF8F3] text-[#183228] dark:bg-[#101613] dark:text-[#F4F0E8]">
      <Navbar />
      <main className="flex-1 min-w-0">
        <HeroSection />
        <MissionSection />
        <HowItWorksSection />
        <FeaturedFoodSection />
        <ImpactSection />
        <ParticipantsSection />
        <CommunityStoriesSection />
        <TestimonialsSection />
        <VolunteerPartnerSection />
        <JournalSection />
        <CampaignsSection />
        <EventsSection />
        <FAQSection />
        <FinalCTASection />
      </main>
      <HomeFooter />
    </div>
  );
}
