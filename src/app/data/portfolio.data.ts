import {
  DraftReflection,
  JourneyChapter,
  NavItem,
  ProfileData,
  ProjectItem,
  SkillGroup,
  SkillMapEdge,
  SkillMapNode,
} from '../models/portfolio.models';

/**
 * CENTRAL PORTFOLIO DATA FILE
 * ---------------------------------------------------------------------------
 * Update Rohit's profile, email, social links, personal reflection, timeline,
 * skills, or add new projects directly in this file without touching layout code.
 *
 * Guidelines kept intact:
 * - Only CV-backed facts and technologies are listed below.
 * - No fabricated metrics, client permissions, links, phone numbers, or events.
 */

export const NAV_ITEMS: NavItem[] = [
  { id: 'work', label: 'Work', index: '01' },
  { id: 'journey', label: 'Journey', index: '02' },
  { id: 'skills', label: 'Skills', index: '03' },
  { id: 'about', label: 'About', index: '04' },
  { id: 'contact', label: 'Contact', index: '05' },
];

export const PROFILE_DATA: ProfileData = {
  name: 'Rohit Swami',
  role: 'Senior Full-Stack Developer',
  conceptTitle: 'A System in Progress',
  tagline:
    'I build thoughtful web applications, growing from frontend craft into full-stack systems.',
  heroStatus: 'Angular · TypeScript · ASP.NET Core · SQL Server',
  /**
   * TODO (Rohit): Add your preferred public email address here.
   * No email file was present in the workspace, so this field is intentionally blank
   * rather than inventing an address.
   */
  email: 'rohitswami171999@gmail.com',
  /**
   * TODO (Rohit): Add verified links such as GitHub or LinkedIn when ready, e.g.:
   * { label: 'GitHub', url: 'https://github.com/your-handle' }
   */
  socialLinks: [],
  /** Optional: add a city or timezone label if you want it shown in the hero/contact. */
  location: 'Greater Noida',
  aboutLead:
    'I work across the interface and the API layer—turning multi-step business workflows into clear, maintainable Angular applications backed by ASP.NET Core and SQL Server.',
  aboutParagraphs: [
    'My work began in frontend development, building campaign dashboards, responsive UI systems, and third-party API integrations. Over time, that foundation expanded across Angular version upgrades, component architecture, and enterprise service platforms.',
    'Today at Quadlabs Technologies, I contribute across B2B and B2B2B travel platforms—connecting Angular 16–18 frontends, Signals-based state handling, SignalR, and Google Maps with ASP.NET Core Web API, Entity Framework Core, LINQ, JWT authentication, and SQL Server.',
    'I care about reusable structures, steady refinement, and learning through real engineering problems. Alongside day-to-day delivery, I am actively studying automated testing, system architecture, Docker, CI/CD, Azure, caching, messaging, observability, and system design.',
  ],
  aboutPrinciples: [
    {
      code: 'P.01',
      title: 'Frontend depth',
      description:
        'Reusable Angular components, responsive and multilingual interfaces, Angular Material, Signals, and structured state handling.',
    },
    {
      code: 'P.02',
      title: 'Full-stack continuity',
      description:
        'Bridging frontend workflows with ASP.NET Core Web APIs, REST integrations, JWT authentication, EF Core, LINQ, and SQL Server.',
    },
    {
      code: 'P.03',
      title: 'Steady progression',
      description:
        'Growing capability step by step through practical work, version migrations, and deliberate study of broader system design.',
    },
  ],
};

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: 'ansit',
    code: 'CH.01',
    company: 'ANSIT',
    role: 'Front-End Developer',
    period: 'May 2020 — July 2022',
    startYear: '2020',
    endYear: '2022',
    phaseLabel: 'Foundations & Frontend Craft',
    coordinates: 'NODE 01 · T+0.0',
    summary:
      'Built frontend features for a social marketing and advertising campaign platform, focusing on campaign management workflows, analytics dashboards, responsive UI, and integrations associated with multiple advertising platforms.',
    focusAreas: [
      'Campaign management interfaces and analytics dashboards',
      'Angular 16, JavaScript, HTML, CSS, and SASS implementation',
      'Google Maps and social/advertising API workflows (Meta, LinkedIn, Snapchat, Instagram, Indeed, Google Ads)',
    ],
    technologies: [
      'Angular 16',
      'JavaScript',
      'HTML',
      'CSS',
      'SASS',
      'Google Maps',
      'Advertising APIs',
    ],
    constellationAnchor: { x: -2.4, y: -0.6, z: 0.4 },
  },
  {
    id: 'cinntra',
    code: 'CH.02',
    company: 'Cinntra Infotech',
    role: 'Front-End Developer',
    period: 'July 2022 — October 2024',
    startYear: '2022',
    endYear: '2024',
    phaseLabel: 'Angular Systems & Integrations',
    coordinates: 'NODE 02 · T+2.2',
    summary:
      'Advanced into structured frontend engineering for sales and service support workflows—building ticket management features, system-selection tools, responsive components, and SAP-connected API workflows.',
    focusAreas: [
      'Ticket management and system-selection frontend features',
      'SAP integration and structured API workflows',
      'Responsive Angular 17 component development and styling with TypeScript and SASS',
    ],
    technologies: [
      'Angular 17',
      'TypeScript',
      'JavaScript',
      'HTML',
      'CSS',
      'SASS',
      'Google Maps',
      'SAP Integration',
    ],
    constellationAnchor: { x: 0.1, y: 0.75, z: -0.35 },
  },
  {
    id: 'quadlabs',
    code: 'CH.03',
    company: 'Quadlabs Technologies',
    role: 'Software Developer',
    period: 'November 2024 — Present',
    startYear: '2024',
    endYear: 'NOW',
    phaseLabel: 'Full-Stack Travel Platforms & APIs',
    coordinates: 'NODE 03 · T+4.5',
    summary:
      'Expanded into broader full-stack development across B2B and B2B2B travel platforms—building reusable Angular 16–18 features alongside ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, JWT, SignalR, and multilingual booking workflows.',
    focusAreas: [
      'Travel booking, traveler profile, credit-limit, and management workflows',
      'Reusable Angular features, Signals, performance and state handling, and multilingual UI',
      'ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, JWT, SignalR, and Google Analytics integration',
    ],
    technologies: [
      'Angular 18',
      'Angular 16',
      'TypeScript',
      'Signals',
      'Angular Material',
      'SignalR',
      'ASP.NET Core Web API',
      'C#',
      'SQL Server',
      'EF Core',
      'LINQ',
      'JWT',
    ],
    constellationAnchor: { x: 2.35, y: 0.15, z: 0.5 },
  },
];

