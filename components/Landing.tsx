import { Nav } from "@/components/nav/Nav";
import { FleeProvider } from "@/components/flee/FleeProvider";
import { FleeChamber } from "@/components/flee/FleeChamber";
import { FleeDock } from "@/components/flee/FleeDock";
import FleeStageLoader from "@/components/flee/FleeStageLoader";
import { BootLoader } from "@/components/ui/BootLoader";
import { BackToTop } from "@/components/ui/BackToTop";
import { CircleCursor } from "@/components/ui/CircleCursor";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { ServicesShowcase } from "@/components/sections/ServicesShowcase";
import { BrandMarquee } from "@/components/sections/BrandMarquee";
import { Portfolio } from "@/components/sections/Portfolio";
import { Testimonials } from "@/components/sections/Testimonials";
import { Process } from "@/components/sections/Process";
import { Quote } from "@/components/sections/Quote";
import { Faq } from "@/components/sections/Faq";
import { BlogPreview } from "@/components/sections/BlogPreview";
import { CamosAssembly } from "@/components/sections/CamosAssembly";
import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import FleeAssistantLoader from "@/components/flee/FleeAssistantLoader";
import type { BrandLogo } from "@/lib/brands";

type LandingProps = {
  /** real client logos read server-side from public/brands/ — may be empty */
  brandLogos?: readonly BrandLogo[];
};

/**
 * The one-page CAMOS arc, locale-agnostic: dark bookends (hero + Flee's
 * story intro, then chamber → assembly → finale) around a light selling
 * body (five explicit services, proof, process). Each route group's root
 * layout mounts <LocaleProvider> around this tree; components read the
 * active locale from context via useLocale().
 */
export function Landing({ brandLogos = [] }: LandingProps) {
  return (
    <FleeProvider>
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <ServicesShowcase />
        <BrandMarquee logos={brandLogos} />
        <Portfolio />
        <Testimonials />
        <Process />
        <Quote />
        <Faq />
        <BlogPreview />
        <FleeChamber />
        <CamosAssembly />
        <FinalCta />
      </main>
      <Footer />
      <BackToTop />
      <FleeDock />
      <FleeStageLoader />
      <FleeAssistantLoader />
      <BootLoader />
      <CircleCursor />
    </FleeProvider>
  );
}
