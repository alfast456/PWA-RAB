# Workflow Pengembangan & Rilis — PWA-RAB

Dokumen ini merangkum alur kerja harian dari desain di FigCraft, pengembangan aplikasi Next.js PWA, hingga CI/CD di GitHub Actions dan Vercel.

## 1. Alur Desain ↔ Kode (FigCraft)
1. Jalankan FigCraft dengan control port agar MCP terhubung:
   ```powershell
   & "C:\Program Files\ArtCraft\FigCraft\figcraft.exe" --control 7979 "C:\laragon\www\PWA-RAB\design\pwa-rab.figcraft"
   ```
2. Update layar/komponen di [design/pwa-rab.figcraft](../design/pwa-rab.figcraft) (`UI Screens`, token `WeddingCraftTokens`, dan prototype flow).
3. Pastikan pemetaan komponen di [figcraft.connect.json](../figcraft.connect.json) tetap sinkron dengan komponen React di `src/components/wedding/`.

## 2. Alur Pengembangan Lokal
1. Salin `.env.example` menjadi `.env.local` dan isi `DATABASE_URL`, `NEXTAUTH_SECRET`, serta `NEXTAUTH_URL`.
2. Sinkronkan skema Prisma saat ada perubahan di [prisma/schema.prisma](../prisma/schema.prisma):
   ```bash
   npx prisma db push
   ```
3. Jalankan dev server:
   ```bash
   npm run dev
   ```
4. Sebelum commit/push, jalankan verifikasi wajib:
   ```bash
   npm test
   npm run lint
   npm run build
   npm run test:e2e
   ```

## 3. GitHub Actions CI & Deploy
- **CI Otomatis ([.github/workflows/ci.yml](../.github/workflows/ci.yml)):**
  Berjalan otomatis pada setiap `push` dan `pull_request` ke branch `main`:
  1. Validasi [figcraft.connect.json](../figcraft.connect.json)
  2. `npx prisma generate`
  3. `npm test` (unit test, isolasi multi-tenant, & contract assets)
  4. `npm run lint`
  5. `npm run build`
  6. `npm run test:e2e` (Playwright smoke & responsive desktop/mobile)
- **Health Endpoint:** `GET /api/health` (tambahkan `?checkDb=1` untuk verifikasi koneksi PostgreSQL langsung).
- **Deploy Production ([.github/workflows/deploy.yml](../.github/workflows/deploy.yml)):**
  Dapat dijalankan manual dari tab **Actions → Deploy Production → Run workflow**, atau otomatis setelah `CI` sukses bila repository variable `ENABLE_AUTO_DEPLOY` bernilai `true`.
  Secrets yang dibutuhkan di **GitHub → Settings → Secrets and variables → Actions**:
  - `VERCEL_TOKEN` (wajib untuk deploy via workflow)
  - `DATABASE_URL` (opsional, untuk menjalankan `npx prisma db push` otomatis sebelum deploy)
  - `VERCEL_ORG_ID` & `VERCEL_PROJECT_ID` (opsional; fallback sudah terisi dari `.vercel/repo.json`)
