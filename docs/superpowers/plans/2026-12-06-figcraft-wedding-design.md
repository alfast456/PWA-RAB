# PWA-RAB FigCraft UI & 3D Diorama Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the 5-screen editable Wedding RAB Planner UI (plus floating vendor cards and reusable styles/components) in `design/pwa-rab.figcraft` and generate a matching handcrafted 3D miniature diorama showcase render at `design/pwa-rab-diorama.png`, using Indonesian Rupiah (`Rp`) and explicitly omitting AI Card Maker.

**Architecture:** Use FigCraft MCP (`page.*`, `style.*`, `node.create`, `component.create`, `image.place`, `screenshot`, `design.audit`, `save_file`) to construct a two-page design file (`UI Screens` and `3D Diorama Showcase & Tokens`), while dispatching the `image-generator` subagent to produce the sculpted pastel diorama visual from the two reference images.

**Tech Stack:** FigCraft Desktop MCP (`127.0.0.1:7979`), `image-generator` subagent, `Playfair Display` + `Inter` fonts.

**Spec:** `docs/superpowers/specs/2026-12-06-figcraft-wedding-design.md`

## Global Constraints
- Palette: Blush backdrop `#F1D2D4`, Off-white card `#FCF9F7`/`#FFFFFF`, Muted tile `#F7EFF1`, Mauve `#A66D84`, Dusty Rose `#C98A9A`, Dark Charcoal `#2A2729`, Antique Gold `#C79A4B`, Warm Sand `#F3D58D`, Subtle Border `#EADFE2`.
- Currency: Always use Indonesian Rupiah (`Rp`, e.g., `Rp 450.000.000`, `Rp 186.000.000`, `Rp 186jt`).
- Exclusion: Do NOT include or reference **AI Card Maker** anywhere in the UI or diorama.
- Contrast & Readability: Dark charcoal `#2A2729` or `#362E31` text on light surfaces; crisp `#FFFFFF` on mauve/charcoal surfaces.

---

### Task 1: Generate 3D Tactile Miniature Diorama Render
**Files:**
- Reference: `design/example/f89fae137380f7a8afbb6540c602091b.webp`
- Reference: `design/example/original-8837dc03ca71619f0ebb5359dc799288.webp`
- Create: `design/pwa-rab-diorama.png`

- [ ] **Step 1:** Invoke `image-generator` with the two reference images, specifying a whimsical handcrafted clay/paper-craft miniature diorama of the Events dashboard, countdown/metric cards, to-do list, Rupiah budget tracker with 3D donut chart, and floating vendor cards (NO AI Card Maker).
- [ ] **Step 2:** Inspect `design/pwa-rab-diorama.png` via `read_file` to verify layout recognizability, Rupiah values, palette accuracy, and absence of AI Card Maker.

### Task 2: Initialize FigCraft Pages, Paint Styles, Text Styles & Reusable Components
**Files:**
- Modify: `design/pwa-rab.figcraft`

- [ ] **Step 1:** Rename `Page 1` to `UI Screens`, set page background `#F1D2D4`, and add `Page 2` named `3D Diorama Showcase` with background `#F1D2D4`.
- [ ] **Step 2:** Create paint styles (`Blush/Canvas`, `Surface/OffWhite`, `Surface/White`, `Surface/MutedTile`, `Brand/Mauve`, `Brand/DustyRose`, `Accent/Charcoal`, `Accent/Gold`, `Accent/Sand`, `Border/WarmLine`) and text styles (`Display/H1`, `Display/H2`, `Display/Metric`, `Body/Title`, `Body/Regular`, `Body/Caption`).
- [ ] **Step 3:** Build reusable components on a `Components` section or top strip (StatusBar `375x44`, BottomNav `375x68` with Home/Vendors/Budget/Planning, VendorMiniCard) so screens share consistent craft.

### Task 3: Build Screens S1, S2, and S3 in FigCraft (`UI Screens` Page)
**Files:**
- Modify: `design/pwa-rab.figcraft`

- [ ] **Step 1:** Create **S1 — Events Dashboard** (`375x812`, `x: 80, y: 140`): Header `"Events"` + mauve `+` circle, filter pills (`All`, `Engagement`, `Mehndi`, `Wedding`), and 3 sculpted event cards (`Engagement Ceremony` Completed, `Wedding Ceremony` Upcoming, `Mehndi Night` Planning).
- [ ] **Step 2:** Create **S2 — Wedding Overview & Countdown** (`375x812`, `x: 515, y: 140`): Couple avatar + bell, wedding photo/banner (`Saturday, Oct 18, 2026`), charcoal countdown bar (`30 WEEKS · 5 DAYS · 5 HOURS`), 2×2 metric cards (`Task Done 45%`, `Guests RSVP 62%`, `Spent Rp 186jt`, `Upcoming 4 Days`), `"Continue Planning"` 2×2 grid (`Budget`, `To-do Lists`, `Vendor Shortlist`, `Inspirations`), and bottom nav.
- [ ] **Step 3:** Create **S3 — To-Do List** (`375x812`, `x: 950, y: 140`): Back arrow + `"To-do list"` + `+`, tabs (`All` charcoal active, `Completed`, `Ongoing`), checklist items including expanded `"Groom Wear"` with nested `"Outfit tryout"` & `"Find matching neck tie"`, plus `"Book photographer"` & `"Food tasting with mom"`.

### Task 4: Build Screens S4, S5, and Floating Vendor Cards in FigCraft
**Files:**
- Modify: `design/pwa-rab.figcraft`

- [ ] **Step 1:** Create **S4 — Budget Tracker** (`375x812`, `x: 1385, y: 140`): Back + `"Budget"`, Total Budget card (`Rp 450.000.000`, Spent `Rp 186.000.000`, progress bar), 2-up cards (`Guest Attending 150/300`, `Budget per Guest Rp 1.500.000`), Budget Breakdown card with multi-arc donut chart (`Venue`, `Decor`, `Food`, `Bridal Wear`), and `History` ledger rows (`Venue Rp 105.000.000 (35%)`, `Food Rp 75.000.000 (25%)`).
- [ ] **Step 2:** Create **S5 — Vendor Shortlist & Floating Vendor Cards** (`x: 1820, y: 140`): Mobile Vendor Shortlist screen (`Shortlists` / `Finalized` tabs, vendor rows with `Finalize →` CTA) plus two elevated floating vendor preview cards (`Venue · JYP Nation Hall · Bandar Baru Bangi` and `Photographer · Keas Studio · Cyberjaya`) matching reference #2's dimensional card feel.

### Task 5: Assemble 3D Diorama Showcase Page, Audit & Save
**Files:**
- Modify: `design/pwa-rab.figcraft`

- [ ] **Step 1:** On `3D Diorama Showcase` page, create a `1440x1024` presentation frame with title, color/typography swatches, and place `design/pwa-rab-diorama.png` via `image.place`.
- [ ] **Step 2:** Run `screenshot` on both pages and `design.audit` to verify visual fidelity, alignment, shadows, and zero unintended clipping or overlapping text.
- [ ] **Step 3:** Call `save_file` on `design/pwa-rab.figcraft` and verify clean save status.
