import type {
  FontDefinition,
  HandwritingSettings,
  PageHeaderFooter,
  PaperFormatDefinition,
  PaperStyleDefinition,
} from "./types";

export const DEFAULT_HEADER_FOOTER: PageHeaderFooter = {
  headerLeft: "",
  headerRight: "",
  footerLeft: "",
  footerRight: "",
  repeatHeader: false,
  repeatFooter: true,
};

export const DEFAULT_HANDWRITING_SETTINGS: HandwritingSettings = {
  schema_version: 5,
  paper: {
    format_id: "a4",
    orientation: "portrait",
    style_id: "plain_white",
    template_id: null,
    random_template_scenes: false,
    template_scene_start_side: "left",
    template_scene_include_opening_page: false,
    template_scene_framing: "closest",
    mirror_paper_background: false,
  },
  font: {
    family: 7,
    size: 26,
    line_height: 1.35,
    letter_spacing: 0,
    word_spacing: 0,
    color: "#1C212E",
  },
  effects: {
    enable_handwriting_variation: true,
    handwriting_variation_amount: 0.7,
    enable_alternate_forms: true,
    enable_word_placement: true,
    word_placement_amount: 0.25,
    enable_natural_line_starts: true,
    natural_line_starts_amount: 0.2,
    enable_natural_line_spacing: true,
    natural_line_spacing_amount: 0.15,
    enable_blur: false,
    blur_amount: 0.25,
    enable_paper_shading: false,
    shading_amount: 0.2,
    enable_paper_texture: false,
    paper_texture: 1,
    texture_amount: 0.25,
    enable_text_fade: false,
    ink_amount: 0,
    enable_inkflow: true,
  },
  general: {
    margin_left: 18,
    margin_right: 15,
    margin_top: 15,
    margin_bottom: 12,
    margin_mirror: false,
    enable_letter_rotation: true,
    enable_hyphenation: false,
    letter_rotation_range: 4,
    scale_factor: 3,
    paragraph_spacing: 0,
    margin_mode: "custom",
    transparent: false,
    variation_seed: 461029,
  },
};

