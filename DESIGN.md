# ScriptSheet Design Direction

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## Identity
- **Product**: ScriptSheet (replaceable placeholder brand for typed-text-to-handwritten-page studio)
- **Visual Language**: Editorial stationery. Warm archival paper surfaces, deep charcoal ink, ruled hairline dividers, and a single fountain-pen cobalt accent reserved for primary actions and active focus.
- **Identity Motif**: Ruled margin lines and crisp 1px ink-hairline frames that anchor the Studio workspace like a physical drafting pad.

## Palette (2 Core Colors + 1 Accent + Neutrals)
### Light Theme (Archival Paper)
- `--bg`: `#FAF7F2` (warm rag paper canvas)
- `--surface`: `#FFFFFF` (elevated writing sheet)
- `--surface-muted`: `#F2ECE1` (secondary stationery panel)
- `--ink`: `#1C1A17` (deep charcoal ink, >15:1 on paper)
- `--ink-muted`: `#57524A` (graphite secondary text, >6.8:1 on paper)
- `--border`: `#8A8174` (non-text control border >= 3.0:1 against surface)
- `--accent`: `#1E40AF` (fountain-pen cobalt, >= 7.5:1 with white text)
- `--accent-ink`: `#FFFFFF`
- `--paper-rule`: `#D6DCE8` (faint notebook ruling)
- `--danger`: `#B91C1C` (error ink, >6.0:1 on paper)
- `--success`: `#166534` (verified ink, >6.5:1 on paper)

### Dark Theme (Desk Lamp / Slate)
- `--bg`: `#141311` (dark desk surface)
- `--surface`: `#1E1C19` (dark card/sheet)
- `--surface-muted`: `#282520` (elevated control surface)
- `--ink`: `#F5F1EA` (warm ivory ink, >14:1 on dark)
- `--ink-muted`: `#C2BBB0` (soft parchment secondary text, >8.5:1 on dark)
- `--border`: `#8B8478` (control border >= 3.0:1 against dark surfaces)
- `--accent`: `#60A5FA` (luminous cobalt ink on dark, >6.5:1 with `#111827` text)
- `--accent-ink`: `#111827`
- `--danger`: `#FCA5A5` (error ink on dark)
- `--success`: `#86EFAC` (success ink on dark)

## Typography
- **Display**: `Newsreader` serif (editorial stationery authority for H1 and section headings)
- **UI & Body**: `Plus Jakarta Sans` (clean legibility across dense studio toolbars and guides)
- **Monospace**: `JetBrains Mono` (only for keyboard shortcuts and formula inputs)
- **Handwriting Preview Fonts**: `Caveat`, `Kalam`, `Patrick Hand`, `Shadows Into Light`, `Homemade Apple`, `Reenie Beanie`

## Typography & Layout Decisions
- Single focal point on landing: the interactive two-pane Handwriting Studio sits immediately below a compact editorial header and concise H1.
- Whitespace acts as structural separation between editorial sections (`64px` desktop, `36px` mobile).
- Section rhythm varies between the two-pane Studio, split Print vs. Photo comparison, numbered capability columns, expandable FAQ list, and multi-column guide grid.
- Motion stays at MOTION 1 (hover, active, and focus transitions only, wrapped with `prefers-reduced-motion: reduce`).
