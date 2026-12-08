export type PlanTier = "FREE" | "STARTER" | "PRO" | "PREMIUM" | "LEGACY";

export const PLAN_RANK: Record<PlanTier, number> = {
  FREE: 0,
  STARTER: 1,
  PRO: 2,
  PREMIUM: 3,
  LEGACY: 99,
};

export type GatedFeature =
  | "documentManagement"
  | "documentImport"
  | "imageInsertion"
  | "export.png"
  | "export.pdf"
  | "export.zip"
  | "export.quality.ultra"
  | "allFonts"
  | "allPapers"
  | "paperFormats"
  | "handwritingVariation"
  | "alternateForms"
  | "paperTexture"
  | "inkFlowVariation"
  | "customFonts"
  | "advancedShapes"
  | "export.quality.4k"
  | "aiEssayGeneration"
  | "skipCreditChecks";

export const FEATURE_MIN_TIER: Record<GatedFeature, PlanTier> = {
  documentManagement: "STARTER",
  documentImport: "STARTER",
  imageInsertion: "STARTER",
  "export.png": "STARTER",
  "export.pdf": "PRO",
  "export.zip": "FREE",
  "export.quality.ultra": "PRO",
  allFonts: "PRO",
  allPapers: "PRO",
  paperFormats: "PRO",
  handwritingVariation: "PRO",
  alternateForms: "PRO",
  paperTexture: "STARTER",
  inkFlowVariation: "STARTER",
  customFonts: "PREMIUM",
  advancedShapes: "PREMIUM",
  "export.quality.4k": "PREMIUM",
  aiEssayGeneration: "PREMIUM",
  skipCreditChecks: "LEGACY",
};

export function hasFeatureAccess(
  _plan?: PlanTier | undefined | null,
  _feature?: GatedFeature,
): boolean {
  // All features are permanently free for every user.
  return true;
}

export interface PaperSettings {
  format_id: "a4" | "a5" | "a3" | "letter" | "legal";
  orientation: "portrait" | "landscape";
  style_id: string;
  template_id: string | null;
  random_template_scenes: boolean;
  template_scene_start_side: "left" | "right";
  template_scene_include_opening_page: boolean;
  template_scene_framing: "wide" | "close" | "closest";
  mirror_paper_background: boolean;
}

export interface FontSettings {
  family: number | string;
  size: number;
  line_height: number;
  letter_spacing: number;
  word_spacing: number;
  color?: string;
}

export interface EffectsSettings {
  enable_handwriting_variation: boolean;
  handwriting_variation_amount: number;
  enable_alternate_forms: boolean;
  enable_word_placement: boolean;
  word_placement_amount: number;
  enable_natural_line_starts: boolean;
  natural_line_starts_amount: number;
  enable_natural_line_spacing: boolean;
  natural_line_spacing_amount: number;
  enable_blur: boolean;
  blur_amount: number;
  enable_paper_shading: boolean;
  shading_amount: number;
  enable_paper_texture: boolean;
  paper_texture: number;
  texture_amount: number;
  enable_text_fade: boolean;
  ink_amount: number;
  enable_inkflow: boolean;
}

export interface GeneralSettings {
  margin_left: number;
  margin_right: number;
  margin_top: number;
  margin_bottom: number;
  margin_mirror: boolean;
  enable_letter_rotation: boolean;
  enable_hyphenation: boolean;
  letter_rotation_range: number;
  scale_factor: number;
  paragraph_spacing: number;
  margin_mode: "style" | "custom";
  transparent: boolean;
  variation_seed: number;
}

export interface HandwritingSettings {
  schema_version: 5;
  paper: PaperSettings;
  font: FontSettings;
  effects: EffectsSettings;
  general: GeneralSettings;
}

export interface FontDefinition {
  id: number;
  label: string;
  cssFamily: string;
  primaryFile: string;
  blendFiles: string[];
  tier: "FREE";
  slantDeg: number;
  weight: number;
  scripts: string[];
  sampleNote: string;
}

export interface PaperPageBox {
  xPct: number;
  yPct: number;
  wPct: number;
  hPct: number;
}

export interface PageHeaderFooter {
  headerLeft: string;
  headerRight: string;
  footerLeft: string;
  footerRight: string;
  repeatHeader: boolean;
  repeatFooter: boolean;
}

export interface RuledGridSpec {
  headerTopPct: number;
  headerBottomPct: number;
  firstBodyLinePct: number;
  lineStepPct: number;
  lastBodyLinePct: number;
  leftMarginLinePct: number;
  footerBaselinePct: number;
}

export interface PaperStyleDefinition {
  id: string;
  label: string;
  mode: "print" | "photo";
  tier: "FREE";
  ruling: "plain" | "college_ruled" | "wide_ruled" | "squared_5mm" | "dot_grid" | "margin_exam";
  canvasAsset?: string;
  overlayRuling?: boolean;
  pageBox?: PaperPageBox;
  ruledGrid?: RuledGridSpec;
  defaultMarginsMm: { top: number; right: number; bottom: number; left: number };
}

export interface PaperFormatDefinition {
  id: PaperSettings["format_id"];
  label: string;
  widthMm: number;
  heightMm: number;
  tier: "FREE";
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  provider: "google" | "email";
  planCode: PlanTier;
}

export interface EntitlementsResponse {
  planCode: PlanTier;
  creditsRemaining: number;
  aiCreditsRemaining: number;
  maxPagesPerDocument: number;
  features: Record<GatedFeature, boolean>;
}

export interface RenderedPageItem {
  page_number: number;
  image_url: string;
  run_id: string;
}

export interface SavedDocumentSummary {
  id: string;
  title: string;
  updatedAt: number;
  revision: number;
  pageCount?: number;
}

export interface SavedDocumentFull extends SavedDocumentSummary {
  text: string;
  headerFooter?: PageHeaderFooter;
  settings: HandwritingSettings;
  freeMarks: FreeMarkStroke[];
}

export interface FreeMarkStroke {
  id: string;
  page: number;
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
}
