// Central portfolio registry types. Adding a project = adding one entry in projects.ts
// (plus, when it becomes interactive, one line in features/portfolio/demoRegistry.ts).
export type Bi = { ar: string; en: string };
export type BiList = { ar: string[]; en: string[] };

export type PortfolioServiceSlug =
  | 'websites' | 'ecommerce' | 'mobile-apps' | 'social-media' | 'store-operations'
  | 'logistics' | 'manufacturing' | 'retail' | 'delivery' | 'accounting' | 'automation-ai';

export type ProjectType = 'website' | 'store' | 'mobile-app' | 'admin-system' | 'ai-system';

/** live = fully interactive demo tested; in-progress = partially built; planned = registry entry only. */
export type ProjectStatus = 'live' | 'in-progress' | 'planned';

export type PortfolioService = {
  slug: PortfolioServiceSlug;
  order: number;
  name: Bi;
  tagline: Bi;
  intro: Bi;
  problems: BiList;
  audiences: BiList;
  features: BiList;
  phases: BiList;
  tech: string[];
  icon: string;
  accent: string;
};

export type PortfolioProject = {
  id: string;
  number: number;
  slug: string;
  name: Bi;
  service: PortfolioServiceSlug;
  sector: Bi;
  type: ProjectType;
  status: ProjectStatus;
  summary: Bi;
  description: Bi;
  problem: Bi;
  solution: Bi;
  identity: { colors: string[]; mood: Bi; mark: string };
  tech: string[];
  features: BiList;
  /** Names of the programmed screens (not screenshots). */
  screens: BiList;
  /** Optional poster images / walkthrough video. Previews are rendered from `identity` when absent. */
  images?: string[];
  video?: string;
  /** How the live demo is delivered: a code-split React app or an isolated static site. */
  demo?: { kind: 'react' } | { kind: 'static'; src: string };
};
