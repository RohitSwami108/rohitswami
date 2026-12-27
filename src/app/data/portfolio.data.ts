import {
  JourneyChapter,
  LearningReflection,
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
 * Edit profile details, the "Learning by building" reflection, career chapters,
 * skills, or append new projects in PROJECTS_DATA without changing layout code.
 *
 * Keep all entries strictly grounded in real CV facts and verified links.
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
  email: 'rohitswami171999@gmail.com',
  // Add verified external links (e.g. GitHub, LinkedIn) when ready:
  // { label: 'GitHub', url: 'https://github.com/your-handle' }
  socialLinks: [],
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
    threadStage: 'learn',
    threadNote: 'Learn — UI fundamentals & multi-channel APIs',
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
    relatedProjectIds: ['social-marketing-ads'],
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
    threadStage: 'build',
    threadNote: 'Build — Modular Angular & enterprise integrations',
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
    relatedProjectIds: ['ang-india'],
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
    threadStage: 'improve',
    threadNote: 'Improve — End-to-end APIs, data & state',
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
    relatedProjectIds: ['al-naboodah', 'saudia-traveler'],
    constellationAnchor: { x: 2.35, y: 0.15, z: 0.5 },
  },
];

/**
 * Editable public reflection shown beside the Journey timeline.
 */
export const LEARNING_REFLECTION: LearningReflection = {
  eyebrow: 'Progression Thread',
  heading: 'Learning by building',
  body: 'I’ve grown by learning through the work itself—starting in frontend development, taking on larger Angular applications, and steadily expanding into APIs and data. I’m continuing to build on that foundation through deeper study of testing, architecture, cloud, and system design.',
  stages: [
    {
      stage: 'learn',
      label: 'Learn',
      detail: 'UI craft, dashboards, and third-party API workflows',
    },
    {
      stage: 'build',
      label: 'Build',
      detail: 'Structured Angular components and SAP-connected flows',
    },
    {
      stage: 'improve',
      label: 'Improve',
      detail: 'Full-stack APIs, state handling, data, and system design study',
    },
  ],
};

/**
 * SELECTED WORK
 * ---------------------------------------------------------------------------
 * To add a new project, append a new ProjectItem object to this array.
 * Supported visual patterns: 'routes' | 'orbits' | 'grid' | 'signals' | 'constellation'
 * All caseStudy fields are optional and omitted gracefully if left blank.
 */
