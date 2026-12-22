export type CheckerTab = 'url' | 'message' | 'image';

export type DemoRiskLevel = 'high' | 'caution' | 'low';

export interface DemoCheckResult {
  mode: CheckerTab;
  inputSummary: string;
  riskLevel: DemoRiskLevel;
  riskLabel: string;
  headline: string;
  signals: string[];
  nextSteps: string[];
  checkedAtLabel: string;
}

export interface DemoStatItem {
  id: string;
  label: string;
  badge: string;
  placeholderValue: string;
  description: string;
}

export interface HowItWorksStep {
  stepNumber: string;
  title: string;
  description: string;
  iconName: 'upload' | 'radar' | 'shieldCheck';
}

export interface FeatureItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
  iconName: 'globe' | 'message' | 'image' | 'shieldAlert';
  targetTab?: CheckerTab;
}

export interface ScamScenarioItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  redFlags: string[];
  exampleHook: string;
}

export interface SafetyTipItem {
  id: string;
  title: string;
  description: string;
}

export interface SafetyGuideItem {
  id: string;
  title: string;
  audience: string;
  summary: string;
  checklist: string[];
}

export type ModalTopic =
  | null
  | 'guides'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer';