export const FONT_CATALOG: FontDefinition[] = [
  {
    id: 1,
    label: "Font 1 (Neat Student Print Mix)",
    cssFamily: "'Patrick Hand', cursive",
    primaryFile: "PatrickHand-Regular.ttf",
    blendFiles: [
      "PatrickHand-Regular.ttf",
      "Handlee-Regular.ttf",
      "IndieFlower-Regular.ttf",
      "TheGirlNextDoor.ttf",
    ],
    tier: "FREE",
    slantDeg: 0,
    weight: 400,
    scripts: ["Latin"],
    sampleNote: "Clear upright print blending 4 neat human pen styles",
  },
  {
    id: 2,
    label: "Font 2 (Lecture Ballpoint Mix)",
    cssFamily: "'Kalam', cursive",
    primaryFile: "Kalam-Regular.ttf",
    blendFiles: [
      "Kalam-Regular.ttf",
      "Handlee-Regular.ttf",
      "NothingYouCouldDo.ttf",
      "BadScript-Regular.ttf",
    ],
    tier: "FREE",
    slantDeg: -2,
    weight: 400,
    scripts: ["Latin", "Cyrillic"],
    sampleNote: "Natural ballpoint rhythm mixing 4 lecture-note pen styles",
  },
  {
    id: 3,
    label: "Font 3 (Slanted Notebook Mix)",
    cssFamily: "'Bad Script', cursive",
    primaryFile: "BadScript-Regular.ttf",
    blendFiles: [
      "BadScript-Regular.ttf",
      "ShadowsIntoLightTwo-Regular.ttf",
      "CoveredByYourGrace.ttf",
      "Neucha.ttf",
    ],
    tier: "FREE",
    slantDeg: -3,
    weight: 400,
    scripts: ["Latin", "Cyrillic"],
    sampleNote: "Relaxed rightward slant blending 4 natural cursive-print hands",
  },
  {
    id: 4,
    label: "Font 4 (Fine-Tip Pen Mix)",
    cssFamily: "'Sue Ellen Francisco', cursive",
    primaryFile: "SueEllenFrancisco-Regular.ttf",
    blendFiles: [
      "SueEllenFrancisco-Regular.ttf",
      "ShadowsIntoLightTwo-Regular.ttf",
      "LovedbytheKing.ttf",
      "CoveredByYourGrace.ttf",
    ],
    tier: "FREE",
    slantDeg: -1,
    weight: 400,
    scripts: ["Latin"],
    sampleNote: "Tall fine-tip pen glyphs across 4 airy human scripts",
  },
  {
    id: 5,
    label: "Font 5 (Fast Loose Script Mix)",
    cssFamily: "'Reenie Beanie', cursive",
    primaryFile: "ReenieBeanie.ttf",
    blendFiles: [
      "ReenieBeanie.ttf",
      "JustMeAgainDownHere.ttf",
      "WaitingfortheSunrise.ttf",
      "LovedbytheKing.ttf",
    ],
    tier: "FREE",
    slantDeg: -4,
    weight: 400,
    scripts: ["Latin"],
    sampleNote: "Expressive fast note-taking blend with lively human irregularity",
  },
  {
    id: 6,
    label: "Font 6 (Archival Cursive Mix)",
    cssFamily: "'Homemade Apple', cursive",
    primaryFile: "HomemadeApple-Regular.ttf",
    blendFiles: [
      "HomemadeApple-Regular.ttf",
      "BethEllen-Regular.ttf",
      "DawningofaNewDay.ttf",
      "Cedarville-Cursive.ttf",
    ],
    tier: "FREE",
    slantDeg: -5,
    weight: 400,
    scripts: ["Latin"],
    sampleNote: "Looped fountain-pen cursive blending 4 calligraphic hands",
  },
  {
    id: 7,
    label: "Font 7 (Everyday Human Mix)",
    cssFamily: "'Kalam', cursive",
    primaryFile: "Kalam-Regular.ttf",
    blendFiles: [
      "Kalam-Regular.ttf",
      "NothingYouCouldDo.ttf",
      "BadScript-Regular.ttf",
      "Handlee-Regular.ttf",
    ],
    tier: "FREE",
    slantDeg: -2,
    weight: 400,
    scripts: ["Latin", "Cyrillic"],
    sampleNote: "Default everyday human pen blend with full glyph coverage",
  },
  {
    id: 8,
    label: "Font 8 (Heavy Gel Pen Mix)",
    cssFamily: "'Kalam', cursive",
    primaryFile: "Kalam-Regular.ttf",
    blendFiles: [
      "Kalam-Regular.ttf",
      "Neucha.ttf",
      "PatrickHand-Regular.ttf",
      "Handlee-Regular.ttf",
    ],
    tier: "FREE",
    slantDeg: -1,
    weight: 700,
    scripts: ["Latin", "Cyrillic"],
    sampleNote: "Bold gel nib suited for math derivations and lab tables",
  },
  {
    id: 9,
    label: "Font 9 (Casual Margin Print Mix)",
    cssFamily: "'Neucha', cursive",
    primaryFile: "Neucha.ttf",
    blendFiles: [
      "Neucha.ttf",
      "TheGirlNextDoor.ttf",
      "IndieFlower-Regular.ttf",
      "Handlee-Regular.ttf",
    ],
    tier: "FREE",
    slantDeg: -1,
    weight: 400,
    scripts: ["Latin", "Cyrillic"],
    sampleNote: "Friendly margin-note print with organic stroke variety",
  },
  {
    id: 10,
    label: "Font 10 (Flowing Ink Script Mix)",
    cssFamily: "'La Belle Aurore', cursive",
    primaryFile: "LaBelleAurore.ttf",
    blendFiles: [
      "LaBelleAurore.ttf",
      "Cedarville-Cursive.ttf",
      "Zeyada.ttf",
      "OvertheRainbow.ttf",
    ],
    tier: "FREE",
    slantDeg: -3,
    weight: 400,
    scripts: ["Latin"],
    sampleNote: "Soft flowing journal ink across 4 connected human scripts",
  },
  {
    id: 11,
    label: "Font 11 (Quick Revision Mix)",
    cssFamily: "'Waiting for the Sunrise', cursive",
    primaryFile: "WaitingfortheSunrise.ttf",
    blendFiles: [
      "WaitingfortheSunrise.ttf",
      "ReenieBeanie.ttf",
      "OvertheRainbow.ttf",
      "JustMeAgainDownHere.ttf",
    ],
    tier: "FREE",
    slantDeg: -2,
    weight: 400,
    scripts: ["Latin"],
    sampleNote: "Brisk pen rhythm with natural letterform jitter for summaries",
  },
  {
    id: 12,
    label: "Font 12 (Personal Letter Cursive Mix)",
    cssFamily: "'Marck Script', cursive",
    primaryFile: "MarckScript-Regular.ttf",
    blendFiles: [
      "MarckScript-Regular.ttf",
      "LaBelleAurore.ttf",
      "BethEllen-Regular.ttf",
      "DawningofaNewDay.ttf",
    ],
    tier: "FREE",
    slantDeg: -4,
    weight: 400,
    scripts: ["Latin", "Cyrillic"],
    sampleNote: "Warm correspondence script blending 4 expressive hands",
  },
];