export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'al-naboodah',
    code: 'PRJ.01',
    title: 'AL NABOODAH',
    subtitle: 'B2B / B2B2B Travel Platform',
    company: 'Quadlabs Technologies',
    chapterId: 'quadlabs',
    threadStage: 'improve',
    date: 'November 2025',
    role: 'Full-Stack Software Developer',
    shortDescription:
      'Booking, reporting, and credit-limit management workflows built with reusable Angular 18 features, Signals, SignalR, and ASP.NET Core services.',
    contributions: [
      'Booking and management workflows across B2B and B2B2B travel flows.',
      'Reusable Angular 18 features built with Signals, Angular Material, and structured state handling.',
      'Responsive and multilingual UI layouts alongside report views and credit-limit management screens.',
      'REST API, SignalR, and Google Maps integrations paired with ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT.',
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
    skillDomains: ['frontend', 'engineering', 'backend', 'data'],
    pattern: 'routes',
    coordinates: 'CLUSTER 01 · 2025.11',
    links: [],
    caseStudy: {
      context:
        'An enterprise B2B / B2B2B travel platform at Quadlabs Technologies supporting booking operations, reporting, credit-limit management, and multilingual access.',
      architectureNote:
        'Angular 18 frontend using Angular Material, Signals, REST APIs, SignalR, and Google Maps connected to an ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT backend.',
      engineeringFocus:
        'Developing reusable Angular features, handling multilingual and responsive operational layouts, integrating real-time updates through SignalR, and improving performance and state handling.',
    },
  },
  {
    id: 'saudia-traveler',
    code: 'PRJ.02',
    title: 'SAUDIA Traveler',
    subtitle: 'B2B Travel Platform',
    company: 'Quadlabs Technologies',
    chapterId: 'quadlabs',
    threadStage: 'improve',
    date: 'November 2024',
    role: 'Software Developer',
    shortDescription:
      'Traveler profiles, booking history, multi-city options, price comparison, and ancillary service selection across a B2B travel portal.',
    contributions: [
      'Traveler profile and document management screens alongside booking history views.',
      'Price comparison and multi-city booking option flows within the customer portal.',
      'Ancillary service selection covering seat selection, baggage, meals, and lounge access.',
      'Google Analytics integration and REST API workflows backed by ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT.',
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
    skillDomains: ['frontend', 'backend', 'data'],
    pattern: 'orbits',
    coordinates: 'CLUSTER 02 · 2024.11',
    links: [],
    caseStudy: {
      context:
        'A B2B travel platform at Quadlabs Technologies centered on traveler profiles, booking management, multi-city options, and flight ancillary services.',
      architectureNote:
        'Angular 16, Angular Material, and SASS frontend paired with Google Analytics and an ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT backend.',
      engineeringFocus:
        'Coordinating multi-step traveler booking and ancillary workflows cleanly between customer portal interfaces, REST APIs, and relational data access.',
    },
  },
  {
    id: 'ang-india',
    code: 'PRJ.03',
    title: 'ANG India',
    subtitle: 'Sales & Service Support Platform',
    company: 'Cinntra Infotech',
    chapterId: 'cinntra',
    threadStage: 'build',
    date: 'March 2024',
    role: 'Front-End Developer',
    shortDescription:
      'Frontend workflows for ticket management, SAP integration, and guided system-selection tools built with Angular 17 and Google Maps.',
    contributions: [
      'Frontend features for ticket management within sales and service support operations.',
      'SAP integration workflows connecting UI views with structured API responses.',
      'System-selection tools built with responsive Angular 17 components and SASS.',
      'Google Maps integration and interactive frontend layout implementation.',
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
    skillDomains: ['frontend', 'engineering'],
    pattern: 'grid',
    coordinates: 'CLUSTER 03 · 2024.03',
    links: [],
    caseStudy: {
      context:
        'A sales and service support platform built at Cinntra Infotech for ticket management, guided system selection, and SAP-connected support workflows.',
      architectureNote:
        'Angular 17 frontend using TypeScript, JavaScript, HTML, CSS, SASS, Google Maps, and API workflows connected to SAP.',
      engineeringFocus:
        'Structuring responsive component workflows around ticket lifecycles, selection tools, and reliable API coordination with an enterprise SAP backend.',
    },
  },
  {
    id: 'social-marketing-ads',
    code: 'PRJ.04',
    title: 'Social Marketing Ads Campaign Platform',
    subtitle: 'Multi-Channel Campaign & Analytics Platform',
    company: 'ANSIT',
    chapterId: 'ansit',
    threadStage: 'learn',
    date: 'July 2022',
    role: 'Front-End Developer',
    shortDescription:
      'Campaign management and analytics dashboard workflows integrating multiple social and advertising APIs.',
    contributions: [
      'Frontend interfaces for campaign setup, management, and monitoring.',
      'Analytics dashboard views built with Angular 16, JavaScript, HTML, CSS, and SASS.',
      'Google Maps and API workflows associated with Meta, LinkedIn, Snapchat, Instagram, Indeed, and Google Ads.',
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
    skillDomains: ['frontend', 'engineering'],
    pattern: 'signals',
    coordinates: 'CLUSTER 04 · 2022.07',
    links: [],
    caseStudy: {
      context:
        'A social marketing and advertising campaign platform developed at ANSIT unifying multi-channel campaign management and analytics views.',
      architectureNote:
        'Angular 16 frontend using JavaScript, HTML, CSS, SASS, Google Maps, and integrations associated with Meta, LinkedIn, Snapchat, Instagram, Indeed, and Google Ads.',
      engineeringFocus:
        'Building clear frontend dashboard interfaces and managing consistent UI workflows across multiple external social and advertising APIs.',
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

/**
 * Connected skill constellation map coordinates (SVG viewBox 0 0 960 440)
 * Spaced cleanly so no labels clip, overlap, or require internal scrolling.
 */
export const SKILL_MAP_NODES: SkillMapNode[] = [
  // Frontend cluster (x: 40..280)
  { id: 'typescript', label: 'TypeScript', group: 'frontend', x: 105, y: 88 },
  { id: 'signals', label: 'Signals', group: 'frontend', x: 242, y: 92 },
  { id: 'angular', label: 'Angular', group: 'frontend', x: 168, y: 182, primary: true },
  { id: 'material', label: 'Angular Material', group: 'frontend', x: 96, y: 280 },
  { id: 'rxjs', label: 'RxJS / NgRx', group: 'frontend', x: 254, y: 274 },
  { id: 'sass', label: 'HTML / CSS / SASS', group: 'frontend', x: 158, y: 372 },

  // Engineering bridge (x: 320..495)
  { id: 'reusable', label: 'Reusable UI', group: 'engineering', x: 398, y: 112 },
  { id: 'perf', label: 'Lazy Loading & Perf', group: 'engineering', x: 398, y: 322 },
  { id: 'i18n', label: 'Responsive & i18n', group: 'engineering', x: 344, y: 396 },

  // Backend cluster (x: 470..715)
  { id: 'rest', label: 'REST APIs', group: 'backend', x: 506, y: 220, primary: true },
  { id: 'csharp', label: 'C#', group: 'backend', x: 604, y: 82 },
  { id: 'aspnet', label: 'ASP.NET Core', group: 'backend', x: 638, y: 176, primary: true },
  { id: 'di', label: 'Dependency Inj.', group: 'backend', x: 694, y: 92 },
  { id: 'jwt', label: 'JWT Auth', group: 'backend', x: 582, y: 312 },

  // Data cluster (x: 745..925)
  { id: 'efcore', label: 'EF Core', group: 'data', x: 786, y: 220, primary: true },
  { id: 'linq', label: 'LINQ', group: 'data', x: 750, y: 346 },
  { id: 'sql', label: 'SQL Server', group: 'data', x: 874, y: 304, primary: true },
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
