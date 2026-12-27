export type ProjectVisualPattern =
  | 'routes'
  | 'orbits'
  | 'grid'
  | 'signals'
  | 'constellation';

export type NavSectionId = 'hero' | 'journey' | 'work' | 'skills' | 'lab' | 'about' | 'contact';

export type CoreMaterialMode = 'surface' | 'wireframe' | 'points';

export type ProgressionStage = 'learn' | 'build' | 'improve';

export interface NavItem {
  id: Exclude<NavSectionId, 'hero' | 'lab'>;
  label: string;
  index: string;
}

export interface ProfileData {
  name: string;
  role: string;
  conceptTitle: string;
  tagline: string;
  heroStatus: string;
  email: string;
  socialLinks: ProfileLink[];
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
  threadStage: ProgressionStage;
  threadNote: string;
  coordinates: string;
  summary: string;
  focusAreas: string[];
  technologies: string[];
  /** Optional IDs linking this chapter directly to projects in PROJECTS_DATA */
  relatedProjectIds: string[];
  /** Normalized 3D anchor position used by the Three.js constellation */
  constellationAnchor: { x: number; y: number; z: number };
}

export interface LearningReflection {
  eyebrow: string;
  heading: string;
  body: string;
  stages: {
    stage: ProgressionStage;
    label: string;
    detail: string;
  }[];
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectCaseStudy {
  /** What the platform is for */
  context: string;
  /** Optional learning or engineering focus developed/improved */
  engineeringFocus?: string;
  /** Optional concise note on systems/integration pairing */
  architectureNote?: string;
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
  /** My contribution: CV-backed work performed */
  contributions: string[];
  /** Systems and technologies used */
  technologies: string[];
  /** Connected skill domains to link work back to the Skills map */
  skillDomains?: Exclude<SkillGroupId, 'exploring'>[];
  pattern: ProjectVisualPattern;
  coordinates: string;
  links?: ProjectLink[];
  caseStudy?: ProjectCaseStudy;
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
  /** ViewBox coordinates inside 960x440 SVG */
  x: number;
  y: number;
  primary?: boolean;
}

export interface SkillMapEdge {
  from: string;
  to: string;
}
