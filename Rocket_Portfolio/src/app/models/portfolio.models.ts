export type ProjectVisualPattern =
  | 'routes'
  | 'orbits'
  | 'grid'
  | 'signals'
  | 'constellation';

export type NavSectionId = 'hero' | 'journey' | 'work' | 'skills' | 'learning' | 'contact';

export type ProgressionStage = 'learn' | 'build' | 'improve';

export interface NavItem {
  id: Exclude<NavSectionId, 'hero'>;
  label: string;
}

export interface SectionCopy {
  eyebrow: string;
  title: string;
  lead: string;
}

export interface ProfileData {
  name: string;
  role: string;
  headline: string;
  tagline: string;
  launchCta: string;
  skipCta: string;
  email: string;
  socialLinks: ProfileLink[];
  location: string;
  aboutSummary: string;
  contactTitle: string;
  contactCopy: string;
}

export interface ProfileLink {
  label: string;
  url: string;
  note?: string;
}

export interface JourneyChapter {
  id: string;
  code: string;
  company: string;
  role: string;
  period: string;
  startYear: string;
  endYear: string;
  phaseLabel: string;
  scopeNote: string;
  threadStage: ProgressionStage;
  summary: string;
  focusAreas: string[];
  technologies: string[];
  relatedProjectIds: string[];
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectCaseStudy {
  context: string;
  engineeringFocus?: string;
  architectureNote?: string;
  /** Optional real-world challenge, decision, or lesson supplied by Rohit. */
  challenge?: string;
  decision?: string;
  lesson?: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  company: string;
  chapterId?: string;
  threadStage?: ProgressionStage;
  date: string;
  role: string;
  shortDescription: string;
  contributions: string[];
  technologies: string[];
  skillDomains?: Exclude<SkillGroupId, 'exploring'>[];
  /** Controls which procedural 3D destination sculpture emerges from the particle trail */
  pattern: ProjectVisualPattern;
  links?: ProjectLink[];
  caseStudy?: ProjectCaseStudy;
}

export type SkillGroupId = 'frontend' | 'engineering' | 'backend' | 'data' | 'exploring';

export interface SkillGroup {
  id: SkillGroupId;
  title: string;
  subtitle: string;
  isLearningGoal?: boolean;
  skills: string[];
}

export interface SkillMapNode {
  id: string;
  label: string;
  group: Exclude<SkillGroupId, 'exploring'>;
  x: number;
  y: number;
  primary?: boolean;
}

export interface SkillMapEdge {
  from: string;
  to: string;
}
