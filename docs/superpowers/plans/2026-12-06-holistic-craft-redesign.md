# Holistic Craft Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elevate `design/pwa-rab.figcraft` and the Next.js PWA (`src/`) with unified Design Tokens, 100% Indonesian wedding content, 5-tab navigation, clickable FigCraft prototype links, mobile header consolidation, skeleton loading, `sonner` toast feedback, RAB search/progress/template starter, Vendor category picker & payment progress, and Checklist quick-add.

**Architecture:** First upgrade FigCraft (`WeddingCraftTokens` variables, 5-tab `BottomNav`, Indonesian copy across `S1–S8`, prototype interactions, `design.fix` + `design.audit` verification). Then upgrade PWA shared UI primitives (`PageSkeleton`, `Toaster`, `VendorCard` payment progress, unified mobile header in `WeddingLayout`) and the feature pages + `/api/wedding/[id]/vendors` category inclusion.

**Tech Stack:** FigCraft MCP (`127.0.0.1:7979`), Next.js 16.2.11 App Router, React 19, Tailwind CSS v4, `sonner`, `lucide-react`, Prisma 7, Node `--test`.

**Spec:** `docs/superpowers/specs/2026-12-06-holistic-craft-redesign.md`

---

### Task 1: FigCraft Variables, 5-Tab BottomNav, Indonesian Copy & Prototype Flows
**Files:**
- Modify: `design/pwa-rab.figcraft`

- [ ] **Step 1:** Create `WeddingCraftTokens` variable collection (`Blush`, `OffWhite`, `DustyRose`, `Mauve`, `Charcoal`, `Gold`, `Sage`, `MutedLine`, `RadiusCard`, `RadiusPhone`).
- [ ] **Step 2:** Upgrade `BottomNav` (`id: 13`) to 5 tabs (`Ringkasan`, `RAB`, `Vendor`, `Checklist`, `Member`) with `11px` labels and `4px`-grid padding.
- [ ] **Step 3:** Localize all leftover English/Malaysian copy on `S1–S5`, `VendorCard`, and `Floating Vendor Cards` to realistic Indonesian Wedding RAB copy (`Gedung Balai Kartini`, `Lensa Senja Studio`, `Fitting Busana Akad`, `Tamu Undangan`, `Kolaborasi Partner`) and ensure `11px+` body text.
- [ ] **Step 4:** Run `design.fix` on `UI Screens`, wire clickable `interactions` across `S1–S8` (`BottomNav`, `Lanjut Merencanakan`, `Tambah Item`), inspect screenshots, run `design.audit` (`high: 0`), and `save_file`.

### Task 2: PWA Shared Infrastructure (Toaster, Skeleton, Unified Mobile Header, Auth Lint)
**Files:**
- Create: `src/components/wedding/page-skeleton.tsx`
- Modify: `src/app/providers.tsx`, `src/app/wedding/[weddingId]/layout.tsx`, `src/components/wedding/vendor-card.tsx`, `src/lib/auth.ts`

- [ ] **Step 1:** Remove unused `NextAuth` import in `src/lib/auth.ts` so `npm run lint` reaches 0 warnings.
- [ ] **Step 2:** Add `<Toaster />` from `sonner` in `src/app/providers.tsx` styled with blush/off-white card tokens.
- [ ] **Step 3:** Create `PageSkeleton` (`src/components/wedding/page-skeleton.tsx`) with `overview`, `cards`, and `list` variants.
- [ ] **Step 4:** Refine `src/app/wedding/[weddingId]/layout.tsx` mobile top header to show active section name + wedding name cleanly without redundant double headings.
- [ ] **Step 5:** Add optional `paymentProgress?: { paid: number; total: number }` bar to `src/components/wedding/vendor-card.tsx`.

### Task 3: Upgrade RAB, Vendors (+ API), Checklist, Overview & Events UX
**Files:**
- Modify: `src/app/api/wedding/[id]/vendors/route.ts`, `src/app/api/wedding/[id]/vendors/[vendorId]/route.ts`
- Modify: `src/app/wedding/[weddingId]/page.tsx`, `rab/page.tsx`, `vendors/page.tsx`, `checklist/page.tsx`, `events/page.tsx`, `members/page.tsx`

- [ ] **Step 1:** Include `category: { select: { id: true, name: true } }` in `/api/wedding/[id]/vendors` `GET`/`POST`/`PATCH`.
- [ ] **Step 2:** Upgrade `rab/page.tsx` with `PageSkeleton`, `toast` feedback, search/filter bar, per-category progress bar + `Hemat`/`Over` badge, mobile compact `DropdownMenu` for CSV/PDF export, and 1-tap **"Gunakan Template Kategori"** empty-state action.
- [ ] **Step 3:** Upgrade `vendors/page.tsx` with category `<Select>` in vendor sheet, real paid-vs-contract progress in `VendorCard`, `PageSkeleton`, and `toast` feedback.
- [ ] **Step 4:** Upgrade `checklist/page.tsx` with inline **Quick-Add** task input (`Enter` or button), `PageSkeleton`, and `toast` feedback.
- [ ] **Step 5:** Upgrade `page.tsx`, `events/page.tsx`, and `members/page.tsx` with `PageSkeleton` and `toast` feedback.

### Task 4: Verification & Final Checks
- [ ] **Step 1:** Update `figcraft.connect.json` if needed and check `component_mappings`.
- [ ] **Step 2:** Run `npm test`, `npm run lint` (0 errors, 0 warnings), and `npm run build`.
- [ ] **Step 3:** Restart local `next start` server and verify `git status`.