export const PAPER_STYLES: PaperStyleDefinition[] = [
  {
    id: "plain_white",
    label: "Plain",
    mode: "print",
    tier: "FREE",
    ruling: "plain",
    canvasAsset: "/assets/paper-plain.jpg",
    overlayRuling: false,
    defaultMarginsMm: { top: 15, right: 15, bottom: 12, left: 18 },
  },
  {
    id: "college_ruled",
    label: "College ruled (Garis Hitam)",
    mode: "print",
    tier: "FREE",
    ruling: "college_ruled",
    canvasAsset: "/assets/paper-lined.jpg",
    overlayRuling: false,
    ruledGrid: {
      headerTopPct: 0.025,
      headerBottomPct: 0.114,
      firstBodyLinePct: 0.1501,
      lineStepPct: 0.02914,
      lastBodyLinePct: 0.9367,
      leftMarginLinePct: 0.122,
      footerBaselinePct: 0.974,
    },
    defaultMarginsMm: { top: 26, right: 14, bottom: 14, left: 28 },
  },
  {
    id: "lined_fine",
    label: "Buku tulis rapat (5 mm)",
    mode: "print",
    tier: "FREE",
    ruling: "college_ruled",
    canvasAsset: "/assets/paper-lined-fine.jpg",
    overlayRuling: false,
    ruledGrid: {
      headerTopPct: 0.015,
      headerBottomPct: 0.071,
      firstBodyLinePct: 0.0995,
      lineStepPct: 0.02843,
      lastBodyLinePct: 0.94,
      leftMarginLinePct: 0.188,
      footerBaselinePct: 0.978,
    },
    defaultMarginsMm: { top: 20, right: 14, bottom: 12, left: 34 },
  },
  {
    id: "wide_ruled",
    label: "Wide ruled (Folio Hitam)",
    mode: "print",
    tier: "FREE",
    ruling: "wide_ruled",
    canvasAsset: "/assets/paper-plain.jpg",
    overlayRuling: true,
    ruledGrid: {
      headerTopPct: 0.025,
      headerBottomPct: 0.114,
      firstBodyLinePct: 0.148,
      lineStepPct: 0.034,
      lastBodyLinePct: 0.93,
      leftMarginLinePct: 0.122,
      footerBaselinePct: 0.972,
    },
    defaultMarginsMm: { top: 24, right: 14, bottom: 14, left: 28 },
  },
  {
    id: "squared_5mm",
    label: "Squared 5 mm",
    mode: "print",
    tier: "FREE",
    ruling: "squared_5mm",
    canvasAsset: "/assets/paper-squared.jpg",
    overlayRuling: false,
    defaultMarginsMm: { top: 16, right: 14, bottom: 14, left: 16 },
  },
  {
    id: "dot_grid",
    label: "Dot grid",
    mode: "print",
    tier: "FREE",
    ruling: "dot_grid",
    canvasAsset: "/assets/paper-plain.jpg",
    overlayRuling: true,
    defaultMarginsMm: { top: 16, right: 14, bottom: 14, left: 16 },
  },
  {
    id: "margin_exam",
    label: "Exam margin (Folio Ganda)",
    mode: "print",
    tier: "FREE",
    ruling: "margin_exam",
    canvasAsset: "/assets/paper-folio-white.jpg",
    overlayRuling: true,
    ruledGrid: {
      headerTopPct: 0.025,
      headerBottomPct: 0.114,
      firstBodyLinePct: 0.144,
      lineStepPct: 0.02914,
      lastBodyLinePct: 0.93,
      leftMarginLinePct: 0.135,
      footerBaselinePct: 0.972,
    },
    defaultMarginsMm: { top: 24, right: 16, bottom: 14, left: 30 },
  },
  {
    id: "notebook_spiral_scene",
    label: "Spiral notebook photo",
    mode: "photo",
    tier: "FREE",
    ruling: "college_ruled",
    canvasAsset: "/assets/paper-spiral-photo.jpg",
    overlayRuling: false,
    pageBox: { xPct: 0.16, yPct: 0.115, wPct: 0.77, hPct: 0.74 },
    defaultMarginsMm: { top: 14, right: 12, bottom: 12, left: 16 },
  },
  {
    id: "hardcover_desk_scene",
    label: "Hardcover desk photo",
    mode: "photo",
    tier: "FREE",
    ruling: "wide_ruled",
    canvasAsset: "/assets/paper-hardcover-photo.jpg",
    overlayRuling: false,
    pageBox: { xPct: 0.125, yPct: 0.145, wPct: 0.59, hPct: 0.69 },
    defaultMarginsMm: { top: 14, right: 12, bottom: 12, left: 14 },
  },
];

