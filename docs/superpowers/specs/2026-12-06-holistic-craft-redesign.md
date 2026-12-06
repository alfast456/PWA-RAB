# Holistic Craft Redesign Spec — FigCraft & PWA-RAB

## Goal
Unify and elevate both `design/pwa-rab.figcraft` and the Next.js PWA (`src/`) so they share one cohesive, tactile, mobile-first **"Invitation Ledger + Handcrafted Diorama"** experience with zero copy mismatches, clean 4/8px rhythm, fast one-handed workflows, and rich interactive feedback.

## Approaches Considered
- **Visual-Only Polish:** Tweak shadows/colors only, leaving double headers, plain loading states, missing vendor category picker, and English dummy copy in FigCraft.
- **UX-Only Rework:** Refactor PWA forms/headers without upgrading FigCraft tokens, prototype links, or audit cleanliness.
- **Holistic Craft Redesign (Selected):** Align FigCraft tokens, 5-tab navigation, Indonesian copy, and clickable prototype flows alongside PWA mobile header consolidation, skeleton loading, `sonner` toast feedback, quick-start RAB templates, vendor payment progress, and inline checklist quick-add.

## 1. FigCraft (`design/pwa-rab.figcraft`) Upgrades
- **Design Variable Tokens:** Create a `WeddingCraftTokens` variable collection (colors, radii `12/16/20/36`, spacing `4/8/12/16/24`).
- **4/8px Grid & Audit Excellence:** Replace `10px` body text with `>= 11px`, snap off-grid padding/gaps to `4/8px` increments, snap radii to `12/16/20/36`, and clean heading weights (`600`). Target `design.audit` `high: 0` and score `>= 85`.
- **100% Indonesian Wedding Content & 5-Tab `BottomNav`:**
  - Update `BottomNav` component in FigCraft to match the 5 PWA tabs (`Ringkasan`, `RAB`, `Vendor`, `Checklist`, `Member`).
  - Replace leftover reference dummy copy (*JYP Nation Hall*, *Groom Wear*, *Guests RSVP*, *Inspirations*) across `S1–S8` with Indonesian Wedding RAB content (*Gedung Balai Kartini*, *Lensa Senja Studio*, *Fitting Busana Akad*, *Acara*, *Ringkasan*, *Checklist*).
  - Upgrade event/vendor card thumbnails with layered vector craft vignettes (arch, botanicals, camera, banquet table).
- **Clickable Prototype Flows:** Wire FigCraft `interactions` between `S1–S8` via `BottomNav` tabs, `Lanjut Merencanakan` cards, and `Tambah Item` sheet trigger.

## 2. PWA (`src/`) UI/UX Upgrades
- **Unified Mobile Header (`layout.tsx` & pages):** Remove redundant mobile page `<h2>` duplication; show clean sticky wedding header with context badge and keep per-page action buttons uncluttered (mobile RAB Export CSV/PDF grouped into a tidy `DropdownMenu` action button).
- **Tactile Feedback & Loading States:**
  - Add `<Toaster />` (`sonner`) in `providers.tsx` with soft pastel styling, firing confirmation/error toasts on CRUD actions (`Kategori`, `Item RAB`, `Vendor`, `Pembayaran`, `Checklist`, `Acara`, `Info Wedding`).
  - Replace plain `"Memuat..."` text with `<PageSkeleton />` (`src/components/wedding/page-skeleton.tsx`) matching card layouts.
- **RAB UX (`rab/page.tsx`):**
  - Search/filter input for categories & items.
  - Per-category mini progress bar (`actual / budget`) and clear `Hemat` / `Over` Rupiah delta badge.
  - Empty-state **"Gunakan Template Kategori Pernikahan"** 1-tap starter (creates Venue, Katering, Dekorasi, Dokumentasi, Busana & MUA).
- **Vendor UX (`vendors/page.tsx` + `/api/wedding/[id]/vendors`):**
  - Include `category: { id, name }` in `GET/POST/PATCH` vendor API responses.
  - Add category selector (`Select`) in the Vendor bottom sheet form.
  - Display paid vs contract progress (`Terbayar Rp X / Kontrak Rp Y`, `Sisa Rp Z`) inside `VendorCard`.
- **Checklist UX (`checklist/page.tsx`):**
  - Inline quick-add task input bar (`Tambah cepat tugas...` + `Enter`/button) for instant one-handed entry without opening a drawer every time.
- **Code Hygiene:** Remove unused `NextAuth` import warning in `src/lib/auth.ts`.

## Verification Criteria
- `design.audit` on `UI Screens` passes with `0` high findings and clean spacing/radii/type scale.
- `npm test`, `npm run lint` (`0` errors, `0` warnings), and `npm run build` all pass cleanly.
