# Changelog

All notable changes to the StayEase frontend will be documented in this file.

## [0.29.1] - 2026-12-31

### Reverted

- Reverted the Home page ([HomePage.tsx](src/pages/HomePage.tsx)) and Footer ([Footer.tsx](src/components/layout/Footer.tsx)) back to the previous 3D Hero (`Hero3DExperience`) layout and removed the 3 temporary `public/images/home-*.jpg` Pexels downloads. Updated [README.md](README.md) to match. Kept the cleaned/restructured `src/` folder layout and the removal of `docs/`.

## [0.29.0] - 2026-12-31

### Changed

- **Home Page & Footer Redesign** ([HomePage.tsx](src/pages/HomePage.tsx), [Footer.tsx](src/components/layout/Footer.tsx)):
  - Streamlined page order: full-bleed **Hero** with headline, one-line subtext, and main search bar → **Popular destinations** (5 cards: Bengaluru, Goa, Mumbai, Jaipur, Delhi — clicking fills the city and scrolls to pick dates) → **Why book with us** (3 focused cards) → **How it works** (connected Search → Book → Pay row) → **FAQ accordion** (price changes, 10-minute hold, cancellation, PDF bill download) → **Host your property on StayEase** banner → clean **Footer** with working links only.
  - Removed technical wording (tokens, HttpOnly cookies, URL sync, pagination, server-calculated) and the old 6-card grid. Enforced `>= 16px` body text, descriptive `alt` text, lazy loading below the hero, and reduced-motion support.
  - Added locally saved Pexels photos (`home-bengaluru.jpg`, `home-delhi.jpg`, `home-host.jpg`) and credited them in [docs/credits.md](docs/credits.md).
- **Project Cleanup & Folder Restructure**:
  - Removed unused `Section.tsx`, `useScrollReveal.ts`, 10 unused `public/images/` files (`4.95 MB`), unused npm package `gsap`, and `~195` lines of dead CSS/variables/`@keyframes` (plus duplicate `--se-glass-highlight`) in [index.css](src/index.css).
  - Organized `src/` into `components/{auth,booking,common,explore,home,hotel,layout,manager,profile}`, `context/`, `data/`, `hooks/` (including `useAuth`, `useTheme`, `useToast`, `useSmoothScroll`), `pages/`, `services/` (from `src/api/`), `types/`, and `utils/` (from `src/lib/`). Updated all imports, [README.md](README.md), and removed the `docs/` folder after consolidating public-safe details into `README.md`.

## [0.28.17] - 2026-12-31

### Changed

- Shortened the scroll-camera distance on **State Showcase** ([StateShowcasePage.tsx](src/pages/StateShowcasePage.tsx)) from `260vh` to `140vh` and brought the zoom, type-in-the-scene title, all 5 property callouts, and bottom action bar forward so a single gentle scroll reveals everything without scrolling through the whole page.

## [0.28.16] - 2026-12-31

### Changed

- Restyled **Manager Hotels** ([ManagerHotelsPage.tsx](src/pages/ManagerHotelsPage.tsx)), **Manager Hotel Details** ([ManagerHotelDetailsPage.tsx](src/pages/ManagerHotelDetailsPage.tsx)), and the manager workspace tabs ([ManagerBookingsTab.tsx](src/components/ManagerBookingsTab.tsx), [ManagerReportsTab.tsx](src/components/ManagerReportsTab.tsx), [ManagerAvailabilityTab.tsx](src/components/ManagerAvailabilityTab.tsx)) to match the modern StayEase visual system: dark atmospheric hero headers with coral/violet radial glows, **Sora** typography + italic `Instrument Serif` gradient highlights, pill badges/buttons/tabs, coral→violet gradient CTAs, rose/violet/cyan/amber icon chips, real property/active counts, and `rounded-3xl` cards. All API calls, CRUD payloads, `active` preservation, room-list editing, 4-field inventory `PATCH`, and role guards remain unchanged.

## [0.28.15] - 2026-12-31

### Changed

- Replaced destination card and showcase photos for **8 states/UTs** (`Odisha`, `Meghalaya`, `Tamil Nadu`, `Tripura`, `Uttarakhand`, `Jammu & Kashmir`, `Lakshadweep`, `Puducherry`) with the user's uploaded HD landscape photos converted to WebP in `public/images/states/`.

## [0.28.14] - 2026-12-31

### Changed

- Replaced destination card and showcase images for **12 states/UTs** (`Haryana`, `Bihar`, `Uttar Pradesh`, `Karnataka`, `Andhra Pradesh`, `Arunachal Pradesh`, `Assam`, `Chandigarh`, `Chhattisgarh`, `Goa`, `Gujarat`, `Manipur`) with the user's uploaded HD photos converted to WebP in `public/images/states/`.
- Added `isPortrait` support in [StateShowcasePage.tsx](src/pages/StateShowcasePage.tsx) and [indianStates.ts](src/data/indianStates.ts) so portrait photos (`Karnataka`, `Arunachal Pradesh`) render cleanly uncropped with a blurred ambient backdrop instead of getting sliced.

## [0.28.13] - 2026-12-31

### Changed

- Restyled **Booking Checkout** ([BookingCheckoutPage.tsx](src/pages/BookingCheckoutPage.tsx)) and **My Bookings** ([MyBookingsPage.tsx](src/pages/MyBookingsPage.tsx)) to match the modern StayEase visual system: dark atmospheric hero headers with coral/violet radial glows, **Sora** typography + italic `Instrument Serif` gradient highlights, rounded pill badges/buttons, coral→violet gradient CTAs & tab slider, rose/violet/cyan icon accents, and crisp `rounded-3xl`/`rounded-2xl` card hierarchy. All API calls, `"gander"` field spelling, 10-minute timer, Stripe redirect, bill, and cancellation behavior remain unchanged.

## [0.28.12] - 2026-12-31

### Fixed

- Upgraded all **22** Wikimedia-sourced state & UT landmark photos in `public/images/states/` to crisp **HD landscape WebPs (`1280px`–`1600px` wide, `1.33–1.78` ratio)**, fixing the cropped portrait Statue of Unity (`gujarat`), Charminar (`telangana`), Diu Fort (`dadra-daman-diu`), and Aizawl (`mizoram`) photos.
- Updated [StateShowcasePage.tsx](src/pages/StateShowcasePage.tsx) to support **click-anywhere on the screen** (plus `Escape` and a compact `×` close button) to return to `/destinations`, tightened Stage 1 framing/spacing so long titles (`Arunachal Pradesh`, `Northeast`) never touch the card border, and reduced idle zoom scale to keep photos razor-sharp.

## [0.28.11] - 2026-12-31

### Added

- Added the interactive **State Showcase** route `/destinations/:slug` ([StateShowcasePage.tsx](src/pages/StateShowcasePage.tsx)) linked from every card on `/destinations` ([DestinationsPage.tsx](src/pages/DestinationsPage.tsx)):
  - Native CSS sticky **scroll-camera zoom** (`clip-path: inset()` → full bleed, radius `32px → 0`) with split outer words gliding away.
  - Monumental hollow-outlined **type-in-the-scene** state name behind **6 curated highlight callout cards** connected by animated curved **dotted SVG arrows** (vertical dashed arrow timeline on mobile).
  - Enriched all **28 states and 8 union territories** in [indianStates.ts](src/data/indianStates.ts) with tailored `accent` colors and `6` authentic highlights each.

