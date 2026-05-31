---
colors:
  background: "#0d0f11"
  surface: "#14181c"
  border: "#222930"
  textPrimary: "#e2e8f0"
  textSecondary: "#8a9a86"
  primary: "#4ca679"
  secondary: "#d98d5b"
  success: "#52b788"
  warning: "#e07a5f"
  info: "#f2cc8f"
typography:
  fontFamily: "Geist Mono, JetBrains Mono, Fira Code, monospace"
  fontSize:
    xs: "12px"
    sm: "14px"
    md: "16px"
    lg: "20px"
    xl: "24px"
  fontWeight:
    normal: "400"
    semibold: "600"
    bold: "700"
  lineHeight:
    compact: "1.2"
    body: "1.5"
    loose: "1.7"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
rounded:
  sharp: "4px"
  medium: "8px"
  round: "9999px"
components:
  card:
    background: "{colors.surface}"
    border: "1px solid {colors.border}"
    borderRadius: "{rounded.medium}"
    padding: "{spacing.md}"
  button:
    borderRadius: "{rounded.sharp}"
    padding: "8px 16px"
---

# RepoWatcher Design System (Zen Forest Copper)

This document establishes the official visual identity, design tokens, and user interface standards for **RepoWatcher**, formatted in accordance with the Google Labs Agent-Native `DESIGN.md` specification.

---

## 1. Overview

RepoWatcher features a developer-focused, technical, and highly minimalist aesthetic. It draws inspiration from the utility-first layout of GitHub, but elevates it with a "sweet and chill" color palette that rejects typical high-saturation neon AI purples/blues in favor of organic, soothing earth-tones. 

The layout balances data density (compact lists and tabular metrics) with technical breathing room (loose charting panels and crisp margins), ensuring developers can scan and digest insights without cognitive overload.

---

## 2. Colors

Our color system, **Zen Forest Copper**, is a carefully calibrated palette that balances deep slate-black backgrounds with warm forest-mint greens and rich coppers.

*   **Background (`#0d0f11`)**: A deep, neutral-dark carbon. Far softer on the eyes than pure black, reducing fatigue.
*   **Surface (`#14181c`)**: Slightly warmer, rich charcoal for container panels and cards, creating a beautiful spatial separation.
*   **Border (`#222930`)**: A crisp dark slate, grounding components in sharp, physical regions.
*   **Primary Accent - Jade (`#4ca679`)**: A soothing, minty forest jade. Represents growth, repository views, and active synchronization.
*   **Secondary Accent - Copper (`#d98d5b`)**: A warm, earthy amber-copper. Used to represent clones, stars, alerts, and highlighting specific interaction states.
*   **Text Colors**: Warm soft whites (`#e2e8f0`) for primary readability, complemented by a sage/moss gray (`#8a9a86`) for secondary details.

---

## 3. Typography & Icons

RepoWatcher uses a technical, code-editor-inspired monospace typography system, combined with high-fidelity technical icons.

*   **Primary Typeface**: `Geist Mono` or `JetBrains Mono` as the primary font family, falling back to system monospace.
*   **Scale**:
    *   `12px` (Small utility tags, chart axes, commit hash labels).
    *   `14px` (Standard table details, sidebar menus, description microcopy).
    *   `16px` (Body text, input values, primary labels).
    *   `20px` (Card headers, repository titles, section divisions).
    *   `24px` (Aggregated total counts, landing headers).
*   **Line Heights**: Standardized at `1.5×` for body elements to ensure readability, and `1.2×` for header blocks to keep typography tight and structured.
*   **Standard Glyphs & Icons**: We use the **`lucide-react`** package for all standard user interface indicators, graphs, trends, navigation, actions, and dashboard icons. All Lucide icons must use a unified `strokeWidth={1.5}` or `strokeWidth={2}` to maintain cohesive visual weights.
*   **Brand Logotypes**: For third-party brand integrations (such as the GitHub logo, git branches, etc.), we utilize native SVGs or specific **Nerd Font** glyphs (e.g. `nf-fa-github`) to match the terminal-emulator vibe of active development tools.

---

## 4. Layout

Following the **8pt Grid System**, all margins, paddings, and layout layouts are constructed using multiples of `8px` (`xs=4px`, `sm=8px`, `md=16px`, `lg=24px`, `xl=32px`).

### Dashboard Layout Rules
- **Side Panel**: Compact sidebar navigation (8px padding, 16px gaps), listing active user repositories.
- **Aggregated Stats (Main Section)**: Loose, spacious layout displaying 3 large-font counter cards (Views, Clones, Stars) with generous padding (24px).
- **Metric Tabular Lists**: High-density bento grids displaying traffic paths and referrers with tight margins (8px padding) to maximize data scannability.

---

## 5. Elevation

We avoid heavy gradients and blurry, high-opacity box shadows to retain a flat, minimalist developer feel. Visual depth is established purely through distinct surface fills and flat, crisp borders.

*   **Level 0 (Resting Background)**: `#0d0f11` (e.g., page background).
*   **Level 1 (Panels/Cards)**: `#14181c` surface fill with `#222930` 1px border.
*   **Level 2 (Dropdowns/Context Menus)**: `#1b2025` surface fill with `#313b45` 1px border and a subtle, soft shadow: `0 4px 12px rgba(0, 0, 0, 0.5)`.

---

## 6. Shapes

*   **Interactive Elements (Buttons, Inputs)**: `4px` (Sharp, technical corners).
*   **Structural Elements (Cards, Charts, Panels)**: `8px` (Slightly rounded, modern containers).
*   **Utility Elements (Badges, Tags, Avatars)**: `9999px` (Fully rounded circular containers).

---

## 7. Components

### Repository Row Card
A virtualized, minimalist row containing:
*   Repository Name (Primary text, bold, hover transitions to Mint Jade).
*   Primary Branch Tag (`main`, fully rounded badge, slate background using a branches Nerd Font icon).
*   Star Count (Earthy Copper Star icon from `lucide-react`).
*   Mini Sparkline (Small, thin SVG chart tracking views over 14 days, colored in primary Jade).

### Sync Indicator Badge
A compact, highly technical live-sync indicator:
*   State: **Synchronizing** - Sage border, spinning 12px copper loader, and monospace code tag `[SYNC_INIT]`.
*   State: **Synced** - Mint Jade border, steady green indicator circle, and monospace code tag `[SYNC_OK]`.

---

## 8. Do's and Don'ts

### Do:
*   **Do** keep interactive hover transition states subtle (200ms duration, using `cubic-bezier(0.4, 0, 0.2, 1)` easing).
*   **Do** render data using raw SVGs with thin, crisp stroke paths (1.5px stroke-width) to align with code editor diagnostics.
*   **Do** use strict 8pt layouts to maintain scanning rhythm.
*   **Do** leverage TanStack Virtual for long repository lists to maintain high render performance.
*   **Do** enforce that every Lucide icon has an explicit `aria-hidden="true"` or `title` attributes for full accessibility.

### Don't:
*   **Don't** use neon, vibrant, or glowing blues, purples, or pinks (avoids generic AI-branding templates).
*   **Don't** use standard browser buttons, borders, or native focus rings. Everything must use bespoke, accessible `#313b45` focus rings.
*   **Don't** render empty charts. If a repository has zero views or clones, display a minimalist, technical empty chart template with a helpful message: `[NO_METRIC_DATA_FOR_WINDOW]`.