export const PAPER_FORMATS: PaperFormatDefinition[] = [
  { id: "a4", label: "A4 (210 x 297 mm)", widthMm: 210, heightMm: 297, tier: "FREE" },
  { id: "letter", label: "US Letter (216 x 279 mm)", widthMm: 215.9, heightMm: 279.4, tier: "FREE" },
  { id: "legal", label: "US Legal (216 x 356 mm)", widthMm: 215.9, heightMm: 355.6, tier: "FREE" },
  { id: "a5", label: "A5 (148 x 210 mm)", widthMm: 148, heightMm: 210, tier: "FREE" },
  { id: "a3", label: "A3 (297 x 420 mm)", widthMm: 297, heightMm: 420, tier: "FREE" },
];

export function getPaperDimensionsMm(
  formatId: PaperFormatDefinition["id"],
  orientation: "portrait" | "landscape",
): { widthMm: number; heightMm: number } {
  const fmt = PAPER_FORMATS.find((f) => f.id === formatId) ?? PAPER_FORMATS[0];
  return orientation === "portrait"
    ? { widthMm: fmt.widthMm, heightMm: fmt.heightMm }
    : { widthMm: fmt.heightMm, heightMm: fmt.widthMm };
}

export interface StudioExample {
  id: string;
  title: string;
  settingsPatch: Partial<HandwritingSettings>;
  headerFooter?: Partial<PageHeaderFooter>;
  html: string;
}