## [0.28.10] - 2026-12-31

### Added

- Added the **"type in the scene"** depth typography effect to the Home page 3D hero ([Hero3DScene.tsx](src/components/Hero3DScene.tsx) & [Hero3DExperience.tsx](src/components/Hero3DExperience.tsx)): monumental hollow-outlined + frosted-fill city names rendered directly inside the 3D scene (`z = -2.15`) so foreground cards glide physically in front of them while receding cards weave behind, with smooth cross-fades, photo-matched accent tinting, and opposite cursor parallax (plus matching mobile watermark fallback).

## [0.28.9] - 2026-12-31

### Changed

- Added **per-slide adaptive font colors, italic *stay* gradients, tinted scrims, and arrow contrast** in [ExploreBannerSlider.tsx](src/components/ExploreBannerSlider.tsx) matched to each of the 10 photos' center-band brightness and hue (deep ink/berry/cobalt/teal/amber palettes on bright rooms, luminous ivory/gold/mint palettes on darker moody rooms).

## [0.28.8] - 2026-12-31

### Added

- Added the dedicated `/destinations` page ([DestinationsPage.tsx](src/pages/DestinationsPage.tsx)) displaying all **28 Indian states and 8 union territories** as image cards with each region's famous landmark (local WebP photos in `public/images/states/` plus existing landscape assets), search & region/type filters, and click-to-search links.
- Wired **Destinations** in [Navbar.tsx](src/components/Navbar.tsx) (visible across all pages) and [MobileBottomNav.tsx](src/components/MobileBottomNav.tsx) directly to `/destinations`.

## [0.28.7] - 2026-12-31

### Changed

- Converted the 10 uploaded room & stay photos to WebP in `public/images/explore/slide-01.webp`–`slide-10.webp` and updated [ExploreBannerSlider.tsx](src/components/ExploreBannerSlider.tsx) to auto-advance every **5 seconds** with smooth cross-fades, Ken Burns zoom, slide counter (`01 / 10`), and a 5s progress bar inside the dots pill.
- Added **Sora** typography (`--font-modern`) in [index.html](index.html) / [index.css](src/index.css) and introduced `size="large"` on [HotelSearchForm.tsx](src/components/HotelSearchForm.tsx) (plus `large` on [DateRangePicker.tsx](src/components/DateRangePicker.tsx)) for the Explore page: wider `1180px` glass pill (`90px` desktop height), modern rose/violet/cyan color accents, larger `Sora` text, and a vibrant coral-to-violet gradient **Search** button in both light and dark modes.

## [0.28.6] - 2026-12-31

### Fixed

- Mapped `dateOfBirth` to `"DateOfBirth"` (capital `D`) in `updateUserProfile()` ([users.ts](src/api/users.ts)) because the backend `PATCH /api/v1/users/profile` DTO silently ignored lowercase `"dateOfBirth"` while returning `204 No Content` (verified live against `http://localhost:9091/api/v1`). Documented in [docs/known-issues.md](docs/known-issues.md) and [docs/api.md](docs/api.md).

### Added

- Replaced the desktop user pill link in [Navbar.tsx](src/components/Navbar.tsx) with an accessible dropdown menu showing the user's name, email, role badge, **Profile**, and **Log out** (reusing `LogoutConfirmModal`, with outside-click, Escape, and route-change closing).

## [0.28.5] - 2026-12-30

### Changed

- Added a **glowing gradient glassmorphism** effect to `.se-card` in [index.css](src/index.css): frosted translucent surface (`backdrop-filter: blur(14px) saturate(145%)`) tuned for both light and dark modes, with a masked `1.5px` coral-violet-cyan gradient border (`#ff4d6d` → `#6d4aff` → `#22d3ee`) and soft ambient glow shadow on pointer hover. Honors `prefers-reduced-motion`.

## [0.28.4] - 2026-12-30

### Added

- Added a **concentric Ripple Wave** hover animation (`.se-ripple-wave-ring` in [index.css](src/index.css)) to the **Book** button in [RoomCard.tsx](src/components/RoomCard.tsx): three staggered expanding circles (`#ff4d6d`, `#6d4aff`, `#22d3ee`) radiate smoothly outward from the button's center on hover, respecting `prefers-reduced-motion`.

## [0.28.3] - 2026-12-30

### Changed

- Upgraded color palette on `.se-vhs-book-btn` (`RoomCard` **Book** button) and `.se-nav-glow` (`Navbar` hover glow beam) in [index.css](src/index.css) to a cohesive modern midnight (`#0f1220`), electric coral (`#ff4d6d`), rose-magenta (`#c93b7b`), violet (`#6d4aff`), and crisp cyan (`#22d3ee`) palette.

## [0.28.2] - 2026-12-30

### Changed

- Added **Glow Beam Shadow** hover effect (`.se-nav-glow` in `src/index.css`) to desktop navigation links in `src/components/Navbar.tsx`: layered coral/white glowing `text-shadow` paired with a soft glowing beam underline on pointer hover, honoring `prefers-reduced-motion`.

## [0.28.1] - 2026-12-30

### Changed

- Styled the **Book** button in `src/components/RoomCard.tsx` with a **Scotch VHS cassette** effect (`.se-vhs-book-btn` in `src/index.css`): dark charcoal body, diagonal retro rainbow-sunset stripes (`#e8475f`, `#f47a38`, `#f5b82e`, `#1fa69a`, `#1e3a5f`), fine horizontal scanlines, subtle RGB chromatic hover shimmer and ribbon slide, tactile press feel, and full `prefers-reduced-motion` support.

## [0.28.0] - 2026-12-30

### Changed

- **Full Responsive Polish (`360px`–`1440px` & `768px`-tall laptops)**:
  - Upgraded mobile input/select font size to `16px` (`text-base md:text-sm`) across `Input`, `MultiValueListInput`, `EditProfileModal`, `BookingDatesModal`, `LoginPage`, `SignupPage`, `SearchResultsPage`, `BookingCheckoutPage`, and `ManagerAvailabilityTab` to eliminate iOS auto-zoom.
  - Raised mobile tap targets to `>= 44px` across filter chips, calendar controls, modal close buttons, slideshow pause/counter badges, auth top bar controls, and Profile retry button.
  - Added dynamic viewport height bounds and internal scrolling (`max-h-[calc(100dvh-2rem)] overflow-y-auto`, portaled `BookingDatesModal`) across `HotelFormModal`, `RoomFormModal`, `EditProfileModal`, `BookingDatesModal`, `BookingBillModal`, `DateRangePicker`, and `SunsetScrollShowcase` gallery modal.
  - Tuned Home hero poster (`lg:min-h-[min(640px,calc(100svh-36px))]`) and Destinations showcase (`md:h-[clamp(400px,56svh,520px)]`, `text-[26px] sm:text-5xl` mobile city title) so key content, arrows, and thumbnails remain reachable on `360px` phones and `1366×768` laptops.
  - Added bottom clearance on `HotelDetailsPage` mobile/tablet view so the fixed Book bar never overlaps content below.

