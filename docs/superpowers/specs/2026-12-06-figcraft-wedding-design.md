# Design Spec: PWA-RAB FigCraft UI & Tactile 3D Diorama

## Intent
Create a cohesive wedding planning visual package combining:
1. **Editable Vector UI** inside `C:\laragon\www\PWA-RAB\design\pwa-rab.figcraft` (built with reusable components, design styles, and tactile layered depth).
2. **Tactile 3D Miniature Diorama Render** saved to `C:\laragon\www\PWA-RAB\design\pwa-rab-diorama.png` and placed onto a showcase frame inside `pwa-rab.figcraft`.

Based on reference screens:
- `design/example/f89fae137380f7a8afbb6540c602091b.webp`
- `design/example/original-8837dc03ca71619f0ebb5359dc799288.webp`

**Explicit Exclusion:** **AI Card Maker** is omitted from both the FigCraft UI screens and the 3D diorama render.

## Approaches Considered
- **Option A — Editable FigCraft Vector UI only:** Full layer/component editability in `pwa-rab.figcraft`, but lacks the sculpted 3D figurine/diorama render aesthetic.
- **Option B — 3D Diorama Render only:** Captures the whimsical handcrafted miniature diorama look directly, but UI elements cannot be edited or inspected per layer in FigCraft.
- **Option C — Both (Selected):** Builds editable, token-driven UI screens and components in `pwa-rab.figcraft` alongside a dedicated 3D miniature diorama showcase image of the same wedding planner elements.

## Visual Direction & Palette
Harmonizes the reference aesthetic with `06-DESIGN-SYSTEM.md` ("Invitation Ledger") and FigCraft's built-in fonts:
- **Canvas / Backdrop:** Soft Dusty Blush `#F1D2D4`
- **Card / Surface (Off-White):** `#FCF9F7` and `#FFFFFF`
- **Soft Muted Tile:** `#F7EFF1`
- **Primary Mauve:** `#A66D84` (active badges, primary CTA accents)
- **Dusty Rose:** `#C98A9A` (highlights, soft accents)
- **Dark Charcoal Accent:** `#2A2729` (countdown pill, active filter chips, checkboxes, primary chart segment)
- **Warm Gold / Sand Accent:** `#C79A4B` / `#F3D58D` (budget ring segment, subtle hairline rules)
- **Typography:** `Playfair Display` (display headers, section titles, key totals) + `Inter` (UI labels, tabular metrics, checklist & ledger rows)
- **Tactile Depth:** Layered soft ambient shadows, crisp inner borders (`#EADFE2`), `24px–28px` phone shells, and `16px` nested cards.

## Scope & Screen Inventory (No AI Card Maker)
1. **S1 — Events Dashboard:** `"Events"` header with `+` button, filter pills (`All`, `Engagement`, `Mehndi`, `Wedding`), and 3 stacked event cards with photo placeholders, status pills (`Completed`, `Upcoming`, `Planning`), dates, and locations.
2. **S2 — Wedding Overview & Countdown:** Couple header, hero date/photo card (`Saturday, Oct 18, 2026`), dark charcoal countdown bar (`30 WEEKS · 5 DAYS · 5 HOURS`), 2×2 metric tiles (`Task Done 45%`, `Guests RSVP 62%`, `Spent`, `Upcoming 4 Days`), `"Continue Planning"` 2×2 quick-access grid (`Budget`, `To-do Lists`, `Vendor Shortlist`, `Inspirations`), and bottom navigation bar.
3. **S3 — To-Do List:** Header with `+`, segmented filter chips (`All`, `Completed`, `Ongoing`), and tactile checklist cards including an expandable parent task with nested subtasks (`Outfit tryout`, `Find matching neck tie`).
4. **S4 — Budget Tracker:** Total Budget card with progress bar, 2-up metric cards (`Guest Attending`, `Budget per Guest`), Budget Breakdown card with 4-color donut ring (`Venue`, `Decor`, `Food`, `Bridal Wear`), and `History` ledger rows.
5. **S5 — Vendor Shortlist & Floating Vendor Cards:** Shortlists/Finalized screen plus two standalone floating dimensional vendor cards (`Venue · JYP Nation Hall · Finalize →` and `Photographer · Keas Studio · Finalize →`).
6. **Showcase — 3D Diorama Scene:** Handcrafted miniature clay/paper-craft diorama image featuring the Events dashboard, countdown/metric cards, to-do list, budget donut card, and vendor cards in dusty rose, mauve, off-white, and dark charcoal (without AI Card Maker).

## Design Calls (Defaults Applied)
- **Currency & Copy:** Adapted to **Rp (IDR)** for budget/spent totals to match `01-PRD.md` (`PWA-RAB`), while preserving the exact layout proportions and recognizability of the reference screens.
- **FigCraft Structure:** Page 1 (`UI Screens`) holds the 5 mobile screens, floating vendor cards, and reusable component definitions; Page 2 (`3D Diorama Showcase`) presents the generated figurine-style diorama render alongside a palette/token strip.
