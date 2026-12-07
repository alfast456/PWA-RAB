"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { fetcher } from "@/lib/utils";
import { formatRupiah, formatCompactRupiah, toSafeNumber } from "@/lib/format";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { SectionHeading } from "@/components/wedding/section-heading";
import { LedgerRow } from "@/components/wedding/ledger-row";
import { StatusBadge } from "@/components/wedding/status-badge";
import { StickyActionBar } from "@/components/wedding/sticky-action-bar";
import { BudgetDonut } from "@/components/wedding/budget-donut";
import { PageSkeleton } from "@/components/wedding/page-skeleton";
import { BottomFormSheet } from "@/components/wedding/bottom-form-sheet";
import { EmptyStateCard } from "@/components/wedding/empty-state-card";
import { buildRabCsv, triggerCsvDownload } from "@/lib/rab-export";
import {
  Plus,
  Pencil,
  Trash,
  Download,
  Printer,
  Search,
  Sparkles,
  MoreHorizontal,
  Wallet,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface BudgetItem {
  id: string;
  categoryId: string;
  name: string;
  budgetAmount: number;
  actualAmount: number;
  notes?: string | null;
}

const STARTER_CATEGORIES = [
  "Venue & Gedung",
  "Katering",
  "Dekorasi & Florist",
  "Dokumentasi",
  "Busana & MUA",
];

export default function RabPage() {
  const params = useParams();
  const weddingId = params.weddingId as string;

  const { data: cData, error: catError, isLoading: loadingC, mutate: mutateCat } = useSWR(
    `/api/wedding/${weddingId}/categories`,
    fetcher
  );
  const { data: iData, error: itemError, isLoading: loadingI, mutate: mutateItem } = useSWR(
    `/api/wedding/${weddingId}/budget-items`,
    fetcher
  );
  const { data: sData, isLoading: loadingS, mutate: mutateSummary } = useSWR(
    `/api/wedding/${weddingId}/summary`,
    fetcher
  );

  const categories: Category[] = Array.isArray(cData) ? cData : [];
  const items: BudgetItem[] = Array.isArray(iData) ? iData : [];
  const summary = sData || null;
  const loading = loadingC || loadingI || loadingS;
  const loadError = catError || itemError;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "AMAN" | "OVER">("ALL");
  const [seedingTemplates, setSeedingTemplates] = useState(false);
  const [creatingSingleCat, setCreatingSingleCat] = useState<string | null>(null);
  const [isSavingCat, setIsSavingCat] = useState(false);
  const [isSavingItem, setIsSavingItem] = useState(false);

  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");

  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BudgetItem | null>(null);
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemBudget, setItemBudget] = useState("");
  const [itemActual, setItemActual] = useState("");
  const [itemNotes, setItemNotes] = useState("");

  const getCategoryItems = (catId: string) =>
    items.filter((i) => i.categoryId === catId);

  const getCategoryTotal = (catId: string) => {
    const catItems = getCategoryItems(catId);
    return {
      budget: catItems.reduce((s, i) => s + toSafeNumber(i.budgetAmount), 0),
      actual: catItems.reduce((s, i) => s + toSafeNumber(i.actualAmount), 0),
    };
  };

  const totalBudget =
    summary?.totalBudget !== undefined
      ? toSafeNumber(summary.totalBudget)
      : items.reduce((s, i) => s + toSafeNumber(i.budgetAmount), 0);
  const totalActual =
    summary?.totalActual !== undefined
      ? toSafeNumber(summary.totalActual)
      : items.reduce((s, i) => s + toSafeNumber(i.actualAmount), 0);
  const remaining =
    summary?.remaining !== undefined
      ? toSafeNumber(summary.remaining)
      : totalBudget - totalActual;
  const isOver = remaining < 0;
  const usedPct =
    totalBudget > 0 ? Math.min(100, Math.round((totalActual / totalBudget) * 100)) : 0;
  const avgPerItem =
    items.length > 0 ? Math.round(totalBudget / items.length) : 0;

  const donutSegments = categories.map((cat) => {
    const totals = getCategoryTotal(cat.id);
    return {
      label: cat.name,
      value: totals.actual > 0 ? totals.actual : totals.budget,
    };
  });
  const hasActualItemSpend = items.some((i) => toSafeNumber(i.actualAmount) > 0);

  const overCount = categories.filter((cat) => {
    const t = getCategoryTotal(cat.id);
    return t.actual > t.budget && t.budget > 0;
  }).length;

  const normalizedQuery = search.trim().toLowerCase();
  const visibleCategories = categories.filter((cat) => {
    const t = getCategoryTotal(cat.id);
    const catIsOver = t.actual > t.budget && t.budget > 0;
    if (statusFilter === "OVER" && !catIsOver) return false;
    if (statusFilter === "AMAN" && catIsOver) return false;

    if (!normalizedQuery) return true;
    if (cat.name.toLowerCase().includes(normalizedQuery)) return true;
    return getCategoryItems(cat.id).some(
      (i) =>
        i.name.toLowerCase().includes(normalizedQuery) ||
        (i.notes ?? "").toLowerCase().includes(normalizedQuery)
    );
  });

  const createSingleStarterCategory = async (name: string) => {
    setCreatingSingleCat(name);
    try {
      const res = await fetch(`/api/wedding/${weddingId}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        const created = await res.json();
        mutateCat([...categories, created], false);
        void mutateSummary();
        toast.success(`Kategori "${name}" ditambahkan`);
      } else {
        toast.error("Gagal menambahkan kategori");
      }
    } finally {
      setCreatingSingleCat(null);
    }
  };

  const seedStarterCategories = async () => {
    setSeedingTemplates(true);
    try {
      const created: Category[] = [];
      for (const name of STARTER_CATEGORIES) {
        const res = await fetch(`/api/wedding/${weddingId}/categories`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        });
        if (res.ok) created.push(await res.json());
      }
      if (created.length > 0) {
        mutateCat([...categories, ...created], false);
        void mutateSummary();
        toast.success(`${created.length} kategori awal berhasil ditambahkan`);
      } else {
        toast.error("Gagal membuat template kategori");
      }
    } finally {
      setSeedingTemplates(false);
    }
  };

  const openAddCategory = () => {
    setEditingCat(null);
    setCatName("");
    setCatDialogOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatDialogOpen(true);
  };

  const saveCategory = async () => {
    setIsSavingCat(true);
    try {
      if (editingCat) {
        const res = await fetch(
          `/api/wedding/${weddingId}/categories/${editingCat.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: catName }),
          }
        );
        if (res.ok) {
          const updated = await res.json();
          mutateCat(categories.map((c) => (c.id === updated.id ? updated : c)), false);
          void mutateSummary();
          toast.success("Kategori diperbarui");
          setCatDialogOpen(false);
        } else {
          toast.error("Gagal memperbarui kategori");
        }
      } else {
        const res = await fetch(`/api/wedding/${weddingId}/categories`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: catName }),
        });
        if (res.ok) {
          const created = await res.json();
          mutateCat([...categories, created], false);
          void mutateSummary();
          toast.success("Kategori ditambahkan");
          setCatDialogOpen(false);
        } else {
          toast.error("Gagal menambah kategori");
        }
      }
    } finally {
      setIsSavingCat(false);
    }
  };

  const deleteCategory = async (catId: string) => {
    const res = await fetch(`/api/wedding/${weddingId}/categories/${catId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      mutateCat(categories.filter((c) => c.id !== catId), false);
      mutateItem(items.filter((i) => i.categoryId !== catId), false);
      void mutateSummary();
      toast.success("Kategori dihapus");
    } else {
      toast.error("Gagal menghapus kategori");
    }
  };

  const openAddItem = (categoryId: string) => {
    setEditingItem(null);
    setItemCategoryId(categoryId);
    setItemName("");
    setItemBudget("");
    setItemActual("");
    setItemNotes("");
    setItemDialogOpen(true);
  };

  const openEditItem = (item: BudgetItem) => {
    setEditingItem(item);
    setItemCategoryId(item.categoryId);
    setItemName(item.name);
    setItemBudget(String(item.budgetAmount));
    setItemActual(String(item.actualAmount));
    setItemNotes(item.notes || "");
    setItemDialogOpen(true);
  };

  const saveItem = async () => {
    setIsSavingItem(true);
    try {
      const payload = {
        categoryId: itemCategoryId,
        name: itemName,
        budgetAmount: Math.max(0, parseFloat(itemBudget) || 0),
        actualAmount: Math.max(0, parseFloat(itemActual) || 0),
        notes: itemNotes || undefined,
      };
      if (editingItem) {
        const res = await fetch(
          `/api/wedding/${weddingId}/budget-items/${editingItem.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
        if (res.ok) {
          const updated = await res.json();
          mutateItem(items.map((i) => (i.id === updated.id ? updated : i)), false);
          void mutateSummary();
          toast.success("Item RAB diperbarui");
          setItemDialogOpen(false);
        } else {
          toast.error("Gagal memperbarui item RAB");
        }
      } else {
        const res = await fetch(`/api/wedding/${weddingId}/budget-items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = await res.json();
          mutateItem([...items, created], false);
          void mutateSummary();
          toast.success("Item RAB ditambahkan");
          setItemDialogOpen(false);
        } else {
          toast.error("Gagal menambah item RAB");
        }
      }
    } finally {
      setIsSavingItem(false);
    }
  };

  const deleteItem = async (itemId: string) => {
    const res = await fetch(
      `/api/wedding/${weddingId}/budget-items/${itemId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      mutateItem(items.filter((i) => i.id !== itemId), false);
      void mutateSummary();
      toast.success("Item RAB dihapus");
    } else {
      toast.error("Gagal menghapus item RAB");
    }
  };

  const handleExportCsv = () => {
    const csv = buildRabCsv(categories, items);
    triggerCsvDownload(`rab-pernikahan-${weddingId}.csv`, csv);
    toast.success("File CSV RAB berhasil diunduh");
  };

  if (loading) {
    return <PageSkeleton variant="cards" />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-6 space-y-5">
      {/* Desktop Header Row (mobile title already rendered by WeddingMobileHeader) */}
      <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display font-semibold text-2xl text-foreground">
          Anggaran RAB
        </h1>

        <div className="flex items-center gap-2 print:hidden ml-auto">
          <Button
            variant="outline"
            onClick={handleExportCsv}
            disabled={categories.length === 0 && items.length === 0}
            className="h-11 rounded-xl bg-card"
          >
            <Download className="w-4 h-4 mr-2" aria-hidden="true" /> Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="h-11 rounded-xl bg-card"
          >
            <Printer className="w-4 h-4 mr-2" aria-hidden="true" /> PDF
          </Button>
          <Button onClick={openAddCategory} className="h-11 rounded-xl">
            <Plus className="w-4 h-4 mr-2" aria-hidden="true" /> Tambah Kategori
          </Button>
        </div>
      </div>

      {/* Explicit Error State (R-27) */}
      {loadError && (
        <Card className="rounded-2xl tactile-card border-destructive/40">
          <CardContent className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 text-sm text-destructive">
            <span>
              Gagal memuat data RAB:{" "}
              {loadError instanceof Error ? loadError.message : "Terjadi kesalahan server."}
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                mutateCat();
                mutateItem();
                mutateSummary();
              }}
              className="h-11 rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              Muat Ulang
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Search & Export Toolbar + Filter Strip (FigCraft S4) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 print:hidden">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="relative flex-1 min-w-0">
            <label htmlFor="rabSearch" className="sr-only">
              Cari kategori atau item RAB
            </label>
            <Search
              className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              id="rabSearch"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kategori atau item"
              className="pl-9 h-11 rounded-xl bg-card"
              aria-label="Cari kategori atau item RAB"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden h-11 w-11 rounded-xl bg-card shrink-0"
                aria-label="Menu export RAB"
              >
                <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleExportCsv}
                disabled={categories.length === 0 && items.length === 0}
              >
                <Download className="w-4 h-4 mr-2" aria-hidden="true" /> Export CSV (Excel)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-2" aria-hidden="true" /> Cetak / PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div
          className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-0"
          role="group"
          aria-label="Filter status anggaran kategori"
        >
          {[
            { id: "ALL" as const, label: `Semua (${categories.length})` },
            { id: "AMAN" as const, label: `Aman (${categories.length - overCount})` },
            { id: "OVER" as const, label: `Over (${overCount})` },
          ].map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-11 px-4 rounded-full text-xs font-medium shrink-0 motion-safe:transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-[#F7EFF1] text-foreground border border-input hover:bg-card"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tactile Hero Ledger Summary & Donut Breakdown Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card className="rounded-2xl tactile-card min-w-0">
          <CardContent className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Total Anggaran
                </p>
                <p className="font-display text-2xl sm:text-3xl font-semibold tabular-nums mt-1 break-words">
                  {formatRupiah(totalBudget)}
                </p>
              </div>
              <StatusBadge variant={isOver ? "over" : "aman"} />
            </div>

            <div className="space-y-1.5">
              <Progress value={usedPct} className="h-2.5 bg-[#F7EFF1]" />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="text-muted-foreground">
                  Terpakai {formatCompactRupiah(totalActual)} ({usedPct}%)
                </span>
                <span className="font-semibold text-primary">
                  Sisa {formatCompactRupiah(remaining)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              <div className="rounded-xl bg-[#F7EFF1]/80 p-3 border border-border">
                <span className="block text-[11px] text-muted-foreground">
                  Kategori
                </span>
                <span className="font-display text-sm sm:text-base font-semibold tabular-nums">
                  {categories.length} Aktif
                </span>
              </div>
              <div className="rounded-xl bg-[#F7EFF1]/80 p-3 border border-border">
                <span className="block text-[11px] text-muted-foreground">
                  Item RAB
                </span>
                <span className="font-display text-sm sm:text-base font-semibold tabular-nums">
                  {items.length} Item
                </span>
              </div>
              <div className="rounded-xl bg-[#F7EFF1]/80 p-3 border border-border col-span-2 sm:col-span-1">
                <span className="block text-[11px] text-muted-foreground">
                  Rata/Item
                </span>
                <span className="font-display text-sm sm:text-base font-semibold tabular-nums">
                  {formatCompactRupiah(avgPerItem)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl tactile-card min-w-0">
          <CardHeader className="pb-2 flex-row items-baseline justify-between space-y-0">
            <CardTitle className="font-display text-lg">Alokasi Kategori</CardTitle>
            <span className="text-[11px] text-muted-foreground">
              {donutSegments.length > 0
                ? hasActualItemSpend
                  ? `Top ${Math.min(6, donutSegments.length)} (realisasi)`
                  : `Top ${Math.min(6, donutSegments.length)} (rencana)`
                : "Ringkasan"}
            </span>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-2">
            <BudgetDonut
              segments={donutSegments}
              centerTitle={totalActual > 0 ? "Terpakai" : "Rencana RAB"}
              centerValue={
                totalActual > 0
                  ? formatCompactRupiah(totalActual)
                  : formatCompactRupiah(totalBudget)
              }
            />
          </CardContent>
        </Card>
      </div>

      {/* Category Ledger Cards (FigCraft S4 & S13) */}
      <div className="space-y-5">
        {categories.length === 0 ? (
          <>
            <EmptyStateCard
              icon={<Wallet className="w-6 h-6" />}
              title="Belum ada kategori anggaran"
              description="Mulai cepat dengan template kategori pernikahan standar atau buat kategori manual."
              action={
                <>
                  <Button
                    onClick={seedStarterCategories}
                    disabled={seedingTemplates}
                    className="h-11 rounded-xl"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {seedingTemplates ? "Menyiapkan Template..." : "Gunakan Template Kategori"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={openAddCategory}
                    className="h-11 rounded-xl bg-card"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Buat Manual
                  </Button>
                </>
              }
            />

            <Card className="rounded-2xl tactile-card">
              <CardHeader className="pb-2">
                <CardTitle className="font-display text-base">
                  5 Template Kategori Pemula
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Pilih satu kategori di bawah untuk langsung menambahkannya ke RAB
                </p>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {STARTER_CATEGORIES.map((tpl) => (
                  <button
                    key={tpl}
                    type="button"
                    disabled={seedingTemplates || creatingSingleCat === tpl}
                    onClick={() => createSingleStarterCategory(tpl)}
                    className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7EFF1] hover:bg-primary/10 border border-input text-xs font-semibold text-foreground motion-safe:transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    {creatingSingleCat === tpl ? `Menambah ${tpl}...` : tpl}
                  </button>
                ))}
              </CardContent>
            </Card>
          </>
        ) : visibleCategories.length === 0 ? (
          <EmptyStateCard
            description={
              normalizedQuery
                ? `Tidak ada kategori atau item yang cocok dengan "${search}".`
                : "Tidak ada kategori pada filter status yang dipilih."
            }
          />
        ) : (
          visibleCategories.map((cat) => {
            const totals = getCategoryTotal(cat.id);
            const allCatItems = getCategoryItems(cat.id);
            const catItems =
              normalizedQuery && !cat.name.toLowerCase().includes(normalizedQuery)
                ? allCatItems.filter(
                    (i) =>
                      i.name.toLowerCase().includes(normalizedQuery) ||
                      (i.notes ?? "").toLowerCase().includes(normalizedQuery)
                  )
                : allCatItems;
            const catOver = totals.actual > totals.budget && totals.budget > 0;
            const catDelta = totals.budget - totals.actual;
            const catPct =
              totals.budget > 0
                ? Math.min(100, Math.round((totals.actual / totals.budget) * 100))
                : 0;

            return (
              <div key={cat.id} className="space-y-2.5">
                <div className="space-y-1.5 px-0.5">
                  <SectionHeading
                    title={cat.name}
                    value={formatRupiah(totals.budget)}
                    className="mb-0"
                  />
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 flex-1 max-w-xs">
                      <Progress value={catPct} className="h-1.5 bg-border flex-1" />
                      <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                        {catPct}%
                      </span>
                    </div>
                    <StatusBadge
                      variant={catOver ? "over" : "aman"}
                      label={
                        catOver
                          ? `Over ${formatCompactRupiah(Math.abs(catDelta))}`
                          : `Hemat ${formatCompactRupiah(catDelta)}`
                      }
                    />
                  </div>
                </div>

                <Card className="rounded-2xl tactile-card overflow-hidden">
                  <CardContent className="p-0">
                    {catItems.length === 0 ? (
                      <p className="text-sm text-muted-foreground px-5 py-4">
                        Belum ada item pada kategori ini.
                      </p>
                    ) : (
                      <div className="divide-y divide-border/70 px-4 sm:px-5">
                        {catItems.map((item) => (
                          <LedgerRow
                            key={item.id}
                            label={item.name}
                            value={`${formatCompactRupiah(item.actualAmount)} / ${formatCompactRupiah(item.budgetAmount)}`}
                            sublabel={item.notes || undefined}
                            className="border-b-0"
                          >
                            <div className="flex items-center gap-1 print:hidden">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-11 w-11"
                                onClick={() => openEditItem(item)}
                                aria-label={`Edit ${item.name}`}
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-11 w-11 text-muted-foreground hover:text-destructive"
                                    aria-label={`Hapus ${item.name}`}
                                  >
                                    <Trash className="w-3.5 h-3.5" aria-hidden="true" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Hapus Item</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Item &quot;{item.name}&quot; akan dihapus.
                                      Lanjutkan?
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Batal</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteItem(item.id)}>
                                      Hapus
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </LedgerRow>
                        ))}
                      </div>
                    )}

                    <div className="bg-[#F7EFF1]/85 border-t border-border/80 px-4 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 print:hidden">
                      <button
                        type="button"
                        onClick={() => openAddItem(cat.id)}
                        className="min-h-11 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline min-w-0"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate max-w-[180px] sm:max-w-none">
                          Tambah Item ke {cat.name}
                        </span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="min-h-11 px-3 text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => openEditCategory(cat)}
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" aria-hidden="true" /> Edit
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="min-h-11 px-3 text-xs text-muted-foreground hover:text-destructive"
                            >
                              <Trash className="w-3.5 h-3.5 mr-1" aria-hidden="true" /> Hapus
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Hapus Kategori</AlertDialogTitle>
                              <AlertDialogDescription>
                                Kategori &quot;{cat.name}&quot; dan semua item di
                                dalamnya akan dihapus. Lanjutkan?
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteCategory(cat.id)}>
                                Hapus
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })
        )}
      </div>

      <div className="md:hidden print:hidden">
        <StickyActionBar>
          {categories.length === 0 ? (
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <Button
                variant="outline"
                onClick={openAddCategory}
                className="h-11 rounded-xl bg-card"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Buat Manual
              </Button>
              <Button
                onClick={seedStarterCategories}
                disabled={seedingTemplates}
                className="h-11 rounded-xl"
              >
                <Sparkles className="w-4 h-4 mr-1.5" /> Pakai Template
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 w-full">
              <Button
                variant="outline"
                onClick={openAddCategory}
                className="h-11 rounded-xl bg-card"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Kategori
              </Button>
              <Button
                onClick={() => openAddItem(categories[0].id)}
                className="h-11 rounded-xl"
              >
                <Plus className="w-4 h-4 mr-1.5" /> Item RAB
              </Button>
            </div>
          )}
        </StickyActionBar>
      </div>

      <BottomFormSheet
        open={catDialogOpen}
        onOpenChange={setCatDialogOpen}
        title={editingCat ? "Edit Kategori" : "Tambah Kategori"}
        description={editingCat ? "Ubah nama kategori." : "Masukkan nama kategori baru."}
        submitLabel="Simpan Kategori"
        submitDisabled={!catName.trim()}
        isSubmitting={isSavingCat}
        onSubmit={saveCategory}
      >
        <div className="space-y-2">
          <Label htmlFor="catName">Nama Kategori</Label>
          <Input
            id="catName"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Nama kategori"
            required
          />
        </div>
      </BottomFormSheet>

      <BottomFormSheet
        open={itemDialogOpen}
        onOpenChange={setItemDialogOpen}
        title={editingItem ? "Edit Item" : "Tambah Item"}
        description={
          editingItem ? "Ubah detail budget item." : "Masukkan detail budget item baru."
        }
        submitLabel="Simpan Item"
        submitDisabled={!itemName.trim() || !itemCategoryId}
        isSubmitting={isSavingItem}
        onSubmit={saveItem}
      >
        <div className="space-y-4">
          {categories.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="itemCategory">Kategori</Label>
              <Select value={itemCategoryId} onValueChange={setItemCategoryId}>
                <SelectTrigger id="itemCategory" className="h-11 rounded-xl bg-background">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="itemName">Nama Item</Label>
            <Input
              id="itemName"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Nama item"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="itemBudget">Budget (Rp)</Label>
              <Input
                id="itemBudget"
                type="number"
                min={0}
                value={itemBudget}
                onChange={(e) => setItemBudget(e.target.value)}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="itemActual">Aktual (Rp)</Label>
              <Input
                id="itemActual"
                type="number"
                min={0}
                value={itemActual}
                onChange={(e) => setItemActual(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="itemNotes">Catatan</Label>
            <Input
              id="itemNotes"
              value={itemNotes}
              onChange={(e) => setItemNotes(e.target.value)}
              placeholder="Catatan (opsional)"
            />
          </div>
        </div>
      </BottomFormSheet>
    </div>
  );
}