## [0.27.4] - 2026-12-30

### Changed

- **Refined Home Background Palette (`src/components/SunsetScrollBackdrop.tsx`)**: Replaced the muddy darkened gold backdrop at scroll top with StayEase's cohesive deep slate navy (`#0f172a → #1e283e`), transitioning smoothly on scroll through muted coral-rose dusk (`#4d2236`), dusky plum (`#322146`), and deep footer navy (`#0f172a`) with a soft coral/peach ambient radial glow. Keeps high WCAG contrast for all white headings across the Home page and frames the hero poster cleanly.

## [0.27.3] - 2026-12-30

### Changed

- **Framed Home Hero Poster (`src/pages/HomePage.tsx`, `src/index.css`, `src/components/Navbar.tsx`)**: Added outer margin framing (`px-3 pt-3 sm:px-5 sm:pt-4 lg:px-6 lg:pt-5`) and rounded card corners (`24–32px`) with soft elevation shadow (keeping the image clipped separately so search bar dropdowns extend freely outside). Added smooth entrance (`se-poster-enter`), continuous ambient Ken Burns drift (`se-hero-zoom`), touch-safe hover image zoom, sheen sweep, and shadow deepening — all honoring `prefers-reduced-motion`. Adjusted Home floating navbar top offset so it sits cleanly inside the poster's top edge and slides tighter on scroll.

## [0.27.2] - 2026-12-30

### Changed

- Separated the desktop theme toggle and **Profile / Sign up** white pill to the far right of the header (`lg:grid-cols-[1fr_auto_1fr]`) outside the centered dark navigation capsule, and removed the desktop logout icon from [Navbar.tsx](src/components/Navbar.tsx) (users can log out via the **Profile** page confirmation modal or mobile menu drawer).

## [0.27.1] - 2026-12-30

### Added

- **Mobile Bottom Navigation Bar (`src/components/MobileBottomNav.tsx`)**: Added a fixed 5-icon mobile navigation bar (`< md`) with a raised center coral **Search** circle (`/hotels/search`), flanked by **Home**, **My Bookings**, **Manager** (for `HOTEL_MANAGER`) or a quick-links grid menu (for guests/logged-out users), and **Profile / Log in**. Hidden on `/login`, `/signup`, and `/hotels/:hotelId` (where the mobile booking bar sits). Added safe bottom spacing above the footer and lifted `BackToTopButton` and `ToastViewport` on mobile so nothing overlaps.

## [0.27.0] - 2026-12-30

### Changed

- **Floating Pill Navbar (`src/components/Navbar.tsx`)**: Redesigned the navbar into a centered floating dark capsule (`#1c1c1e/92`, subtle blur & shadow) with a circular white StayEase emblem on the left, clean middle links (`Explore`, `Destinations`, `Why StayEase`, `How it works`, `My Bookings`, `Manager`, `Log in` based on route/auth state), compact theme/logout icon buttons, and a crisp white pill CTA on the right (`Sign up` when logged out, initial + name **Profile** pill when logged in). Floats directly over the Home hero (`fixed top-0`) and sticks cleanly on sub-pages (`sticky top-0`). Kept all existing links, role checks, mobile menu, and smooth-scroll handlers.

## [0.26.0] - 2026-12-30

### Changed

- **Redesigned Profile Page (`src/pages/ProfilePage.tsx`, `src/components/EditProfileModal.tsx`, `src/components/LogoutConfirmModal.tsx`)**:
  - Removed the JWT/API info note, `"Account"` badge, User ID / Role cards, and manual Refresh button. Loads fresh profile data automatically on mount with a `"Try again"` button on failure.
  - Centered `max-w-[900px]` layout with a soft coral-to-peach glass header card (large initial avatar, name, email, manager-only `"Hotel Manager"` badge, single-line `"Edit profile"` button on the right), `"Complete your profile"` progress bar (hidden once complete), two-column **Personal details** card with clickable `"Add gender"` / `"Add date of birth"` buttons, **Quick links** card (**My Bookings**, plus **Manager Dashboard** for managers only), and a quiet **Log out** control separated at the bottom with a confirmation dialog.
  - Moved profile editing into an accessible portaled `EditProfileModal` focused on the clicked field (`name`, `gender`, or `dateOfBirth`, `email` read-only, no future birth dates, Save/Cancel, loading state, success notice/toast). Full single-column mobile layout with full-width buttons.

## [0.25.3] - 2026-12-30

### Changed

- Removed the pause/play button from `AuthMediaPanel.tsx` so the desktop `/login` and `/signup` background video loops continuously (still respecting `prefers-reduced-motion` and staying hidden/unloaded on mobile).

## [0.25.2] - 2026-12-30

### Added

