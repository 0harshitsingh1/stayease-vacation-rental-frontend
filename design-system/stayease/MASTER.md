# StayEase Design System — Master Specification

> Guided by the `ui-ux-pro-max` skill for StayEase's design system, sticky navbar, footer, and home page.

**Project:** StayEase  
**Updated:** 2026-12-30  
**Scope:** Design system, Navbar, Footer, Home page, Search Results, Hotel Details, Booking Checkout, Payment Results, My Bookings, and Hotel Manager Dashboard

---

## Color Tokens & Verified WCAG Contrast

### Light Mode

| Role | Hex | CSS Variable | Measured Contrast |
| --- | --- | --- | --- |
| Primary Accent (logo, borders, icons) | `#E8475F` | `--se-brand` | Vibrant coral accent for icons, active rings, and dark-glass search CTA |
| Primary CTA Fill (buttons with white text) | `#D43449` | `--se-brand-cta` | `4.79:1` vs `#FFFFFF` (**passes WCAG AA**) |
| Primary CTA Hover | `#C92A40` | `--se-brand-hover` | `5.40:1` vs `#FFFFFF` (**passes WCAG AA**) |
| Brand Soft Tint | `#FFF0F2` | `--se-brand-soft` | `4.89:1` with `#C92A40` text (**passes WCAG AA**) |
| Dark Navy Text | `#0F172A` | `--se-text` | `17.85:1` on `#FFFFFF`, `16.74:1` on `#FAF7F5` (**passes AAA**) |
| Muted Navy-Slate Text | `#475569` | `--se-text-muted` | `7.58:1` on `#FFFFFF`, `7.10:1` on `#FAF7F5` (**passes AAA**) |
| Warm Off-White Section Surface | `#FAF7F5` | `--se-surface-soft` | Base alternating section surface |
| Card / Surface | `#FFFFFF` | `--se-surface` | Primary elevated surface |
| Border / Divider | `#E7E0DB` | `--se-border` | Warm subtle hairline border |
| Footer | `#0F172A` | — | Dark navy anchor footer |

### Dark Mode (`.dark`)

- Background `#0F172A`, Surface `#172033`, Soft `#1E293B`, Border `#2E3B52`, Text `#F8FAFC`, Muted `#CBD5E1`, Coral Accent `#F26476`, CTA Fill `#D43449`.

---

## Typography

- **Headings / Display:** `Plus Jakarta Sans` (`500`, `600`, `700`, `800`), `text-wrap: balance`, `-0.025em` tracking.
- **Body / UI:** `Inter` (`400`, `500`, `600`, `700`).
- **Numbers / Prices / Timers:** `font-variant-numeric: tabular-nums`.

---

## Layout, Spacing (8px Scale) & Elevation

- **Max Content Width:** `1200px` (`.se-container` / `Section`).
- **8px Spacing Scale:** `--space-1: 8px`, `--space-2: 16px`, `--space-3: 24px`, `--space-4: 32px`, `--space-6: 48px`, `--space-8: 64px`, `--space-10: 80px`, `--space-12: 96px`.
- **Corner Radii:** `--radius-sm: 8px`, `--radius-md: 12px`, `--radius-lg: 16px`, `--radius-xl: 24px`.
- **Shadows:** `--se-shadow-sm`, `--se-shadow-card`, `--se-shadow-card-hover`, `--se-shadow-soft`.

---

## Reusable Primitives (`src/components/`)

- `Button` — tactile press + ripple, accessible `#D43449` primary fill, `secondary`, `ghost`, `danger`, `inverse` variants.
- `Input` — accessible label, helper text, inline error, `aria-invalid`, `aria-describedby`.
- `Card` — consistent radius/border/shadow with optional `interactive` hover lift.
- `Badge` — `brand`, `neutral`, `success`, `warning`, `danger` variants.
- `Section` — `1200px` max width, 8px-scale vertical rhythm, `default` / `warm` / `dark` tones, optional `IntersectionObserver` scroll reveal.
- `Skeleton` — shimmer loading placeholder (disabled under `prefers-reduced-motion`).

---

## Breakpoints & Motion

- Responsive checks targeted at **`375px`**, **`768px`**, and **`1440px`**.
- Hover lift & image zoom gated behind `@media (hover: hover)`.
- All animations respect `@media (prefers-reduced-motion: reduce)`.
