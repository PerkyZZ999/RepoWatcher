# ADR-005: Styling System using TailwindCSS v4 and ArkUI

## Status

Accepted

## Context

We need to build a visually stunning, responsive, custom-designed user interface that gives RepoWatcher a premium, bespoke feel. We must avoid generic pre-made themes (the "AI lofi dashboard" look) while maintaining accessible interactions and rapid development.

## Options Considered

### Option 1: TailwindCSS v3 + Shadcn UI (Radix UI)

- **Pros**: Copy-paste components, massive community support, quick functional UI.
- **Cons**: Generic aesthetic, heavier build size, Radix dependency overhead, lacks bespoke visual uniqueness.
- **Reversibility**: Medium.

### Option 2: TailwindCSS v4.3 + ArkUI (Chosen)

- **Pros**:
  - **TailwindCSS v4**: Written in Rust, offering sub-millisecond builds. New CSS-variable first theme setup, dynamic viewport utilities, and zero configuration files.
  - **ArkUI**: A headless UI framework providing WAI-ARIA compliant interactions for custom elements (accordions, dropdowns, dialogs, sliders) with _zero styles_.
  - Enables creating a highly specific, customized HSL color palette, rich glassmorphism effects, and smooth micro-animations.
- **Cons**: Requires writing all custom styling from scratch, slightly slower visual scaffolding.
- **Reversibility**: Medium.

## Decision

We accept **Option 2: TailwindCSS v4.3 + ArkUI**.

This styling system gives us the absolute best foundations to build a premium, highly tailored visual experience. By coupling the rapid utility workflow of TailwindCSS v4 with the accessible headless behaviors of ArkUI, we retain complete aesthetic freedom while ensuring WCAG accessibility compliance.

## Consequences

- **Positive**:
  - Completely custom, niche design system tailored to RepoWatcher.
  - Sub-millisecond frontend styling build cycles via Tailwind v4 Rust CLI.
  - Full WAI-ARIA accessibility states handled out of the box.
- **Negative**:
  - Slows down initial UI scaffolding since every button, dialog, and panel style must be handcrafted.
- **Neutral**:
  - We will define a strict custom HSL color-scale token list in our root CSS file.

## Revisit Date

2026-09-01 or upon project v1.0 release.

## Dependencies

- **Depends on**: ADR-002 (Frontend & Routing)
- **Blocks**: None
