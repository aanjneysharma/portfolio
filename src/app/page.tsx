import HudNav from "@/components/hud/HudNav";
import ParticleCursor from "@/components/canvas/ParticleCursor";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import EducationSection from "@/components/sections/EducationSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import CertificatesSection from "@/components/sections/CertificatesSection";
import ContactSection from "@/components/sections/ContactSection";
import LocationMapSection from "@/components/sections/LocationMapSection";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#050507] text-[#f4f4f6]">
      <ParticleCursor />
      <HudNav />
      <HeroSection />
      <AboutSection />
      <EducationSection />
      <ExperienceSection />
      <ProjectsSection />
      <SkillsSection />
      <CertificatesSection />
      <LocationMapSection />
      <ContactSection />
    </main>
  );
}
