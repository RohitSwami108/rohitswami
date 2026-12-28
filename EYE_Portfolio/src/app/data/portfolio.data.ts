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
 * Update profile details, the "Learning by building" reflection, career
 * chapters, skills, or append new projects in PROJECTS_DATA without changing
 * layout code.
 *
 * LOCATION NOTE:
 * The workspace currently holds 'Greater Noida'. The supplied CV lists
 * 'Gurugram, India'. Confirm which city you want published and update
 * PROFILE_DATA.location below.
 */

export const NAV_ITEMS: NavItem[] = [
  { id: 'work', label: 'Work', index: '01' },
  { id: 'journey', label: 'Path', index: '02' },
  { id: 'skills', label: 'Skills', index: '03' },
  { id: 'about', label: 'About', index: '04' },
  { id: 'contact', label: 'Contact', index: '05' },
];

export const PROFILE_DATA: ProfileData = {
  name: 'Rohit Swami',
  role: 'Senior Full-Stack Developer',
  conceptTitle: 'I kept going past the screen.',
  tagline:
    'I started in frontend development. Over time, I followed the work further—into larger Angular applications, APIs, and data. Now I help build travel platforms across the interface and the systems behind it.',
  heroStatus: 'Angular · TypeScript · ASP.NET Core · SQL Server',
  email: 'rohitswami171999@gmail.com',
  // Add verified external links (e.g. GitHub, LinkedIn) when ready.
  socialLinks: [],
  // Verify before publishing: current workspace value is 'Greater Noida', CV states 'Gurugram, India'.
  location: 'Greater Noida',
  aboutLead:
    'I like understanding the full path a request takes—from the screen someone interacts with, through the API that handles it, down to the data that backs it.',
  aboutParagraphs: [
    'My work started on the frontend, building campaign management interfaces, analytics dashboards, and third-party advertising integrations. That gave me a strong respect for clear layouts, responsive behavior, and details that actually help people finish a task.',
    'At Cinntra Infotech, the scope widened into larger Angular applications, ticket and service workflows, system-selection tools, and SAP-connected API integrations.',
    'Today at Quadlabs Technologies, I contribute across B2B and B2B2B travel platforms—working with Angular 16–18, Signals, Angular Material, SignalR, and Google Maps alongside ASP.NET Core Web API, C#, Entity Framework Core, LINQ, JWT authentication, and SQL Server.',
  ],
  aboutPrinciples: [],
};

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: 'ansit',
    code: '2020–2022',
    company: 'ANSIT',
    role: 'Front-End Developer',
    period: 'May 2020 – July 2022',
    startYear: '2020',
    endYear: '2022',
    phaseLabel: 'Campaign interfaces & dashboards',
    threadStage: 'learn',
    threadNote: 'Frontend foundations and third-party APIs',
    coordinates: 'May 2020 – Jul 2022',
    summary:
      'Built frontend features for a social marketing and advertising campaign platform—working on campaign management interfaces, analytics dashboards, responsive styling, and integrations associated with several advertising platforms.',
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
    code: '2022–2024',
    company: 'Cinntra Infotech',
    role: 'Front-End Developer',
    period: 'July 2022 – October 2024',
    startYear: '2022',
    endYear: '2024',
    phaseLabel: 'Larger Angular applications & SAP workflows',
    threadStage: 'build',
    threadNote: 'Modular Angular work and service integrations',
    coordinates: 'Jul 2022 – Oct 2024',
    summary:
      'Contributed to Angular frontend work for sales and service support platforms—building ticket management features, system-selection tools, responsive components, and SAP-connected API workflows.',
    focusAreas: [
      'Ticket management and system-selection frontend features',
      'SAP integration and structured API workflows',
      'Responsive Angular 17 component development with TypeScript and SASS',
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
    code: '2024–Present',
    company: 'Quadlabs Technologies',
    role: 'Software Developer',
    period: 'November 2024 – Present',
    startYear: '2024',
    endYear: 'Present',
    phaseLabel: 'Travel platforms across interface, API, and data',
    threadStage: 'improve',
    threadNote: 'Angular and full-stack travel-platform work',
    coordinates: 'Nov 2024 – Present',
    summary:
      'Help build B2B and B2B2B travel platforms across the frontend and backend—contributing reusable Angular 16–18 features, Signals state handling, SignalR, and multilingual UI alongside ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT.',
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

export const LEARNING_REFLECTION: LearningReflection = {
  eyebrow: 'How it grew',
  heading: 'Learning by doing the work',
  body: 'I’ve grown by following the work itself—starting in frontend development, taking on larger Angular applications, and steadily expanding into APIs and data. I’m continuing to build on that foundation through deeper study of automated testing, architecture, Docker, cloud, and system design.',
  stages: [
    {
      stage: 'learn',
      label: 'Frontend',
      detail: 'Campaign UI, dashboards, and third-party APIs',
    },
    {
      stage: 'build',
      label: 'Angular & Integrations',
      detail: 'Larger applications, service flows, and SAP-connected APIs',
    },
    {
      stage: 'improve',
      label: 'Full-Stack',
      detail: 'Travel platforms across UI, APIs, state, and SQL Server',
    },
  ],
};

/**
 * SELECTED WORK
 * ---------------------------------------------------------------------------
 * Append a new ProjectItem object here to add a project without editing layout code.
 * Patterns: 'routes' | 'orbits' | 'grid' | 'signals' | 'constellation'
 */
export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'al-naboodah',
    code: '01',
    title: 'AL NABOODAH',
    subtitle: 'B2B / B2B2B Travel Platform',
    company: 'Quadlabs Technologies',
    chapterId: 'quadlabs',
    threadStage: 'improve',
    date: 'November 2025',
    role: 'Software Developer',
    shortDescription:
      'Booking, reporting, and credit-limit management workflows built with reusable Angular 18 features, Signals, SignalR, and ASP.NET Core services.',
    contributions: [
      'Contributed to booking and management workflows across B2B and B2B2B travel flows.',
      'Built reusable Angular 18 features using Signals, Angular Material, and structured state handling.',
      'Implemented responsive and multilingual UI layouts alongside report views and credit-limit management screens.',
      'Worked on REST API, SignalR, and Google Maps integrations paired with ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT.',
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
    coordinates: 'Quadlabs · Nov 2025',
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
    code: '02',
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
      'Contributed to traveler profile and document management screens alongside booking history views.',
      'Worked on price comparison and multi-city booking option flows within the customer portal.',
      'Built ancillary service selection experiences covering seat selection, baggage, meals, and lounge access.',
      'Worked on Google Analytics integration and REST API workflows backed by ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT.',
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
    coordinates: 'Quadlabs · Nov 2024',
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
    code: '03',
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
      'Built frontend features for ticket management within sales and service support operations.',
      'Connected UI workflows with SAP integration endpoints and structured API responses.',
      'Developed system-selection tools with responsive Angular 17 components and SASS.',
      'Implemented Google Maps integration and interactive frontend layouts.',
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
    coordinates: 'Cinntra · Mar 2024',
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
    code: '04',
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
      'Built frontend interfaces for campaign setup, management, and monitoring.',
      'Contributed to analytics dashboard views built with Angular 16, JavaScript, HTML, CSS, and SASS.',
      'Worked on Google Maps and API workflows associated with Meta, LinkedIn, Snapchat, Instagram, Indeed, and Google Ads.',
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
    coordinates: 'ANSIT · Jul 2022',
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
    code: 'Frontend',
    title: 'Frontend',
    subtitle: 'Interfaces, Angular architecture, and state patterns',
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
    code: 'Backend',
    title: 'Backend',
    subtitle: 'APIs, services, and authentication',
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
    code: 'Data',
    title: 'Data',
    subtitle: 'Relational persistence and ORM queries',
    skills: ['SQL Server', 'Entity Framework Core', 'LINQ'],
  },
  {
    id: 'engineering',
    code: 'Practice',
    title: 'Engineering',
    subtitle: 'Cross-cutting habits applied day to day',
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
    code: 'Next',
    title: 'What I’m learning',
    subtitle: 'Areas I’m actively studying—not yet claimed as completed expertise',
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

export const SKILL_MAP_NODES: SkillMapNode[] = [
  { id: 'typescript', label: 'TypeScript', group: 'frontend', x: 105, y: 88 },
  { id: 'signals', label: 'Signals', group: 'frontend', x: 242, y: 92 },
  { id: 'angular', label: 'Angular', group: 'frontend', x: 168, y: 182, primary: true },
  { id: 'material', label: 'Angular Material', group: 'frontend', x: 96, y: 280 },
  { id: 'rxjs', label: 'RxJS / NgRx', group: 'frontend', x: 254, y: 274 },
  { id: 'sass', label: 'HTML / CSS / SASS', group: 'frontend', x: 158, y: 372 },

  { id: 'reusable', label: 'Reusable UI', group: 'engineering', x: 398, y: 112 },
  { id: 'perf', label: 'Lazy Loading & Perf', group: 'engineering', x: 398, y: 322 },
  { id: 'i18n', label: 'Responsive & i18n', group: 'engineering', x: 344, y: 396 },

  { id: 'rest', label: 'REST APIs', group: 'backend', x: 506, y: 220, primary: true },
  { id: 'csharp', label: 'C#', group: 'backend', x: 604, y: 82 },
  { id: 'aspnet', label: 'ASP.NET Core', group: 'backend', x: 638, y: 176, primary: true },
  { id: 'di', label: 'Dependency Inj.', group: 'backend', x: 694, y: 92 },
  { id: 'jwt', label: 'JWT Auth', group: 'backend', x: 582, y: 312 },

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