- **Auth Background Video & Poster (`public/videos/login.mp4`, `public/videos/login-poster.jpg`, `src/components/AuthMediaPanel.tsx`)**:
  - Downloaded [Pexels Video 8974141](https://www.pexels.com/video/a-time-lapse-video-of-a-luxury-home-with-ocean-view-8974141/) (`8974141-hd_1852_1042_30fps.mp4`, decoded stream `1280×720`, `37.2s`, `13.16 MB`) and compressed it with `ffmpeg` to **`4.1 MiB` (`4.27 MB`)** H.264 `yuv420p` with `-an` and `+faststart` (`1,116` frames verified with zero decode errors).
  - Extracted crisp poster frame `public/videos/login-poster.jpg` (`1280×720`, `133 KB`) at `t = 2s` and wired it into `AuthMediaPanel.tsx` (`onLoadedData` + `onCanPlay`).
  - Credited both assets in [docs/credits.md](docs/credits.md) and updated [README.md](README.md).

## [0.25.1] - 2026-12-30

### Changed

- **Full-screen 35/65 Login & Signup Redesign (`src/App.tsx`, `src/components/BrandLogo.tsx`, `src/components/AuthMediaPanel.tsx`, `src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`)**:
  - Hid `Navbar`, `Footer`, and `BackToTopButton` on `/login` and `/signup` for a full-screen auth experience.
  - Switched desktop (`>= 1024px`) to a `35% / 65%` split: left panel shows `/videos/login.mp4` (with `hero-stay.jpg` poster fallback, dark overlay, centered `BrandLogo` size `lg`, `"Welcome back to your perfect stay"`, and one small pause/play button); right side centers a `420px` form with a `"Back to home"` link, light/dark mode toggle, `BrandLogo`, `"Welcome to StayEase"`, and concise subtitle.
  - Hidden the entire video panel on mobile (`< 1024px`) so no video is displayed or downloaded on small screens.
  - Updated labels and CTAs (`Email *`, `Password *`, `"Sign in"`, `"Create an account"`, `"Name *"`, `"Create account"`, and **Guest / Hotel Manager** selector) with zero unsupported buttons (no Google/GitHub, `"Remember this device"`, or `"Forgot Password"`). Kept all auth API calls, redirects, and routes unchanged.

## [0.25.0] - 2026-12-30

### Changed

- **Redesigned Login & Signup Pages (`src/components/AuthMediaPanel.tsx`, `src/pages/LoginPage.tsx`, `src/pages/SignupPage.tsx`)**:
  - Desktop uses a clean two-column full-height split (form on left, full-height `/videos/login.mp4` media panel on right with dark overlay, `"Find your perfect stay"`, and pause/play toggle). Mobile shows a compact poster header (`hero-stay.jpg`) + form only and **never** loads the video.
  - Falls back smoothly to the poster image when `/videos/login.mp4` is missing, fails, or `prefers-reduced-motion` is enabled.
  - Added `BrandLogo`, inline field-level errors (`aria-invalid` / `aria-describedby`), accessible show/hide password toggle, two-card Guest / Hotel Manager radio selector on Signup, and `46–48px` touch targets. Kept all auth API calls, redirects, and routes unchanged (no unsupported Google login or Forgot password links).
  - Documented the optional video asset slot in [docs/credits.md](docs/credits.md).

## [0.24.3] - 2026-12-30

### Removed

- Removed `PortalFlyInSection.tsx` and its linked state from `HomePage.tsx` and `SunsetScrollShowcase.tsx`. The Home page now flows directly from the destinations carousel into **Popular destinations**.

## [0.24.2] - 2026-12-30

### Changed

- **Refined Portal Fly-In framing (`src/components/PortalFlyInSection.tsx`)**: Widened the starting card from a narrow portrait crop to a cinematic **16:10 frame** (`inset(24% 25% 24% 25% round 22px)` desktop, `inset(28% 6% 28% 6% round 18px)` mobile), pulled **`BEYOND`** and the active city name tightly beside the card edges (`24px` gap; stacked above/below on mobile), added subtle card ring/shadow framing, a subtle `"Scroll to explore"` hint, and a snappier `200vh` scroll track (`165vh` mobile).

## [0.24.1] - 2026-12-30

### Changed

- **Linked Destinations Carousel & Fly-In Section (`src/components/SunsetScrollShowcase.tsx`, `src/components/PortalFlyInSection.tsx`, `src/pages/HomePage.tsx`)**: Connected the active slide in the destinations carousel directly to the pinned fly-in section below via `onActiveSlideChange`. The fly-in stage now mirrors the active destination's photo, framing, region, name, tagline, and search link, flanked by **`BEYOND`** and the active place name (e.g. `VARANASI`, `DARJEELING`, `LADAKH`), over a transparent backdrop that blends seamlessly into the Sunset Scroll gradient.

## [0.24.0] - 2026-12-30

### Added

- **Scroll-pinned Portal Fly-In Section (`src/components/PortalFlyInSection.tsx`, `src/pages/HomePage.tsx`)**: Placed a centered rounded photo card (`~30%` width on desktop) flanked by large **`STAY`** / **`BEYOND`** display words inside a sticky full-viewport section. On scroll, `clip-path: inset()` expands smoothly to `0%` while border radius shrinks to `0`, the image gently zooms inward, the heading words glide outward and fade away, and the Udaipur caption plus **`View project`** link slide up from below (linking to live Udaipur search results). Includes a static accessible fallback for `prefers-reduced-motion`.

## [0.23.0] - 2026-12-30

### Changed

- **Smooth CSS & Motion Animations Polish (`src/index.css`, `src/components/PageTransition.tsx`, `src/components/Navbar.tsx`, `src/pages/HomePage.tsx`, `src/components/HotelCard.tsx`, `src/components/ImageWithFallback.tsx`, `src/pages/SearchResultsPage.tsx`, `src/pages/MyBookingsPage.tsx`, `src/pages/PaymentSuccessPage.tsx`, `src/components/BookingBillModal.tsx`, `src/components/CancelBookingModal.tsx`)**:
  - Upgraded route changes to a 240ms Motion fade + slide-up transition (`AnimatePresence mode="wait"`, scroll-to-top preserved) and added smooth Motion open transitions on `BookingBillModal` and `CancelBookingModal` (PDF generator unchanged).
  - Added CSS slow ambient zoom on Home hero image, staggered entrance on heading/subtitle/search card, touch-safe hover lift & image zoom (`@media (hover: hover) and (pointer: fine)`), arrow hover nudges, animated navbar link underlines, navbar shrink (`72px → 62px`) with deeper shadow on scroll, smooth CSS collapse drawers for the mobile menu and **Filter & sort** panel, sliding **My Bookings** tab indicator + tab panel fade, sliding toast entrance, smooth lazy image fade-in, and animated SVG stroke checkmark on confirmed payment.
  - Respected `prefers-reduced-motion` across every animation and transition.

## [0.22.0] - 2026-12-30

### Verified

- Updated [docs/verification.md](docs/verification.md) with live API, 13-minute `EXPIRED` booking, lint/typecheck/build, and code-audit results (flagged backend `hotel.owner.password` leak on `POST /hotels/search`).

### Fixed

- **City Search Case, Alias & Typo Handling (`src/lib/citySearch.ts`, `src/components/HotelSearchForm.tsx`, `src/pages/SearchResultsPage.tsx`, `src/lib/hotelSearch.ts`, `src/components/HotelFormModal.tsx`)**:
  - Added single-source `KNOWN_CITIES` list with case normalization, legacy/alternate city aliases (e.g. `Bangalore`/`Bangaluru` → `Bengaluru`, `Bombay` → `Mumbai`, `Alleppey` → `Alappuzha`, `Kodagu` → `Coorg`, `Simla` → `Shimla`, `Banaras`/`Varansi` → `Varanasi`, `Delhi` → `New Delhi`, `Bodh Gaya` → `Gaya`, `Ladakh` → `Leh`), and Levenshtein fuzzy typo suggestions.
  - Normalized city names on submit, in URL params, and in `HotelFormModal` (with `<datalist>` city suggestions).
  - Added automatic alternate-spelling fallback in `SearchResultsPage` when a primary search returns 0 results (e.g. trying `Bangalore` if the database stored `Bangalore` instead of `Bengaluru`), showing `"Showing stays listed under <City>."`.

## [0.21.3] - 2026-12-30

### Changed

- **Updated holiday charge explanation (`src/lib/bookingBill.ts`)**: Changed the **Holiday (+25%)** explanation on both the on-screen bill and generated PDF to `"Applies on public holidays (+25%)"`.

## [0.21.2] - 2026-12-30

### Changed

- **Bill occupancy & holiday rows (`src/lib/bookingBill.ts`)**: Renamed **High occupancy (+20%)** to **Limited rooms charge** with explanation `"Price rises when more than half the rooms are booked"` (removing the 20% and 80% wording), and hid **Holiday (+25%)** when zero (shown only for older bookings with non-zero holiday charges), on both screen and PDF.

## [0.21.1] - 2026-12-30

### Changed

- **Updated last-minute charge explanation (`src/lib/bookingBill.ts`)**: Changed the **Last-minute (+15%)** explanation on both the on-screen bill and generated PDF to `"Applies to stays on the booking day or the next day"`.

## [0.21.0] - 2026-12-30

### Changed

- **Plain-language Booking Bill & PDF (`src/lib/bookingBill.ts`, `src/lib/bookingBillPdf.ts`, `src/components/BookingBillModal.tsx`)**:
  - Updated **Bill details** to three columns (**Description**, **Why it applies**, **Amount**), stacking explanations directly under each charge name on mobile with zero sideways scrolling.
  - Added clear explanations for **Room price**, **Demand adjustment**, **High occupancy (+20%)**, **Last-minute (+15%)**, **Holiday (+25%)**, and **Grand total** (`"Total for all rooms and nights"`), showing `0.00` and `"Not applied"` when zero, and labelling negative Demand adjustments as discounts.
  - Added a one-line real-value summary above the table and `"Each percentage is applied to the price after the earlier charges."` below it, without altering stored amounts.

## [0.20.1] - 2026-12-30

### Changed

- **Always list all four additional charges on bill (`src/lib/bookingBill.ts`, `src/lib/bookingBillPdf.ts`, `src/components/BookingBillModal.tsx`)**: Always display **Demand adjustment**, **Last-minute charge**, **High occupancy charge**, and **Holiday charge** (showing `0.00` when zero, omitting the `"Applied:"` line for zero rows) along with **Additional charges total**, on both screen and PDF without altering calculations.

## [0.20.0] - 2026-12-30

### Changed

- **Redesigned Booking Bill & PDF (`src/lib/bookingBill.ts`, `src/lib/bookingBillPdf.ts`, `src/components/BookingBillModal.tsx`)**:
  - Replaced the wide date-by-charge table and repeated summary with a unified single-column 5-section order: **Header**, **Booked by** beside **Hotel**, **Stay details**, **Visitor details** table (`No.`, `Name`, `Gender`, `Age` from `gander`), and **Bill details** table (`Description` | `Amount`).
  - Multiplied per-room API charges by `roomsCount`, grouped **Room price** per date + **Room price subtotal**, summed non-zero **Additional charges** (**Demand adjustment**, **Last-minute charge**, **High occupancy charge**, **Holiday charge**) with dates applied (omitting zero charges) + **Additional charges total**, and highlighted **Grand total** (`booking.amount`).
  - Added rounding-tolerance mismatch warning (`> 0.05`) instead of forcing totals to match.
  - Added heading-orphan guards (`ensureSpace`), light alternating table rows, `INR` formatting, and page-number footers in A4 PDF; fixed footer outside scrollable modal body so Grand total never covers content.

## [0.19.0] - 2026-12-30

### Added

- **Full Booking Bill & Lazy A4 PDF Download (`src/components/BookingBillModal.tsx`, `src/lib/bookingBillPdf.ts`, `src/lib/bookingBill.ts`, `src/lib/billLogo.ts`, `src/types/booking.ts`)**:
  - Extended `MyBookingItem` with optional `hotelCity`, `hotelContactInfo`, `roomCapacity`, and `charges[]` from `GET /users/myBookings`.
  - Upgraded the bill modal to the full 6-part structure matching the PDF: Header (single-source vector StayEase logo, booking `#`, booked date, status), Billed to (`GET /users/profile` name & email), Hotel details, Stay & guest list, Date-wise charges (desktop table, mobile vertically stacked rows with zero sideways scroll), and Summary (per-charge totals, per-room subtotal, rooms, grand total `amount` to 2 decimals).
  - Installed `jspdf` and `jspdf-autotable` with dynamic `import()` so they load only when **Download PDF** is clicked, generating selectable-text A4 `StayEase-Bill-{id}.pdf` with `INR` formatting, repeated table headers, page numbers, and clear `CANCELLED` marking without claiming a refund was completed.
  - Restricted **Download PDF** to `CONFIRMED` and `CANCELLED` bookings; skips missing fields, invents no taxes/GST/payment IDs, and handles empty `charges` cleanly.

## [0.18.1] - 2026-12-30

### Fixed

- **Destinations Slideshow Auto-Advance & Edge Arrows (`src/components/SunsetScrollShowcase.tsx`, `src/index.css`)**:
  - Moved `.btn-press` into `@layer components` so Tailwind `absolute`/`fixed` utilities are never overridden, fixing arrow placement and floating buttons across the app.
  - Wrapped Previous/Next arrows in dedicated edge-centered `inset-y-0` containers so hover/scroll transforms never override their alignment and foreground text (`px-16 sm:px-20`) stays clear.
  - Switched slideshow state to a single atomic `globalIndex` (`0..19`) cycling every **4 seconds** through all 5 photos in each category, advancing across all 4 categories, and looping after all 20 while syncing title, region, tagline, button, counter, active tab, and highlighted thumbnail together.
  - Restricted auto-pause strictly to: mouse hovering main image, hidden browser tab (`visibilitychange`), open gallery modal, or manual Pause (starting paused when `prefers-reduced-motion` is enabled, with instant switches when Play is clicked).
  - Added a thin 4-second progress bar along the bottom edge of the main image, a compact Pause/Play button next to the `1 / 5` counter, clean timer restarts on thumbnail/arrow/tab clicks, and `createPortal(..., document.body)` for the gallery modal.

## [0.18.0] - 2026-12-30

### Changed

- **UI Simplification & Mobile Cleanup**:
  - **Light mode default** (`src/context/ThemeContext.tsx`): removed `prefers-color-scheme: dark` fallback so new visitors start in light mode (dark mode toggle and saved choice preserved).
  - **Mobile spacing & formatting** (`src/index.css`, `src/components/Card.tsx`, `src/lib/hotelSearch.ts`): `16px` page and card padding, `24px` mobile section gaps, `44px–48px` controls, smaller mobile headings, and shared `formatDisplayDate` (`Wed, 30 Dec`) / `formatCompactDateRange` (`30-31 Dec`) replacing remaining raw `yyyy-MM-dd` strings in Search Results, Cancel modal, Manager Reports, and Manager Availability.
  - **Home** (`src/pages/HomePage.tsx`, `src/components/HotelSearchForm.tsx`): concise `"Find your perfect stay"` hero line, solid high-contrast search card, removed decorative badges and nested boxes.
  - **Search results** (`src/pages/SearchResultsPage.tsx`, `src/components/HotelCard.tsx`): sticky one-line summary (`"Goa · 30-31 Dec · 1 room"`) with **Edit** toggle (only summary is sticky), consolidated **Filter & sort** button, removed `"Available"` badge and `"Available only"` filter (search API does not verify availability), and compact hotel cards.
  - **My Bookings & Bill** (`src/pages/MyBookingsPage.tsx`, `src/components/BookingBillModal.tsx`): all four filter tabs visible in a 4-column row at `375px`, compact cards with side-by-side **View bill** and subtler **Cancel booking**, and a flat vertically stacked bill modal with **Grand total** and **Close**/**Print** pinned in a sticky footer.

## [0.17.0] - 2026-12-30

### Added

- **Sunset Scroll & Smooth Scroll (`src/context/SmoothScrollContext.tsx`, `src/context/useSmoothScroll.ts`, `src/components/SunsetScrollBackdrop.tsx`, `src/components/MotionReveal.tsx`, `src/components/BackToTopButton.tsx`)**:
  - Installed `lenis` and `framer-motion` (`<MotionConfig reducedMotion="user">`).
  - Added GPU-composited (`opacity` / `transform` only) cross-faded Home backdrop blending **warm gold (`#F6B26B`) → coral (`#E8475F`) → dusky purple (`#4B3666`) → deep night navy (`#1F2839`)**, a soft glowing sinking sun fading out at dusk, a subtle dark readability scrim with a `glass` `Badge` variant, and a thin sunset-gradient top progress bar.
  - Added scroll-driven vertical parallax and deepening warm sunset tint to `SunsetScrollShowcase.tsx`, plus staggered fade/slide reveals on Home sections and cards.
  - Enabled Lenis smooth wheel scrolling on desktop (native touch scrolling preserved on mobile, completely disabled for `prefers-reduced-motion`), header-offset glide links in `Navbar`, floating `BackToTopButton`, ref-counted page scroll lock inside `useDialogFocus` and the mobile nav drawer, and `data-lenis-prevent` on dropdowns, date pickers, and scrollable modals.

## [0.16.1] - 2026-12-30

### Added

- **View Bill Modal (`src/components/BookingBillModal.tsx`, `src/pages/MyBookingsPage.tsx`, `src/index.css`)**: Added a read-only, accessible **View bill** modal on every booking card displaying the exact backend-returned booking details (ID, status, hotel, room type, check-in/out dates, room count, guests, and total amount in INR with no invented tax/fee breakdown) plus a **Print bill** button backed by `@media print` styles.

## [0.16.0] - 2026-12-30

### Changed

- **Polished Destinations Showcase (`src/components/SunsetScrollShowcase.tsx`, `src/index.css`)**:
  - Removed the badge and tab number counts; updated heading to **`"Where will India take you?"`** with subtitle **`"Golden ghats, snowy peaks and quiet backwaters. Find a stay near every view."`**
  - Replaced Gaya's photo with the authentic **Mahabodhi Temple & Animesh Lochan Chaitya** (`1920 × 1280`, Bodh Gaya, Bihar) and renamed `"Taj Mahal"` to **`"Agra"`** (keeping `searchCity: 'Agra'`).
  - Centred `max-w-[1200px]` layout with main image `520px` desktop / `420px` mobile so all 5 equal thumbnails sit cleanly in view without scrolling.
  - Added 5-second auto-slide with smooth fade + slow Ken Burns zoom (`prefers-reduced-motion` aware), pausing on hover/focus/touch; glass Previous/Next arrows; mobile touch swipe; evocative taglines under each city name; per-category `1 / 5` counter; and a **`"View all 20 destinations"`** modal grid grouped by category.

## [0.15.1] - 2026-12-30

### Verified

- Added read-only verification report in [docs/verification.md](docs/verification.md) (lint/typecheck/build pass; flagged missing "View bill" in My Bookings and blocked Chrome DevTools screenshots).

### Changed

- Expanded `SunsetScrollShowcase.tsx` to **20 unique local destinations** organized into 4 collections of 5 (`5 × 4`):
  - **Heritage & Gold (5):** Varanasi, Jaisalmer, Gaya, Taj Mahal, Jaipur.
  - **Mountains & Snow (5):** Leh (Ladakh), Shimla, Manali, Darjeeling, Rishikesh.
  - **Coast & Backwaters (5):** Goa, Udaipur, Alleppey (Alappuzha), Andaman, Munnar.
  - **Cities & Southern Gems (5):** New Delhi, Hampi, Coorg (Kodagu), Ooty, Mumbai.
- Added global counter (`01 / 20`), previous/next controls, and seamless auto-advance across all 4 collections.

## [0.15.0] - 2026-12-30

### Added

- **Sunset Scroll Showcase (`src/components/SunsetScrollShowcase.tsx`)**: Placed directly **below** the restored main hero (`public/images/hero-stay.jpg`), featuring **5 + 5** destination banners from different Indian places:
  - **Heritage & Gold (5):** Varanasi, Jaisalmer, Gaya, Taj Mahal, Jaipur.
  - **Hills & Coast (5):** Goa, Leh (Ladakh), Shimla, Darjeeling, Udaipur.
  - Includes desktop scroll-driven crossfades, sunset gradient overlays & progress bar, auto-play/pause toggle, direct 5-thumbnail selector strip, destination CTA filling the hero search bar, and `prefers-reduced-motion` support.

## [0.14.1] - 2026-12-30

### Changed

- Restored the previous Home hero banner image (`public/images/hero-stay.jpg` — sunlit coastal resort terrace & infinity pool) used before the sunset scroll change.

## [0.14.0] - 2026-12-30

### Changed

- **Final Quality Pass**:
  - **Route code-splitting (`src/App.tsx`)**: Converted all 13 pages to `React.lazy` + `Suspense` with an accessible loading fallback (`RouteLoadingFallback`).
  - **Unused code & hotlink cleanup**: Deleted unused `src/components/HeroSunsetBanner.tsx` and `src/lib/stockPhotos.ts`. Switched `LoginPage.tsx` and `SignupPage.tsx` editorial photos to local WebP assets (`/images/stays/hotel-6.webp`, `/images/stays/hotel-2.webp`).
  - **Double-submit & redirect-loop hardening**: Added synchronous `useRef` submit locks in `LoginPage.tsx` and `SignupPage.tsx`; prevented redirecting back to `/login` or `/signup` after login.
  - **Footer**: Added conditional **Manager Dashboard** link shown only to `HOTEL_MANAGER` users.
  - **ErrorBoundary**: Guarded `console.error` behind `import.meta.env.DEV` so production stays clean.
  - **Documentation**: Added [docs/known-issues.md](docs/known-issues.md) documenting backend quirks including the **check-out date currently being charged**, `"gander"` field spelling, `totalCount` revenue naming, missing single-room `GET`, and more; updated `README.md`.

### Unchanged

- No new features added; backend, API endpoints, auth rules, and booking flows remain unchanged.

## [0.13.0] - 2026-12-30

### Changed

- **Real Logout (`POST /auth/logout`, `204`)**:
  - Added `logoutUser()` (`src/api/auth.ts`, no `Authorization` header sent).
  - Updated `AuthContext.logout()` to call `POST /auth/logout` before clearing the in-memory access token, user, and roles.
  - Updated `Navbar.tsx` and `ProfilePage.tsx` to disable logout controls while pending, navigate to `/` on success, and show an error without clearing session or claiming logout on failure.
  - Removed all earlier notes stating there was no logout endpoint (`AuthContext.tsx`, `LoginPage.tsx`, `ProfilePage.tsx`, `README.md`, `docs/api.md`).
- **Profile Editing (`PATCH /users/profile`, `204`)**:
  - Added `ProfileGender`, `UpdateProfileRequest` (`src/types/auth.ts`), and `updateUserProfile()` (`src/api/users.ts`).
  - Restyled `ProfilePage.tsx` and added inline editing for `name`, `dateOfBirth` (no future dates), and `gender` (`MALE` | `FEMALE` | `OTHER`), with `email` read-only and strict non-empty validation.
  - Reloads `GET /users/profile` after saving so the navbar name updates immediately.

### Unchanged

- Backend, existing search/booking/manager endpoints, and auth token rules remain unchanged.

## [0.12.0] - 2026-12-30

### Added

- **Hotel Manager Tabs (`ManagerHotelDetailsPage.tsx`)**:
  - Added accessible **Rooms**, **Bookings**, **Reports**, and **Availability** tabs.
  - Added `ManagerBookingsTab.tsx` (`GET /admin/hotels/{hotelId}/bookings`) with responsive table/mobile cards and status badges.
  - Added `ManagerReportsTab.tsx` (`GET /admin/hotels/{hotelId}/reports?startDate&endDate`) defaulting to the last 30 days (filtered by creation date) with INR cards for confirmed bookings, total revenue (`totalCount`), and average revenue (`avgRevenue`).
  - Added `ManagerAvailabilityTab.tsx` (`GET` & `PATCH /admin/inventory/rooms/{roomId}`) with room selector, paginated daily table, date-range update form (always sending all four fields), and confirmation modal before closing dates.
  - Added `src/types/admin.ts` and updated `src/api/adminHotels.ts`, `README.md`, and `docs/api.md`.

### Unchanged

- Backend, existing public/guest endpoints, auth rules, routes, and booking flows remain unchanged.

## [0.11.0] - 2026-12-30

### Changed

- **Home Hero Image (`HomePage.tsx`, `public/images/hero-villa-sunset.webp`)**:
  - Replaced the home page hero with a local, compressed **`1920 × 1080` WebP (`155 KB`)** twilight poolside villa photo from Unsplash (no hotlinking, no distant city skyline).
  - Updated hero headline to **`"Find your perfect stay"`** above the dark glass search bar, with responsive mobile focal framing (`object-[58%_28%] md:object-[center_36%]`), readable dark gradient scrim, and descriptive `alt` text.
- **Matching Local Hotel & Room Fallbacks (`src/lib/sampleImages.ts`, `public/images/stays/*.webp`)**:
  - Replaced random Picsum URLs with 12 visually verified local WebP photos (6 hotels/villas + 6 rooms/suites, `47–174 KB` each) matched to property/room names by keyword.
  - Real backend `photos` URLs always take priority. Wired `fallbackSrc` into `HotelCard.tsx`, `RoomCard.tsx`, and `HotelDetailsPage.tsx`.
- Updated `docs/credits.md` and `README.md`.

### Unchanged

- Backend, API endpoints, auth rules, routes, and booking flows remain unchanged.

## [0.10.0] - 2026-12-30

### Added

- **Hotel Manager Dashboard (`/manager`, `/manager/hotels/:hotelId`)**:
  - Added `src/api/adminHotels.ts` covering `GET`/`POST` `/admin/hotels`, `GET`/`PUT`/`DELETE` `/admin/hotels/{hotelId}`, `GET`/`POST` `/admin/hotels/{hotelId}/rooms`, and `PUT`/`DELETE` `/admin/hotels/{hotelId}/rooms/{roomId}` (`204 No Content` deletes).
  - Added `hasHotelManagerRole` in `src/lib/jwt.ts` and `ManagerRoute.tsx` role guard (shows `403` screen for non-managers, redirects logged-out users to `/login`).
  - Shown **Manager** link in `Navbar.tsx` (desktop & mobile) strictly for `HOTEL_MANAGER` users.
  - Added `ManagerHotelsPage.tsx` (list, create, edit preserving `active`, delete with backend error display, no Activate button).
  - Added `ManagerHotelDetailsPage.tsx` (hotel details edit/delete + room list create, edit from list data with no single-room `GET`, delete with backend error display).
  - Added reusable `HotelFormModal.tsx`, `RoomFormModal.tsx` (with availability update notice on edit), `MultiValueListInput.tsx` (multiple photo URLs & amenities), and `ConfirmDeleteModal.tsx`.
  - Updated `README.md`, `docs/api.md`, and `design-system/stayease/MASTER.md`.

### Unchanged

- Backend, existing public/guest API endpoints, auth rules, routes, and booking flows remain unchanged. No bookings, reports, or inventory management added.

## [0.9.0] - 2026-12-30

### Changed

- **Restyled Booking Checkout (`BookingCheckoutPage.tsx`)**:
  - Updated progress steps to **Dates**, **Guests**, **Payment**.
  - Two-column desktop layout (stacked on mobile) using `Card`, `Badge`, and `Button` primitives, with sticky right summary showing hotel, room, formatted dates, room count, and backend-returned INR amount (and temporary `ImageWithFallback` `sampleKey` cover).
  - Upgraded guest cards to include per-field **inline validation** (`aria-invalid` / `aria-describedby`) while keeping exact `"gander"` field spelling.
  - Highlighted the 10-minute countdown timer in the last 2 minutes and presented a clear expired state with **Start again**.
- **Restyled Payment Result Pages (`PaymentSuccessPage.tsx`, `PaymentFailurePage.tsx`)**:
  - Success page clearly differentiates **Confirming**, **Confirmed**, and **Still pending** states with `Badge` indicators and **My Bookings** links on every outcome.
  - Failure page uses unified design-system cards, urgency highlight on the 10-minute hold, and allows **Retry payment** only while not expired.
- **Restyled My Bookings & Modal (`MyBookingsPage.tsx`, `CancelBookingModal.tsx`)**:
  - Added accessible filter tabs (`role="tablist"`): **All**, **Confirmed**, **Pending** (`RESERVED`, `GUEST_ADDED`, `PAYMENT_PENDING`), and **Cancelled** (`CANCELLED`, `EXPIRED`) with live counts.
  - Booking cards display `Badge` status, formatted dates, rooms, guests, and INR amounts; added per-tab and overall empty states, skeleton loaders, cancellation confirmation modal, and success/error toasts.

### Unchanged

- All API calls, routes, `"gander"` field spelling, 10-minute expiry behaviour, and backend remain unchanged.

## [0.8.0] - 2026-12-30

### Added

- **Temporary sample images helper (`src/lib/sampleImages.ts`)**:
  - Centralizes deterministic **temporary** Picsum sample images (`https://picsum.photos/seed/{key}/1200/800`) with a single `USE_SAMPLE_IMAGES` flag for easy removal later.
  - Keys built from type + ID (`hotel-1`, `room-3`, gallery `hotel-1-1`..`hotel-1-4`) and home slots (`hero`, `goa`, etc.).
- Updated `ImageWithFallback.tsx` to follow a strict no-loop chain: real backend photo (or existing local asset) → deterministic Picsum sample image → plain placeholder (`Building2` icon + label).
- Wired `sampleKey` and `getHotelSampleGallery` into `HotelCard.tsx`, `RoomCard.tsx`, `HotelDetailsPage.tsx`, `HomePage.tsx`, and `HeroSunsetBanner.tsx` (preserving custom `objectPosition` and `fetchPriority`).
- Updated `README.md` and `docs/credits.md` to document these as temporary sample images.

### Unchanged

- Backend, API endpoints, auth rules, routes, and booking flows remain unchanged.

## [0.7.0] - 2026-12-30

### Changed

- **Restyled Search Results (`SearchResultsPage.tsx`, `HotelCard.tsx`, `Pagination.tsx`)**:
  - Added a compact sticky search bar (`top-[72px]`) prefilled from URL query parameters.
  - Responsive 1 / 2 / 3 column grid of `HotelCard` items showing image (consistent placeholder), name, city, up to 3 amenities with icons (`src/lib/amenityIcons.tsx`), and price labelled **`"from ₹X / night (average)"`**.
  - Explicitly labelled price sorting and filters as applying to the **current page only**.
  - Added `Card`-styled skeleton loaders, helpful empty state with quick city buttons, error state with retry, and updated `Pagination`.
- **Restyled Hotel Details (`HotelDetailsPage.tsx`, `RoomCard.tsx`)**:
  - Replaced bento gallery with **one large preview image plus clickable thumbnails** and a **keyboard-accessible lightbox** (`Escape`, `ArrowLeft`/`ArrowRight`, thumbnail strip, focus trap).
  - Header now displays property **name, city, and address** (null-safe).
  - Added contextual `lucide-react` icons for hotel and room amenities via `src/lib/amenityIcons.tsx`.
  - Updated `RoomCard` to label base price as **`"starting price / night"`** with consistent photo placeholder, capacity, amenities, and enabled **Book** button.
  - Added a **fixed bottom booking bar on mobile** showing selected dates alongside the sticky desktop booking panel.
- **Consistent Placeholder (`ImageWithFallback.tsx`)**:
  - Replaced random fallback stock photos on search cards, room cards, and details gallery/lightbox with one consistent StayEase branded placeholder whenever `photos` are `null`, empty, or fail to load. Zero invented ratings, reviews, maps, or discounts.
- **Home Glass Search Bar & Hero Photos (`HotelSearchForm.tsx`, `DateRangePicker.tsx`, `Navbar.tsx`, `HeroSunsetBanner.tsx`, `src/index.css`)**:
  - Unified dark glass style (`rgba(20, 18, 28, 0.55)`, `blur(20px) saturate(160%)`, solid `#14121c` fallback) across the merged `76px` hero search bar, navbar, mobile drawer, city suggestions, and range calendar dropdowns with `#E8475F` accents and weekday date formatting (`"Wed, 30 Dec"`).
  - Replaced hero photos for Jaisalmer (Bada Bagh), Shimla (snowy Christ Church & Ridge), Goa (Palolem Beach huts), Varanasi (golden morning ghats), Gaya (Bodh Gaya white Buddha), Leh (Leh Palace), and Darjeeling (Toy Train); updated `docs/credits.md`.

### Unchanged

- All API endpoints, authentication rules, routes, booking flows, and backend remain unchanged.

## [0.6.0] - 2026-12-30

### Changed

- Updated design system tokens (`src/index.css`, `index.html`, `design-system/stayease/MASTER.md`) using `ui-ux-pro-max` guidance:
  - Switched fonts to **Plus Jakarta Sans** (headings) and **Inter** (body).
  - Updated palette to coral primary accent (`#E94B5F`) with WCAG AA CTA fill (`#D43449`, hover `#C92A40`, `4.79:1` / `5.40:1` vs white), dark navy text (`#0F172A`), and warm off-white sections (`#FAF7F5`), plus matching dark navy mode.
  - Added explicit 8px spacing scale (`--space-1`–`--space-12`), `1200px` max content width (`.se-container`), and consistent radius/shadow tokens.
- Added reusable UI primitives: `Input.tsx`, `Card.tsx`, `Badge.tsx`, and `Section.tsx` (alongside updated `Button.tsx` and `Skeleton.tsx`).
- Updated `Navbar.tsx` to be sticky and turn solid on scroll (transparent over the full-width Home hero, solid white on scroll or inner pages) with mobile menu and auth-aware links.
- Updated `Footer.tsx` to dark navy `#0F172A` with working links only.
- Redesigned `HomePage.tsx` with:
  1. Full-width hero image (`/images/hero-stay.jpg`), dark overlay, headline, and existing `HotelSearchForm`.
  2. Popular destinations (**Goa**, **Mumbai**, **Jaipur**, **Bengaluru**) that fill the search city, scroll smoothly to the search bar, and focus the check-in date picker (`focusDateSignal`).
  3. **Why StayEase** listing only real implemented features.
  4. **How it works** in three steps: Search, Book, Pay.
  5. Host sign-up banner (`/images/host-banner.jpg`) linking to `/signup`.
- Downloaded 6 sized free-licence Unsplash photos into `public/images/` with descriptive `alt` text and documented sources in `docs/credits.md`.
- Added `HeroSunsetBanner` (`src/components/HeroSunsetBanner.tsx`) replacing the main Home hero with 14 iconic Indian destination sunset banners (`Varanasi`, `Leh, Ladakh`, `New Delhi`, `Manali`, `Rishikesh`, `Taj Mahal`, `Jaipur`, `Udaipur`, `Munnar`, `Alleppey (Alappuzha)`, `Hampi`, `Coorg (Kodagu)`, `Goa`, `Darjeeling`), subtle scroll parallax shift, auto-rotation with play/pause/prev/next controls, no cluttered side pill stack, and the active destination name written directly inside the banner.

### Unchanged

- All API endpoints, authentication rules, routes, booking flows, and backend remain unchanged.

## [0.5.0] - 2026-12-30

### Changed

- Redesigned the full StayEase frontend with an original warm boutique Airbnb-style aesthetic, light/dark mode (`ThemeProvider`, `stayease_theme` key in `localStorage`), `Button` (press + ripple), `ToastProvider`/`ToastViewport`, `PageTransition`, `Footer`, and `useScrollReveal` (`IntersectionObserver`) with `prefers-reduced-motion` support.
- Added curated Unsplash hospitality photography (`src/lib/stockPhotos.ts`) and upgraded `ImageWithFallback` to support `fallbackSrc`.
- Added `NotFoundPage` (`*` 404 route), `ErrorBoundary`, dynamic per-route `<title>`, route-change focus management, accessible dialog focus trapping (`useDialogFocus`), always-mounted toast live regions, touch-safe hover gating, `tabular-nums`, interactive `DateRangePicker`, and shimmer `Skeleton`.

## [0.4.0] - 2026-12-29

### Added

- `BookingStatus` and `MyBookingItem` types (`src/types/booking.ts`), `getMyBookings` (`GET /users/myBookings`), and `cancelBooking` (`POST /bookings/{id}/cancel`, `204 No Content`).
- `CancelBookingModal` and protected `MyBookingsPage` (`/my-bookings`) sorted newest first, with status badges, INR amounts, and **Cancel booking** strictly for `CONFIRMED` bookings.

## [0.3.0] - 2026-12-29

### Added

- Booking and payment flow: `initBooking`, `addBookingGuests` (preserving exact `"gander"` spelling), `initiateBookingPayment`, `getBookingStatus`, `BookingDatesModal`, `BookingCheckoutPage`, `PaymentSuccessPage` (polling every 2s up to 30s), `PaymentFailurePage`, `sessionStorage` booking persistence, and 10-minute expiry countdown.

## [0.2.0] - 2026-12-29

### Added

- Hotel search (`POST /hotels/search`) and hotel details (`GET /hotels/{hotelId}/info`), `HotelSearchForm`, `HotelCard`, `RoomCard`, `Pagination`, `ImageWithFallback`, `HomePage` search, `SearchResultsPage` (URL-synced), and `HotelDetailsPage`.

## [0.1.0] - 2026-12-29

### Added

- Initial React 19 + Vite 6 + TypeScript + Tailwind CSS v4 setup, Vite proxy to `http://localhost:9091`, Axios client with envelope unwrapping, in-memory JWT access token auth, single-flight 401 refresh, signup/login/profile pages, navbar, `README.md`, `docs/api.md`, and `CHANGELOG.md`.