export const STUDIO_EXAMPLES: StudioExample[] = [
  {
    id: "physics-homework",
    title: "Physics homework: speed and acceleration",
    settingsPatch: {},
    headerFooter: {
      headerLeft: "Name: Daniel Brooks\nClass: 9C",
      headerRight: "Date: 4 Nov\nSubject: Physics",
      footerLeft: "Speed & Acceleration Worksheet",
      footerRight: "Page {page} / {total}",
      repeatHeader: false,
      repeatFooter: true,
    },
    html: `<p><strong>Physics homework: speed and acceleration</strong></p>
<p>A cyclist rides 12 km in 40 minutes. To get her average speed in m/s I changed the units first: 12 km = 12,000 m and 40 min = 40 x 60 = <s>240 s</s> 2400 s.</p>
<p><span data-type="inline-math" data-latex="v = \\frac{d}{t} = \\frac{12{,}000}{2400} = 5 \\text{ m/s}" style="color: #1C1A17;"></span></p>
<p>So her average speed is <u>5 m/s</u>, which is 18 km/h.</p>
<p>A car speeds up from 10 m/s to 30 m/s in 5 seconds. I wrote down its speed every second:</p>
<table><tbody><tr><th><p>t (s)</p></th><th><p>0</p></th><th><p>1</p></th><th><p>2</p></th><th><p>3</p></th><th><p>4</p></th><th><p>5</p></th></tr><tr><td><p>v (m/s)</p></td><td><p>10</p></td><td><p>14</p></td><td><p>18</p></td><td><p>22</p></td><td><p>26</p></td><td><p>30</p></td></tr></tbody></table>
<p>The speed goes up by 4 m/s every second, so the acceleration is constant:</p>
<p><span data-type="inline-math" data-latex="a = \\frac{v - u}{t} = \\frac{30 - 10}{5} = 4 \\text{ m/s}^2" style="color: #1C1A17;"></span></p>
<p>In those 5 seconds the car travels <span data-type="inline-math" data-latex="s = ut + \\frac{1}{2}at^2 = 10 \\times 5 + \\frac{1}{2} \\times 4 \\times 5^2 = 100 \\text{ m}"></span>.</p>
<p>Speed only says how fast something moves, but velocity also gives the direction. When a bus brakes suddenly, passengers lurch forward because of <s>gravity</s> inertia.</p>`,
  },
  {
    id: "catatan-indo-buku-tulis",
    title: "Catatan kuliah Indonesia (Header Nama/NPM & Isi)",
    settingsPatch: {},
    headerFooter: {
      headerLeft: "Nama: Raka Pratama\nNPM: 2206012345",
      headerRight: "Kelas: TI-4A\nTanggal: 8 Des 2026",
      footerLeft: "Fisika Dasar I",
      footerRight: "Hal. {page} / {total}",
      repeatHeader: false,
      repeatFooter: true,
    },
    html: `<p><strong>Rangkuman Gerak Lurus Berubah Beraturan (GLBB)</strong></p>
<p>Gerak lurus berubah beraturan adalah gerak benda pada lintasan lurus dengan percepatan tetap. Kecepatan benda bertambah atau berkurang secara teratur tiap detik.</p>
<p><span data-type="inline-math" data-latex="v_t = v_0 + a \\times t" style="color: #1E40AF;"></span></p>
<ul><li><u>GLBB dipercepat</u>: percepatan searah dengan gerak benda (contoh: benda jatuh bebas).</li><li><u>GLBB diperlambat</u>: percepatan berlawanan arah gerak hingga benda berhenti.</li></ul>
<p>Untuk menghitung jarak tempuh selama t detik digunakan persamaan:</p>
<p><span data-type="inline-math" data-latex="s = v_0 t + \\frac{1}{2} a t^2" style="color: #1E40AF;"></span></p>
<p>Catatan: pastikan satuan kecepatan sudah dalam <strong>m/s</strong> dan waktu dalam sekon sebelum menghitung hasil akhir.</p>`,
  },
  {
    id: "biology-notes",
    title: "Cellular respiration summary",
    settingsPatch: {},
    html: `<p><strong>Biology Notes: Cellular Respiration</strong></p>
<p>Cells release usable energy (ATP) by oxidizing glucose across three linked stages:</p>
<ul><li>Glycolysis in the cytosol splits 6-carbon glucose into two 3-carbon pyruvate molecules.</li><li>Citric acid cycle inside the mitochondrial matrix produces NADH, FADH2, and CO2.</li><li>Electron transport chain generates the main ATP yield using oxygen as the final acceptor.</li></ul>
<p>Overall equation: <span data-type="inline-math" data-latex="C_6H_{12}O_6 + 6O_2 \\rightarrow 6CO_2 + 6H_2O + \\text{ATP}"></span></p>
<p><u>Key point</u>: Without oxygen, muscle cells switch to lactic acid fermentation so glycolysis can continue.</p>`,
  },
  {
    id: "calculus-sheet",
    title: "Calculus integration worksheet",
    settingsPatch: {},
    html: `<p><strong>Calculus Practice: Definite Integrals</strong></p>
<p>Evaluate the area under the curve <span data-type="inline-math" data-latex="f(x) = x^2 + 2x"></span> from <span data-type="inline-math" data-latex="x = 0"></span> to <span data-type="inline-math" data-latex="x = 3"></span>:</p>
<p><span data-type="inline-math" data-latex="\\int_0^3 (x^2 + 2x)\\,dx = \\left[\\frac{x^3}{3} + x^2\\right]_0^3 = (9 + 9) - 0 = 18"></span></p>
<ol><li>Check the antiderivative by differentiating <span data-type="inline-math" data-latex="\\frac{d}{dx}(x^3/3 + x^2) = x^2 + 2x"></span>.</li><li>Confirm the endpoints at 0 and 3 before subtracting.</li></ol>`,
  },
  {
    id: "study-letter",
    title: "Personal letter draft",
    settingsPatch: {},
    html: `<p>Dear Sam,</p>
<p>Thank you for lending me your notebook before the midterm review. Your diagrams on wave interference cleared up the phase-shift question I had been stuck on all week.</p>
<p>I copied the worked derivations onto clean ruled sheets and marked the two corrections we discussed on page 2. Let me know when you want the notebook back.</p>
<p>Best regards,<br/>Alex</p>`,
  },
];