export const DRAFT_REFLECTION: DraftReflection = {
  isDraft: true,
  label: 'Draft · Editable Placeholder',
  heading: 'What I learned along the way',
  placeholderBody:
    'This reflection space is intentionally reserved for Rohit’s own words. Replace DRAFT_REFLECTION in src/app/data/portfolio.data.ts with a short note on what shaped your engineering habits across frontend, integration, and full-stack work.',
  prompts: [
    'A technical habit that made complex Angular applications easier to maintain',
    'What changed in your thinking when moving from UI-only work into APIs and data models',
    'How you currently approach unfamiliar tools and ongoing learning',
  ],
};

/**
 * SELECTED WORK
 * ---------------------------------------------------------------------------
 * To add a new project, append a new ProjectItem object to this array.
 * Supported visual patterns: 'routes' | 'orbits' | 'grid' | 'signals' | 'constellation'
 */
export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'al-naboodah',
    code: 'PRJ.01',
    title: 'AL NABOODAH',
    subtitle: 'B2B / B2B2B Travel Platform',
    company: 'Quadlabs Technologies',
    date: 'November 2025',
    role: 'Full-Stack Software Developer',
    shortDescription:
      'Booking, reporting, and credit-limit management workflows built with reusable Angular 18 features, Signals, SignalR, and ASP.NET Core services.',
    contributions: [
      'Built and maintained booking and management workflows across B2B and B2B2B travel flows.',
      'Developed reusable Angular 18 features with Signals, Angular Material, and structured state/performance handling.',
      'Implemented responsive and multilingual UI layouts alongside report views and credit-limit management screens.',
      'Integrated REST APIs, SignalR real-time updates, Google Maps, and ASP.NET Core Web API endpoints backed by SQL Server, EF Core, LINQ, and JWT.',
    ],
    technologies: [
      'Angular 18',
      'TypeScript',
      'Angular Material',
      'Signals',
      'REST APIs',
      'SignalR',
      'Google Maps',
      'ASP.NET Core Web API',
      'C#',
      'SQL Server',
      'EF Core',
      'LINQ',
      'JWT',
    ],
    pattern: 'routes',
    coordinates: 'CLUSTER 01 · 2025.11',
    links: [],
    caseStudy: {
      overview:
        'An enterprise B2B / B2B2B travel platform developed at Quadlabs Technologies supporting booking operations, reporting, credit-limit management, and multilingual access.',
      architectureNote:
        'Angular 18 frontend using Angular Material, Signals, REST APIs, SignalR, and Google Maps paired with an ASP.NET Core Web API, C#, SQL Server, Entity Framework Core, LINQ, and JWT backend.',
      highlights: [
        'Reusable Angular feature modules designed for consistency across booking and administrative flows.',
        'Responsive and multilingual UI considerations across dense operational views.',
        'End-to-end API integration, real-time messaging via SignalR, and state/performance handling.',
      ],
      placeholderNote:
        'No public links or product screenshots are attached because this is a private commercial platform. Rohit can add approved details or diagrams in portfolio.data.ts.',
    },
  },
  {
    id: 'saudia-traveler',
    code: 'PRJ.02',
    title: 'SAUDIA Traveler',
    subtitle: 'B2B Travel Platform',
    company: 'Quadlabs Technologies',
    date: 'November 2024',
    role: 'Software Developer',
    shortDescription:
      'Traveler profiles, booking history, multi-city options, price comparison, and ancillary service selection across a B2B travel portal.',
    contributions: [
      'Implemented traveler profile and document management screens alongside booking history views.',
      'Worked on price comparison and multi-city booking option flows inside the customer portal.',
      'Built ancillary service selection experiences covering seat selection, baggage, meals, and lounge access.',
      'Integrated REST APIs, Google Analytics, and ASP.NET Core Web API services using C#, SQL Server, EF Core, LINQ, and JWT.',
    ],
    technologies: [
      'Angular 16',
      'TypeScript',
      'Angular Material',
      'SASS',
      'REST APIs',
      'ASP.NET Core Web API',
      'C#',
      'SQL Server',
      'EF Core',
      'LINQ',
      'JWT',
      'Google Analytics',
    ],
    pattern: 'orbits',
    coordinates: 'CLUSTER 02 · 2024.11',
    links: [],
    caseStudy: {
      overview:
        'A B2B travel platform at Quadlabs Technologies supporting corporate/agency traveler profiles, booking management, multi-city discovery, and optional flight services.',
      architectureNote:
        'Angular 16, Angular Material, and SASS frontend integrated with Google Analytics and an ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT backend.',
      highlights: [
        'Centralized traveler documents, profile details, and booking history.',
        'Price comparison and multi-city itinerary options.',
        'Ancillary flows spanning seats, baggage, meals, and lounge access.',
      ],
      placeholderNote:
        'Visual preview uses an abstract orbiting-node metaphor to represent ancillary traveler services rather than depicting proprietary UI.',
    },
  },
  {
    id: 'ang-india',
    code: 'PRJ.03',
    title: 'ANG India',
    subtitle: 'Sales & Service Support Platform',
    company: 'Cinntra Infotech',
    date: 'March 2024',
    role: 'Front-End Developer',
    shortDescription:
      'Frontend workflows for ticket management, SAP integration, and guided system-selection tools built with Angular 17 and Google Maps.',
    contributions: [
      'Developed frontend features for ticket management within sales and service support operations.',
      'Connected UI workflows with SAP integration endpoints and structured API responses.',
      'Built interactive system-selection tools and reusable responsive Angular 17 components.',
      'Implemented styling and layout architecture with TypeScript, JavaScript, HTML, CSS, SASS, and Google Maps.',
    ],
    technologies: [
      'Angular 17',
      'TypeScript',
      'JavaScript',
      'HTML',
      'CSS',
      'SASS',
      'Google Maps',
      'SAP Integration',
    ],
    pattern: 'grid',
    coordinates: 'CLUSTER 03 · 2024.03',
    links: [],
    caseStudy: {
      overview:
        'A sales and service support platform built at Cinntra Infotech to streamline ticket handling, SAP-backed workflows, and guided system selection.',
      architectureNote:
        'Angular 17 frontend using TypeScript, SASS, Google Maps, and API-driven integration workflows connecting to SAP.',
      highlights: [
        'Structured ticket-management interfaces designed for repeatable service operations.',
        'System-selection tooling built from responsive, modular frontend components.',
        'API workflow integration coordinating frontend views with SAP data.',
      ],
      placeholderNote:
        'Visual preview uses an abstract grid-and-panel metaphor representing linked support tickets.',
    },
  },
  {
    id: 'social-marketing-ads',
    code: 'PRJ.04',
    title: 'Social Marketing Ads Campaign Platform',
    subtitle: 'Multi-Channel Campaign & Analytics Platform',
    company: 'ANSIT',
    date: 'July 2022',
    role: 'Front-End Developer',
    shortDescription:
      'Campaign management and analytics dashboard workflows integrating multiple social and advertising APIs.',
    contributions: [
      'Built frontend interfaces for campaign setup, management, and monitoring.',
      'Implemented analytics dashboard views using Angular 16, JavaScript, HTML, CSS, and SASS.',
      'Integrated Google Maps alongside social and advertising API workflows associated with Meta, LinkedIn, Snapchat, Instagram, Indeed, and Google Ads.',
    ],
    technologies: [
      'Angular 16',
      'JavaScript',
      'HTML',
      'CSS',
      'SASS',
      'Google Maps',
      'Meta API',
      'LinkedIn API',
      'Snapchat API',
      'Instagram API',
      'Indeed API',
      'Google Ads API',
    ],
    pattern: 'signals',
    coordinates: 'CLUSTER 04 · 2022.07',
    links: [],
    caseStudy: {
      overview:
        'A campaign management and analytics platform developed at ANSIT bringing together multi-channel advertising and social API workflows in one frontend workspace.',
      architectureNote:
        'Angular 16 frontend with JavaScript, SASS, Google Maps, and integrations associated with Meta, LinkedIn, Snapchat, Instagram, Indeed, and Google Ads.',
      highlights: [
        'Unified frontend workflows for managing campaigns across multiple platforms.',
        'Analytics dashboard views presenting structured campaign data.',
        'Location-aware UI enhancements using Google Maps.',
      ],
      placeholderNote:
        'Visual preview uses converging signal paths as an abstract metaphor for multi-channel campaign feeds.',
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    code: 'SK.01',
    title: 'Frontend',
    subtitle: 'Core UI engineering, component architecture, and state patterns',
    skills: [
      'Angular',
      'TypeScript',
      'JavaScript',
      'HTML',
      'CSS / SASS',
      'Angular Material',
      'Signals',
      'NgRx',
      'RxJS',
    ],
  },
  {
    id: 'backend',
    code: 'SK.02',
    title: 'Backend',
    subtitle: 'API design, service composition, and authentication',
    skills: [
      'C#',
      'ASP.NET Core Web API',
      'REST APIs',
      'Dependency Injection',
      'JWT',
    ],
  },
  {
    id: 'data',
    code: 'SK.03',
    title: 'Data',
    subtitle: 'Relational persistence, querying, and ORM workflows',
    skills: ['SQL Server', 'Entity Framework Core', 'LINQ'],
  },
  {
    id: 'engineering',
    code: 'SK.04',
    title: 'Engineering',
    subtitle: 'Cross-cutting habits applied across delivery',
    skills: [
      'Reusable Components',
      'Lazy Loading',
      'Performance Optimization',
      'API Integration',
      'Responsive UI',
      'Multilingual UI',
    ],
  },
  {
    id: 'exploring',
    code: 'NX.05',
    title: 'Exploring next',
    subtitle: 'Active learning goals — not yet claimed as completed expertise',
    isLearningGoal: true,
    skills: [
      'Automated Testing',
      'Architecture',
      'Docker',
      'CI/CD',
      'Azure',
      'Caching',
      'Messaging',
      'Observability',
      'System Design',
    ],
  },
];

