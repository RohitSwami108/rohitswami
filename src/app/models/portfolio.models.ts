export type ProjectVisualPattern =
  | 'routes'
  | 'orbits'
  | 'grid'
  | 'signals'
  | 'constellation';

export type NavSectionId = 'hero' | 'journey' | 'work' | 'skills' | 'about' | 'contact';

export interface NavItem {
  id: Exclude<NavSectionId, 'hero'>;
  label: string;
  index: string;
}

export interface ProfileData {
  name: string;
  role: string;
  conceptTitle: string;
  tagline: string;
  heroStatus: string;
  /** Replace with Rohit's verified email address (e.g. 'name@domain.com'). Leave empty to display an editable draft prompt. */
  email: string;
  /** Add verified social/profile links here only when Rohit wants them published. */
  socialLinks: ProfileLink[];
  /** Editable location note (leave empty to hide). */
  location: string;
  aboutLead: string;
  aboutParagraphs: string[];
  aboutPrinciples: AboutPrinciple[];
}

export interface ProfileLink {
  label: string;
  url: string;
  note?: string;
}

export interface AboutPrinciple {
  code: string;
  title: string;
  description: string;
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
  coordinates: string;
  summary: string;
  focusAreas: string[];
  technologies: string[];
  /** Normalized 3D anchor position used by the Three.js constellation */
  constellationAnchor: { x: number; y: number; z: number };
}

export interface DraftReflection {
  isDraft: boolean;
  label: string;
  heading: string;
  placeholderBody: string;
  prompts: string[];
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  company: string;
  date: string;
  role: string;
  shortDescription: string;
  contributions: string[];
  technologies: string[];
  pattern: ProjectVisualPattern;
  coordinates: string;
  /** Optional external/live/repository links — leave empty when restricted or private. */
  links?: ProjectLink[];
  /** Optional extended case study sections Rohit can expand over time. */
  caseStudy?: {
    overview: string;
    architectureNote?: string;
    highlights: string[];
    placeholderNote?: string;
  };
}

export type SkillGroupId = 'frontend' | 'backend' | 'data' | 'engineering' | 'exploring';

export interface SkillGroup {
  id: SkillGroupId;
  code: string;
  title: string;
  subtitle: string;
  isLearningGoal?: boolean;
  skills: string[];
}

export interface SkillMapNode {
  id: string;
  label: string;
  group: Exclude<SkillGroupId, 'exploring'>;
  /** ViewBox coordinates inside 900x440 SVG */
  x: number;
  y: number;
  primary?: boolean;
}

export interface SkillMapEdge {
  from: string;
  to: string;
}
