import type { HandwritingSettings } from "./types";

export interface GuideArticle {
  slug: string;
  category: "Recipes" | "Languages" | "Articles";
  title: string;
  summary: string;
  readingTime: string;
  sections: Array<{ heading: string; body: string }>;
  faqs: Array<{ question: string; answer: string }>;
  studioPreset?: {
    fontFamily?: number;
    paperStyleId?: string;
    sampleHtml?: string;
  };
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: "free-text-to-handwriting",
    category: "Articles",
    title: "Free text to handwriting: what you can do without paying",
    summary:
      "How browser-only previews work, what exports require credits, and how to test fonts and layouts before signing in.",
    readingTime: "4 min read",
    sections: [
      {
        heading: "Short answer",
        body: "Every tool in ScriptSheet runs completely free in your browser with no account, no credits, and no watermarks.",
      },
      {
        heading: "What can I download for free?",
        body: "You can download watermark-free multi-page PDF documents, HD PNG images, standalone SVGs, and multi-page ZIP archives directly.",
      },
      {
        heading: "How to get the most from your drafts",
        body: "Drafts are stored locally in IndexedDB and settings in localStorage, so you can tune margins, dynamic font blending, and font size before exporting.",
      },
    ],
    faqs: [
      {
        question: "Do free previews or downloads have a watermark?",
        answer: "No. Both live previews and downloaded files are completely watermark-free.",
      },
      {
        question: "Do I need an account to try the editor?",
        answer: "No. All editing, formula, table, and preview controls work without an account.",
      },
    ],
    studioPreset: { fontFamily: 7, paperStyleId: "plain_white" },
  },
  {
    slug: "realistic-handwriting-from-typed-text",
    category: "Articles",
    title: "How to make typed text look like real handwriting",
    summary:
      "Balancing line-start offsets, word placement jitter, ink variation, and paper ruling so pages avoid mechanical repetition.",
    readingTime: "5 min read",
    sections: [
      {
        heading: "Break rigid grid alignment",
        body: "Real handwriting never starts every line at the exact same millimeter. Small values for natural line starts (0.10 to 0.25) and word placement (0.10) add organic rhythm while keeping text readable.",
      },
      {
        heading: "Match pen thickness to ruling",
        body: "College-ruled sheets look natural at font sizes between 22 and 27 with line height 1.25 to 1.35. Wide-ruled sheets tolerate larger sizes around 28 to 32.",
      },
    ],
    faqs: [
      {
        question: "How do I get repeatable randomness?",
        answer: "Adjust or preserve the variation seed in Realism settings. Keeping the same seed produces identical layout jitter.",
      },
    ],
    studioPreset: { fontFamily: 3, paperStyleId: "college_ruled" },
  },
  {
    slug: "text-to-handwriting-tools-compared",
    category: "Articles",
    title: "Text to handwriting workflows compared",
    summary:
      "Key differences between plain text overlays, vector SVG sheet renderers, and photographed notebook scenes.",
    readingTime: "4 min read",
    sections: [
      {
        heading: "Print sheets vs. notebook photos",
        body: "Print sheets optimize for flat margins and accurate A4/Letter pagination. Photo scenes add desk framing, spiral bindings, and soft edge shadows.",
      },
      {
        heading: "Math, tables, and structured notes",
        body: "Supporting LaTeX inline formulas and multi-column tables inside the same pen stroke avoids mixing typed equations with handwritten prose.",
      },
    ],
    faqs: [],
  },
  {
    slug: "how-to-convert-text-to-cursive-handwriting",
    category: "Articles",
    title: "Convert text to cursive handwriting",
    summary:
      "Selecting connected cursive styles, adjusting letter spacing, and checking character coverage before export.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Choosing a cursive font",
        body: "Fonts 3, 6, 7, and 12 use slanted cursive letterforms. Keep letter spacing near 0 so cursive strokes connect cleanly.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 6, paperStyleId: "plain_white" },
  },
  {
    slug: "handwritten-homework-assignment",
    category: "Recipes",
    title: "Handwritten homework assignment from typed text",
    summary:
      "College-ruled US Letter setup with worked formulas, underlined final answers, and crossed-out drafts.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Recommended recipe settings",
        body: "Use Font 7 at size 26 on college-ruled paper with US Letter portrait margins (top 20 mm, left 28 mm). Use strikethrough for natural self-corrections.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 7, paperStyleId: "college_ruled" },
  },
  {
    slug: "turn-typed-class-notes-into-handwritten-pages",
    category: "Recipes",
    title: "Turn typed class notes into handwritten pages",
    summary:
      "Convert bullet lists, headings, and review summaries into readable study sheets.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Structuring lecture outlines",
        body: "Use Heading 2 for topic breaks and nested bullet lists for supporting details. Set line height to 1.35 for breathing room.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 2, paperStyleId: "college_ruled" },
  },
  {
    slug: "handwritten-maths-homework",
    category: "Recipes",
    title: "Handwritten maths homework with formulas on squared paper",
    summary:
      "Combine 5 mm grid ruling with inline LaTeX equations and worked step-by-step tables.",
    readingTime: "4 min read",
    sections: [
      {
        heading: "Squared 5 mm layout",
        body: "Select Squared 5 mm paper and Font 8. Insert LaTeX equations with the Maths toolbar button so fractions and exponents stay aligned.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 8, paperStyleId: "squared_5mm" },
  },
  {
    slug: "notebook-photo-handwriting",
    category: "Recipes",
    title: "Handwritten notes as a notebook photo",
    summary:
      "Render notes inside a spiral notebook scene for digital study decks and visual summaries.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Switching to Photo mode",
        body: "Open Paper settings and pick Spiral notebook photo or Hardcover desk photo. Margins automatically widen slightly to keep text inside the visible page.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 3, paperStyleId: "notebook_spiral_scene" },
  },
  {
    slug: "create-personalized-handwritten-notes-from-typed-text",
    category: "Recipes",
    title: "Create personalized handwritten notes from typed text",
    summary:
      "Tune pen color, margin symmetry, and custom fonts for thank-you cards and personal correspondence.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Warm paper and archival ink",
        body: "Plain white A5 or A4 sheets paired with Font 12 and slightly larger margins create balanced correspondence.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 12, paperStyleId: "plain_white" },
  },
  {
    slug: "handwriting-in-other-alphabets",
    category: "Articles",
    title: "Handwriting in non-English alphabets and scripts",
    summary:
      "How ScriptSheet checks glyph coverage per font and flags unsupported characters before export.",
    readingTime: "4 min read",
    sections: [
      {
        heading: "Checking character coverage",
        body: "Each font publishes supported Unicode ranges in /font-coverage/{id}.json. If your text contains glyphs outside the selected font, the Studio highlights missing characters and suggests covered fonts.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 7, paperStyleId: "plain_white" },
  },
  {
    slug: "handwritten-history-essay",
    category: "Recipes",
    title: "Handwritten history essay recipe",
    summary:
      "Exam-margin paper recipe for long-form paragraphs with clear section breaks.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Essay pacing",
        body: "Use Exam margin paper with Font 2 and natural line starts at 0.15 for multi-page essays.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 2, paperStyleId: "margin_exam" },
  },
  {
    slug: "handwritten-lab-report",
    category: "Recipes",
    title: "Handwritten lab report with data tables",
    summary:
      "Mix structured measurement tables, headings, and formulas on plain or squared paper.",
    readingTime: "4 min read",
    sections: [
      {
        heading: "Tables inside handwritten sheets",
        body: "Use Insert table for experimental readings; the renderer draws hand-ruled borders around every cell.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 8, paperStyleId: "squared_5mm" },
  },
  {
    slug: "handwritten-revision-notes",
    category: "Recipes",
    title: "Handwritten revision notes and flashcards",
    summary:
      "Compact A5 layouts with highlighted headings and color-coded key definitions.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Dense study sheets",
        body: "Pair Dot grid or Plain A5 pages with Font 1 or Font 4 for crisp, compact revision summaries.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 1, paperStyleId: "dot_grid" },
  },
  {
    slug: "french-text-to-handwriting",
    category: "Languages",
    title: "French text to handwriting (accented Latin coverage)",
    summary:
      "Verify accents such as é, è, ê, ç, and œ across ScriptSheet fonts.",
    readingTime: "2 min read",
    sections: [
      {
        heading: "French diacritics",
        body: "All built-in Latin fonts (1 through 12) cover standard French accented characters and punctuation.",
      },
    ],
    faqs: [],
  },
  {
    slug: "german-text-to-handwriting",
    category: "Languages",
    title: "German text to handwriting (umlauts and Eszett)",
    summary:
      "Format German study notes with ä, ö, ü, ß, and classic ruled layouts.",
    readingTime: "2 min read",
    sections: [
      {
        heading: "German character support",
        body: "Fonts 1 through 12 support all German umlauts and ß cleanly on A4 paper.",
      },
    ],
    faqs: [],
  },
  {
    slug: "hindi-text-to-handwriting",
    category: "Languages",
    title: "Hindi and Devanagari handwriting guide",
    summary:
      "Using custom Devanagari TTF/OTF handwriting fonts in ScriptSheet.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Uploading a Devanagari font",
        body: "Built-in dynamic blends cover Latin and Cyrillic. Upload any Devanagari TTF or OTF font for free in the Handwriting picker to render Hindi pages.",
      },
    ],
    faqs: [],
  },
  {
    slug: "portuguese-text-to-handwriting",
    category: "Languages",
    title: "Portuguese text to handwriting",
    summary:
      "Check nasal vowels, tilde, and cedilla coverage for Portuguese notes.",
    readingTime: "2 min read",
    sections: [
      {
        heading: "Portuguese diacritics",
        body: "Standard built-in fonts cover á, ã, â, ç, é, ê, í, ó, ô, õ, and ú.",
      },
    ],
    faqs: [],
  },
  {
    slug: "russian-text-to-handwriting",
    category: "Languages",
    title: "Russian text to handwriting (Cyrillic fonts)",
    summary:
      "Select Cyrillic-capable fonts such as Font 3, Font 7, and Font 9 for Russian notes.",
    readingTime: "3 min read",
    sections: [
      {
        heading: "Cyrillic font coverage",
        body: "Fonts 3, 7, and 9 include Cyrillic script coverage. Check the glyph warning bar if you switch to a Latin-only font.",
      },
    ],
    faqs: [],
    studioPreset: { fontFamily: 7, paperStyleId: "college_ruled" },
  },
  {
    slug: "spanish-text-to-handwriting",
    category: "Languages",
    title: "Spanish text to handwriting",
    summary:
      "Format Spanish assignments with ñ, inverted punctuation (¿, ¡), and ruled sheets.",
    readingTime: "2 min read",
    sections: [
      {
        heading: "Spanish punctuation and accents",
        body: "All built-in fonts support ñ, á, é, í, ó, ú, ü, ¿, and ¡.",
      },
    ],
    faqs: [],
  },
  {
    slug: "turkish-text-to-handwriting",
    category: "Languages",
    title: "Turkish text to handwriting",
    summary:
      "Check coverage for ğ, ı, İ, ş, ç, ö, and ü in Font 7 and Font 9.",
    readingTime: "2 min read",
    sections: [
      {
        heading: "Turkish Latin-Extended coverage",
        body: "Use the built-in coverage indicator to confirm Turkish dotted and dotless letters before exporting.",
      },
    ],
    faqs: [],
  },
  {
    slug: "ukrainian-text-to-handwriting",
    category: "Languages",
    title: "Ukrainian text to handwriting (є, і, ї, ґ)",
    summary:
      "Select Cyrillic fonts with Ukrainian extended glyph support.",
    readingTime: "2 min read",
    sections: [
      {
        heading: "Ukrainian Cyrillic letters",
        body: "Font 3, Font 7, and Font 9 include extended Cyrillic ranges covering є, і, ї, and ґ.",
      },
    ],
    faqs: [],
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((g) => g.slug === slug);
}

export function buildPresetSettings(
  base: HandwritingSettings,
  preset?: GuideArticle["studioPreset"],
): HandwritingSettings {
  if (!preset) return base;
  return {
    ...base,
    font: {
      ...base.font,
      family: preset.fontFamily ?? base.font.family,
    },
    paper: {
      ...base.paper,
      style_id: preset.paperStyleId ?? base.paper.style_id,
    },
  };
}