/** Connected skill constellation map coordinates (SVG viewBox 0 0 900 420) */
export const SKILL_MAP_NODES: SkillMapNode[] = [
  // Frontend cluster (left)
  { id: 'angular', label: 'Angular', group: 'frontend', x: 165, y: 155, primary: true },
  { id: 'typescript', label: 'TypeScript', group: 'frontend', x: 92, y: 80 },
  { id: 'material', label: 'Angular Material', group: 'frontend', x: 75, y: 245 },
  { id: 'signals', label: 'Signals', group: 'frontend', x: 245, y: 78 },
  { id: 'rxjs', label: 'RxJS / NgRx', group: 'frontend', x: 265, y: 240 },
  { id: 'sass', label: 'HTML / CSS / SASS', group: 'frontend', x: 155, y: 328 },

  // Engineering bridge (upper & lower center)
  { id: 'reusable', label: 'Reusable UI', group: 'engineering', x: 382, y: 108 },
  { id: 'perf', label: 'Lazy Loading & Perf', group: 'engineering', x: 382, y: 318 },
  { id: 'i18n', label: 'Responsive & i18n', group: 'engineering', x: 295, y: 365 },

  // Backend cluster (center-right)
  { id: 'rest', label: 'REST APIs', group: 'backend', x: 468, y: 205, primary: true },
  { id: 'aspnet', label: 'ASP.NET Core', group: 'backend', x: 615, y: 155, primary: true },
  { id: 'csharp', label: 'C#', group: 'backend', x: 585, y: 68 },
  { id: 'di', label: 'Dependency Inj.', group: 'backend', x: 705, y: 78 },
  { id: 'jwt', label: 'JWT Auth', group: 'backend', x: 545, y: 292 },

  // Data cluster (right)
  { id: 'efcore', label: 'EF Core', group: 'data', x: 745, y: 215, primary: true },
  { id: 'linq', label: 'LINQ', group: 'data', x: 695, y: 318 },
  { id: 'sql', label: 'SQL Server', group: 'data', x: 822, y: 300, primary: true },
];

export const SKILL_MAP_EDGES: SkillMapEdge[] = [
  { from: 'typescript', to: 'angular' },
  { from: 'material', to: 'angular' },
  { from: 'signals', to: 'angular' },
  { from: 'rxjs', to: 'angular' },
  { from: 'sass', to: 'material' },
  { from: 'sass', to: 'i18n' },
  { from: 'angular', to: 'reusable' },
  { from: 'angular', to: 'perf' },
  { from: 'signals', to: 'reusable' },
  { from: 'rxjs', to: 'rest' },
  { from: 'reusable', to: 'rest' },
  { from: 'perf', to: 'rest' },
  { from: 'i18n', to: 'perf' },
  { from: 'rest', to: 'aspnet' },
  { from: 'jwt', to: 'rest' },
  { from: 'jwt', to: 'aspnet' },
  { from: 'csharp', to: 'aspnet' },
  { from: 'di', to: 'aspnet' },
  { from: 'aspnet', to: 'efcore' },
  { from: 'efcore', to: 'linq' },
  { from: 'efcore', to: 'sql' },
  { from: 'linq', to: 'sql' },
];
