import {
  JourneyChapter,
  NavItem,
  ProfileData,
  ProjectItem,
  SectionCopy,
  SkillGroup,
  SkillMapEdge,
  SkillMapNode,
} from '../models/portfolio.models';

export const NAV_ITEMS: NavItem[] = [
  { id: 'journey', label: 'Experience' },
  { id: 'work', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'learning', label: 'Learning' },
  { id: 'contact', label: 'Contact' },
];

export const SECTION_COPY: Record<'journey' | 'work' | 'skills' | 'learning', SectionCopy> = {
  journey: {
    eyebrow: 'Experience',
    title: '2020 to present',
    lead: 'My scope grew steadily over time—from campaign interfaces and dashboards, into Angular service workflows, and now across APIs and data on travel platforms.',
  },
  work: {
    eyebrow: 'Selected work',
    title: 'Projects I’ve contributed to',
    lead: 'Travel, service-support, and marketing platforms built with product and engineering teams. Open any project for context, my contribution, and the stack used.',
  },
  skills: {
    eyebrow: 'Skills',
    title: 'What I work with',
    lead: 'Frontend, engineering practice, backend APIs, and data work together in day-to-day delivery. Choose a domain to highlight its tools and related projects.',
  },
  learning: {
    eyebrow: 'Next',
    title: 'What I’m learning',
    lead: 'Areas I am studying through steady self-improvement to strengthen the systems behind the features I build. None of these are claimed as completed expertise.',
  },
};

export const PROFILE_DATA: ProfileData = {
  name: 'Rohit Swami',
  role: 'Senior Full-Stack Developer',
  headline: 'I kept following the work further.',
  tagline:
    'I started with frontend work, learning how to make complex workflows clear for the people using them. As projects grew, I kept following the work further—through Angular architecture, APIs, and data. I’m still learning, improving, and taking on a wider part of the systems I help build.',
  launchCta: 'Start from 2020',
  skipCta: 'Jump to projects',
  email: 'rohitswami171999@gmail.com',
  socialLinks: [],
  location: 'Greater Noida',
  aboutSummary:
    'I like understanding the full path a request takes—from the screen someone uses, through the API that handles it, down to the data behind it.',
  contactTitle: 'Get in touch',
  contactCopy:
    'If you’re working on Angular applications, ASP.NET Core services, or enterprise web platforms, feel free to email me directly.',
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
    phaseLabel: 'Campaign management, dashboards & API integrations',
    scopeNote:
      'I built frontend interfaces, analytics dashboards, and third-party advertising integrations—getting comfortable turning busy workflows into clear, responsive screens.',
    threadStage: 'learn',
    summary:
      'I collaborated on frontend features for a social marketing and advertising campaign platform, focusing on campaign setup, dashboards, responsive styling, and connecting UI flows with multiple advertising APIs.',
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
  },
  {
    id: 'cinntra',
    code: '2022–2024',
    company: 'Cinntra Infotech',
    role: 'Front-End Developer',
    period: 'July 2022 – October 2024',
    startYear: '2022',
    endYear: '2024',
    phaseLabel: 'Angular applications, service workflows & SAP integration',
    scopeNote:
      'My scope widened into larger Angular applications, ticket and service workflows, and SAP-connected API integrations built alongside the team.',
    threadStage: 'build',
    summary:
      'I contributed Angular frontend work for sales and service support platforms—building ticket management screens, guided system-selection tools, reusable components, and API coordination with SAP.',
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
  },
  {
    id: 'quadlabs',
    code: '2024–Present',
    company: 'Quadlabs Technologies',
    role: 'Software Developer',
    period: 'November 2024 – Present',
    startYear: '2024',
    endYear: 'Present',
    phaseLabel: 'Angular & full-stack travel-platform work',
    scopeNote:
      'Now I work across both interface and backend—pairing reusable Angular 16–18 features with ASP.NET Core Web API, EF Core, and SQL Server on travel platforms.',
    threadStage: 'improve',
    summary:
      'With product and engineering teammates, I help build B2B and B2B2B travel platforms across Angular 16–18, Signals state handling, SignalR, and multilingual UI alongside ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT.',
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
  },
];

export const PROJECTS_DATA: ProjectItem[] = [
  // Optional caseStudy fields (challenge, decision, lesson) render automatically when filled in.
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
      'I contributed reusable Angular 18 booking, reporting, and credit-limit workflows with Signals, multilingual UI, SignalR, and ASP.NET Core APIs.',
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
    links: [],
    caseStudy: {
      context:
        'A B2B and B2B2B travel platform at Quadlabs Technologies supporting booking operations, reporting, credit-limit management, and multilingual access.',
      architectureNote:
        'Angular 18 frontend using Angular Material, Signals, REST APIs, SignalR, and Google Maps connected to ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT.',
      engineeringFocus:
        'Building reusable Angular features, supporting multilingual and responsive operational layouts, handling SignalR updates, and improving state handling and performance.',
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
      'I worked on traveler profiles, booking history, multi-city options, price comparison, and ancillary service selection across the customer portal.',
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
    links: [],
    caseStudy: {
      context:
        'A B2B travel platform at Quadlabs Technologies focused on traveler profiles, booking management, multi-city options, and flight ancillary services.',
      architectureNote:
        'Angular 16, Angular Material, and SASS frontend paired with Google Analytics and an ASP.NET Core Web API, C#, SQL Server, EF Core, LINQ, and JWT backend.',
      engineeringFocus:
        'Coordinating multi-step traveler booking and ancillary flows cleanly across portal UI, REST APIs, and relational data access.',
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
      'I built Angular 17 frontend workflows for ticket management, guided system selection, Google Maps views, and SAP-connected API endpoints.',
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
    links: [],
    caseStudy: {
      context:
        'A sales and service support platform at Cinntra Infotech covering ticket management, guided system selection, and SAP-connected workflows.',
      architectureNote:
        'Angular 17 frontend with TypeScript, JavaScript, HTML, CSS, SASS, Google Maps, and API integrations connected to SAP.',
      engineeringFocus:
        'Structuring responsive component workflows around ticket lifecycles, system-selection steps, and reliable API coordination.',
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
      'I built campaign management screens, analytics dashboards, and frontend workflows integrating several social and advertising APIs.',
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
    links: [],
    caseStudy: {
      context:
        'A social marketing and advertising campaign platform at ANSIT bringing multi-channel campaign management and analytics views together.',
      architectureNote:
        'Angular 16 frontend using JavaScript, HTML, CSS, SASS, Google Maps, and integrations associated with Meta, LinkedIn, Snapchat, Instagram, Indeed, and Google Ads.',
      engineeringFocus:
        'Keeping dashboard interfaces clear and responsive while coordinating consistent UI workflows across multiple external advertising APIs.',
    },
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    subtitle: 'Interfaces, Angular structure, and state handling',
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
    id: 'engineering',
    title: 'Engineering',
    subtitle: 'Day-to-day habits across UI and integration work',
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
    id: 'backend',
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
    title: 'Data',
    subtitle: 'Relational persistence and ORM queries',
    skills: ['SQL Server', 'Entity Framework Core', 'LINQ'],
  },
  {
    id: 'exploring',
    title: 'What I’m learning',
    subtitle: 'Ongoing study areas—not completed expertise',
    isLearningGoal: true,
    skills: [
      'Automated testing',
      'Architecture',
      'Docker',
      'CI/CD',
      'Azure',
      'Caching',
      'Messaging',
      'Observability',
      'System design',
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
