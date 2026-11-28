'use client';
// ترتيب الرئيسية فقط (المرحلة 07): تعريف ← إثبات ← خدمات ← قطاعات ← اختيار ← ثقة ← طلب. النصوص والتنسيق بجانب مكونات الأقسام.
import type { Project } from '../../lib/types';
import Hero from './Hero';
import CompanyIntro from './sections/CompanyIntro';
import ServicesShowcase from './sections/ServicesShowcase';
import IndustriesPreview from './sections/IndustriesPreview';
import FeaturedWork from './sections/FeaturedWork';
import ProcessSummary from './sections/ProcessSummary';
import FaqPreview from './sections/FaqPreview';
import ContactPrompt from './sections/ContactPrompt';
import WhyEdge from './sections/WhyEdge';
import Technologies from './sections/Technologies';
import ServiceFinder from './finder/ServiceFinder';
import HomeMiddle from './middle/HomeMiddle';
import { PortfolioShowcase } from '../portfolio/PortfolioShowcase';
export default function Home({ projects, managedProjects }: {
  projects: Project[];
  managedProjects: Project[];
}) {
  return <>
    <Hero />
    <HomeMiddle>
    <CompanyIntro />
    <PortfolioShowcase managedProjects={managedProjects} />
    <ServicesShowcase />
    <IndustriesPreview />
    <ServiceFinder />
    <FeaturedWork projects={projects} />
    <WhyEdge />
    <ProcessSummary />
    <Technologies />
    <FaqPreview />
    <ContactPrompt />
    </HomeMiddle>
  </>;
}
