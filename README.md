# text-jadi-tulis-tangan

Next.js web application for converting text, formulas, and tables into realistic handwritten pages ready for SVG, PNG, and PDF export.

## Features

- **100% Free to Use**: No login, paywall, or watermark restrictions.
- **Dynamic Multi-Font Handwriting Synthesis**: Combines natural human handwriting fonts with subtle per-character glyph variation via `opentype.js`.
- **Paper Styles**: Includes Indonesian black-lined notebook paper, bright white Exam margin (Folio Ganda) with double left margin lines, squared grid, dot grid, and plain paper.
- **Separated Header / Body / Footer Zones**: Dedicated header and footer inputs (Name, NPM, Class, Date, Page Number) separated cleanly from the body lines.
- **Hand-Drawn Tables & Diagrams**: Supports Table Builder, Markdown pipe tables, and TSV paste rendered with organic Bezier strokes.
- **Global & Selection Ink Colors**: Set default pen color globally or highlight specific words/selections with another ink color.
- **Instant SVG, PNG & PDF Export**: Multi-page preview and vector/image PDF export powered by `pdf-lib`.

## Quick Start

```bash
npm install
npm run dev
```

Run typechecking and production build:

```bash
npm run typecheck
npm run build
```