export interface ShowcaseGalleryItem {
  id: string;
  title: string;
  caption: string;
  image: string;
  preset: Partial<HandwritingSettings>;
}

export const SHOWCASE_GALLERY: ShowcaseGalleryItem[] = [
  {
    id: "homework",
    title: "Assignment pages",
    caption: "A worked physics assignment on real college-ruled paper with Font 7 dynamic blend.",
    image: "/assets/example-homework.png",
    preset: {
      paper: { ...DEFAULT_HANDWRITING_SETTINGS.paper, style_id: "college_ruled", format_id: "a4" },
      font: { ...DEFAULT_HANDWRITING_SETTINGS.font, family: 7, size: 26 },
    },
  },
  {
    id: "math-grid",
    title: "Squared maths sheet",
    caption: "Equations and tables aligned on real squared grid paper with Font 8.",
    image: "/assets/example-math.png",
    preset: {
      paper: { ...DEFAULT_HANDWRITING_SETTINGS.paper, style_id: "squared_5mm", format_id: "a4" },
      font: { ...DEFAULT_HANDWRITING_SETTINGS.font, family: 8, size: 24 },
    },
  },
  {
    id: "notebook-photo",
    title: "Notebook photo scene",
    caption: "Study notes placed directly inside a top-down spiral notebook photograph.",
    image: "/assets/example-photo.png",
    preset: {
      paper: { ...DEFAULT_HANDWRITING_SETTINGS.paper, style_id: "notebook_spiral_scene", format_id: "a4" },
      font: { ...DEFAULT_HANDWRITING_SETTINGS.font, family: 3, size: 24 },
    },
  },
];
