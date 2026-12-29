# StayEase Design System — Master Specification

> Generated with `ui-ux-pro-max` for **"vacation rental booking marketplace"** and tailored to StayEase's preferred editorial hospitality direction (warm cream, coral accent, Fraunces + Inter, light and dark mode).

**Project:** StayEase  
**Updated:** 2026-12-30  
**Category:** Vacation Rental & Hotel Booking Marketplace

---

## Color Tokens

### Light Mode (Default)

| Role | Value | CSS Variable |
| --- | --- | --- |
| Background | `#FFFAF7` | `--se-bg` |
| Surface / Card | `#FFFFFF` | `--se-surface` |
| Soft Surface | `#F6EFEA` | `--se-surface-soft` |
| Border / Divider | `#EAE0D9` | `--se-border` |
| Primary Text | `#231B1B` | `--se-text` |
| Muted Text | `#6B5E5E` | `--se-text-muted` |
| Brand / Coral CTA | `#E8475F` | `--se-brand` |
| Brand Hover | `#D6364F` | `--se-brand-hover` |
| Brand Soft Tint | `#FDECEF` | `--se-brand-soft` |
| Footer (Editorial) | `#1C1616` | `#1c1616` |

### Dark Mode (`.dark`)

| Role | Value | CSS Variable |
| --- | --- | --- |
| Background | `#161212` | `--se-bg` |
| Surface / Card | `#211B1B` | `--se-surface` |
| Soft Surface | `#2B2323` | `--se-surface-soft` |
| Border / Divider | `#3A2F2F` | `--se-border` |
| Primary Text | `#FBF5F2` | `--se-text` |
| Muted Text | `#B8A8A5` | `--se-text-muted` |
| Brand / Coral CTA | `#F0586E` | `--se-brand` |
| Brand Hover | `#F56F82` | `--se-brand-hover` |
| Brand Soft Tint | `rgba(240, 88, 110, 0.16)` | `--se-brand-soft` |

---

## Typography

- **Display / Headings:** `Fraunces` (serif, `400–700`, `text-wrap: balance`, `-0.02em` tracking)
- **Body / UI:** `Inter` (sans-serif, `400–700`)
- **Numeric Precision:** `font-variant-numeric: tabular-nums` on prices (INR), countdown timers, polling progress, and pagination controls.
- **Line Wrapping:** `overflow-wrap: anywhere` (`.wrap-anywhere`) on email/address/location tokens.

---

## Elevation, Glass & Radii

- **Cards:** `rounded-3xl`, `1px solid var(--se-border)`, `.se-glass` specular top highlight + layered warm soft shadow.
- **Containers / Hero / Modals:** `rounded-[2rem]` (`32px`).
- **Buttons / Chips / Search Pill:** `rounded-full`.
- **Inputs / Sub-cards:** `rounded-xl` / `rounded-2xl`.
- **Icons:** Single icon family (`lucide-react`), decorative icons marked `aria-hidden="true"`.

---

## Motion & Micro-Interactions (150–300 ms)

- **Page Enter:** `260ms cubic-bezier(0.22, 1, 0.36, 1)` fade + 8px vertical lift (`PageTransition`).
- **Scroll Fade-In:** `IntersectionObserver` (`useScrollReveal`) revealing editorial sections at 280ms.
- **Card Hover (gated with `@media (hover: hover)`):** `-4px` lift + shadow step + image zoom `scale(1.045)`.
- **Button Press:** `active:scale-[0.975]` + radial ripple (`.btn-press` + `Button`).
- **Skeleton Shimmer:** Subtle horizontal shimmer sweep (`.se-skeleton`) during loading.
- **Error Feedback:** `260ms` micro-shake (`.alert-shake`) paired with explicit text error messaging.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses all animations/transitions and renders scroll-reveal sections immediately.

---

## Accessibility & Responsiveness Checklist

- Skip-to-main-content link targeting `#main-content` (`tabIndex={-1}`).
- `scroll-padding-top: 88px` so sticky navigation never obscures focused elements.
- Visible `:focus-visible` ring (`2px solid var(--se-brand)`) on all interactive controls.
- Dialog focus trap + `Escape` close + focus restoration (`useDialogFocus`) on modals and photo lightbox.
- Always-mounted `polite` and `assertive` toast live regions (`ToastViewport`).
- Responsive across `375px` (mobile), `768px` (tablet), `1024px`, and `1440px` (desktop) with zero horizontal overflow.
- Note: raw `ui-ux-pro-max` output suggested an aurora sky-blue palette and `Noto Sans Thai`; StayEase intentionally overrides those with the user-requested warm coral/cream/Fraunces/Inter hospitality system.
