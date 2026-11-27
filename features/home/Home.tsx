'use client';
// ترتيب الرئيسية فقط؛ النصوص والتنسيق بجانب مكونات الأقسام.
import type { Project } from '../../lib/types';
import Hero from './Hero';
import CompanyIntro from './sections/CompanyIntro';
import ServicesPreview from './sections/ServicesPreview';
import FeaturedWork from './sections/FeaturedWork';
import ProcessSummary from './sections/ProcessSummary';
import FaqPreview from './sections/FaqPreview';
import ContactPrompt from './sections/ContactPrompt';
import WhyEdge from './sections/WhyEdge';
import Technologies from './sections/Technologies';
import ServiceFinder from './finder/ServiceFinder';
import HomeMiddle from './middle/HomeMiddle';
import { PortfolioShowcase } from '../portfolio/PortfolioShowcase';
import ServiceGallery from './middle/ServiceGallery';
export default function Home({ projects, managedProjects }: {
  projects: Project[];
  managedProjects: Project[];
}) {
  return <>
    <Hero />
    <HomeMiddle>
    <CompanyIntro />
    <PortfolioShowcase managedProjects={managedProjects} />
    <ServicesPreview />
    <ServiceFinder />
    <FeaturedWork projects={projects} />
    <WhyEdge />
    <ProcessSummary />
    <ServiceGallery />
    <Technologies />
    <FaqPreview />
    <ContactPrompt />
    </HomeMiddle>
  </>;
}
