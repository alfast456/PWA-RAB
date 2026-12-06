"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { fetcher } from "@/lib/utils";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import { buildRabCsv, triggerCsvDownload } from "@/lib/rab-export";
import {
  Plus,
  Pencil,
  Trash,
  Save,
  Download,
  Printer,
  Search,
  Sparkles,
  MoreHorizontal,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  totalBudget?: number;
  totalActual?: number;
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

const fmt = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

const fmtCompact = (amount: number) => {
  if (Math.abs(amount) >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(1).replace(".0", "")}M`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(".0", "")}jt`;
  }
  return fmt(amount);
};

export default function RabPage() {
  const params = useParams();
  const weddingId = params.weddingId as string;

  const { data: cData, isLoading: loadingC, mutate: mutateCat } = useSWR(
    `/api/wedding/${weddingId}/categories`,
    fetcher
  );
  const { data: iData, isLoading: loadingI, mutate: mutateItem } = useSWR(
    `/api/wedding/${weddingId}/budget-items`,
    fetcher
  );
  const { data: sData, isLoading: loadingS } = useSWR(
    `/api/wedding/${weddingId}/summary`,
    fetcher
  );

  const categories: Category[] = Array.isArray(cData) ? cData : [];
  const items: BudgetItem[] = Array.isArray(iData) ? iData : [];
  const summary = sData || null;
  const loading = loadingC || loadingI || loadingS;

  const [search, setSearch] = useState("");
  const [seedingTemplates, setSeedingTemplates] = useState(false);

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
      budget: catItems.reduce((s, i) => s + i.budgetAmount, 0),
      actual: catItems.reduce((s, i) => s + i.actualAmount, 0),
    };
  };

  const totalBudget =
    summary?.totalBudget ?? items.reduce((s, i) => s + i.budgetAmount, 0);
  const totalActual =
    summary?.totalActual ?? items.reduce((s, i) => s + i.actualAmount, 0);
  const remaining = summary?.remaining ?? totalBudget - totalActual;
  const isOver = remaining < 0;
  const usedPct =
    totalBudget > 0 ? Math.min(100, Math.round((totalActual / totalBudget) * 100)) : 0;

  const donutSegments = categories.map((cat) => {
    const totals = getCategoryTotal(cat.id);
    return {
      label: cat.name,
      value: totals.actual > 0 ? totals.actual : totals.budget,
    };
  });

  const normalizedQuery = search.trim().toLowerCase();
  const visibleCategories = categories.filter((cat) => {
    if (!normalizedQuery) return true;
    if (cat.name.toLowerCase().includes(normalizedQuery)) return true;
    return getCategoryItems(cat.id).some(
      (i) =>
        i.name.toLowerCase().includes(normalizedQuery) ||
        (i.notes ?? "").toLowerCase().includes(normalizedQuery)
    );
  });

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
        if (res.ok) {
          created.push(await res.json());
        }
      }
      if (created.length > 0) {
        mutateCat([...categories, ...created], false);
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
        mutateCat(
          categories.map((c) => (c.id === updated.id ? updated : c)),
          false
        );
        toast.success("Kategori diperbarui");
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
        toast.success("Kategori ditambahkan");
      } else {
        toast.error("Gagal menambah kategori");
      }
    }
    setCatDialogOpen(false);
  };

  const deleteCategory = async (catId: string) => {
    const res = await fetch(`/api/wedding/${weddingId}/categories/${catId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      mutateCat(
        categories.filter((c) => c.id !== catId),
        false
      );
      mutateItem(
        items.filter((i) => i.categoryId !== catId),
        false
      );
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
    const payload = {
      categoryId: itemCategoryId,
      name: itemName,
      budgetAmount: parseFloat(itemBudget) || 0,
      actualAmount: parseFloat(itemActual) || 0,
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
        mutateItem(
          items.map((i) => (i.id === updated.id ? updated : i)),
          false
        );
        toast.success("Item RAB diperbarui");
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
        toast.success("Item RAB ditambahkan");
      } else {
        toast.error("Gagal menambah item RAB");
      }
    }
    setItemDialogOpen(false);
  };

  const deleteItem = async (itemId: string) => {
    const res = await fetch(
      `/api/wedding/${weddingId}/budget-items/${itemId}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      mutateItem(
        items.filter((i) => i.id !== itemId),
        false
      );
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="hidden md:block font-display text-2xl">Anggaran RAB</h2>

        <div className="relative flex-1 md:flex-initial md:w-72 print:hidden">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kategori atau item..."
            className="pl-9 h-10 rounded-xl bg-card"
            aria-label="Cari kategori atau item RAB"
          />
        </div>

        <div className="flex items-center gap-2 print:hidden">
          <div className="hidden sm:flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleExportCsv}
              disabled={categories.length === 0 && items.length === 0}
              className="h-10 rounded-xl"
            >
              <Download className="w-4 h-4 mr-2" /> Export CSV
            </Button>
            <Button
              variant="outline"
              onClick={() => window.print()}
              className="h-10 rounded-xl"
            >
              <Printer className="w-4 h-4 mr-2" /> PDF
            </Button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="sm:hidden h-10 w-10 rounded-xl"
                aria-label="Menu export RAB"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleExportCsv}
                disabled={categories.length === 0 && items.length === 0}
              >
                <Download className="w-4 h-4 mr-2" /> Export CSV (Excel)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.print()}>
                <Printer className="w-4 h-4 mr-2" /> Cetak / PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button onClick={openAddCategory} className="hidden md:flex h-10 rounded-xl">
            <Plus className="w-4 h-4 mr-2" /> Tambah Kategori
          </Button>
        </div>
      </div>

      {/* Tactile Budget Summary & Donut Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl tactile-card">
          <CardContent className="p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Total Anggaran</p>
                <p className="font-display text-3xl font-bold tabular-nums mt-1">
                  {fmt(totalBudget)}
                </p>
              </div>
              <StatusBadge variant={isOver ? "over" : "aman"} />
            </div>

            <div className="space-y-2">
              <Progress value={usedPct} className="h-2.5 bg-muted" />
              <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                <span>
                  Terpakai {fmt(totalActual)} ({usedPct}%)
                </span>
                <span>Sisa {fmt(remaining)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-muted/60 p-3 border border-border">
                <span className="block text-[11px] text-muted-foreground">
                  Total Kategori
                </span>
                <span className="font-display text-lg font-bold tabular-nums">
                  {categories.length} Kategori
                </span>
              </div>
              <div className="rounded-xl bg-muted/60 p-3 border border-border">
                <span className="block text-[11px] text-muted-foreground">
                  Total Item RAB
                </span>
                <span className="font-display text-lg font-bold tabular-nums">
                  {items.length} Item
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl tactile-card">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-lg">Rincian Anggaran</CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-2">
            <BudgetDonut
              segments={donutSegments}
              centerTitle="Terpakai"
              centerValue={fmtCompact(totalActual)}
            />
          </CardContent>
        </Card>
      </div>

      {/* Category Ledger Cards */}
      <div className="space-y-5">
        {categories.length === 0 ? (
          <Card className="rounded-2xl tactile-card">
            <CardContent className="p-8 text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                Belum ada kategori anggaran. Mulai cepat dengan template standar atau buat manual.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  onClick={seedStarterCategories}
                  disabled={seedingTemplates}
                  className="h-11 rounded-xl"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {seedingTemplates
                    ? "Menyiapkan Template..."
                    : "Gunakan Template Kategori"}
                </Button>
                <Button
                  variant="outline"
                  onClick={openAddCategory}
                  className="h-11 rounded-xl"
                >
                  <Plus className="w-4 h-4 mr-2" /> Buat Manual
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : visibleCategories.length === 0 ? (
          <Card className="rounded-2xl tactile-card">
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Tidak ada kategori atau item yang cocok dengan &quot;{search}&quot;.
            </CardContent>
          </Card>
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
              <Card key={cat.id} className="rounded-2xl tactile-card">
                <CardContent className="p-5 sm:p-6 space-y-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex-1 min-w-[200px]">
                      <SectionHeading
                        title={cat.name}
                        value={fmt(totals.budget)}
                        className="mb-0"
                      />
                    </div>
                    <StatusBadge
                      variant={catOver ? "over" : "aman"}
                      label={
                        catOver
                          ? `Over ${fmtCompact(Math.abs(catDelta))}`
                          : `Hemat ${fmtCompact(catDelta)}`
                      }
                    />
                    <div className="flex items-center gap-1 print:hidden">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditCategory(cat)}
                      >
                        <Pencil className="w-4 h-4 mr-1.5" /> Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <Trash className="w-4 h-4 mr-1.5" /> Hapus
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

                  <div className="space-y-1">
                    <Progress value={catPct} className="h-1.5 bg-muted" />
                    <div className="flex justify-between text-[11px] text-muted-foreground tabular-nums">
                      <span>Realisasi {fmt(totals.actual)}</span>
                      <span>{catPct}%</span>
                    </div>
                  </div>

                  {catItems.length === 0 ? (
                    <p className="text-sm text-muted-foreground pl-1">
                      Belum ada item.
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70">
                      {catItems.map((item) => (
                        <LedgerRow
                          key={item.id}
                          label={item.name}
                          value={`${fmt(item.actualAmount)} / ${fmt(item.budgetAmount)}`}
                          sublabel={item.notes || undefined}
                          className="border-b-0"
                        >
                          <div className="flex items-center gap-1 print:hidden">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openEditItem(item)}
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  aria-label={`Hapus ${item.name}`}
                                >
                                  <Trash className="w-3.5 h-3.5" />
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

                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-xl h-10 print:hidden"
                    onClick={() => openAddItem(cat.id)}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Tambah Item
                  </Button>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <div className="md:hidden print:hidden">
        <StickyActionBar>
          <Button onClick={openAddCategory} size="lg" className="w-full h-11 rounded-xl">
            <Plus className="w-4 h-4 mr-2" /> Tambah Kategori
          </Button>
        </StickyActionBar>
      </div>

      <Sheet open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl flex flex-col p-0">
          <SheetHeader className="p-6 pb-0">
            <SheetTitle>
              {editingCat ? "Edit Kategori" : "Tambah Kategori"}
            </SheetTitle>
            <SheetDescription>
              {editingCat
                ? "Ubah nama kategori."
                : "Masukkan nama kategori baru."}
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto flex-1 p-6">
            <div className="space-y-4">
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
            </div>
          </div>
          <div className="sticky bottom-0 bg-card border-t border-border p-4 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
            <Button size="lg" className="w-full h-11 rounded-xl" onClick={saveCategory} disabled={!catName.trim()}>
              <Save className="mr-2 h-4 w-4" /> Simpan
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl flex flex-col p-0">
          <SheetHeader className="p-6 pb-0">
            <SheetTitle>
              {editingItem ? "Edit Item" : "Tambah Item"}
            </SheetTitle>
            <SheetDescription>
              {editingItem
                ? "Ubah detail budget item."
                : "Masukkan detail budget item baru."}
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto flex-1 p-6">
            <div className="space-y-4">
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
          </div>
          <div className="sticky bottom-0 bg-card border-t border-border p-4 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
            <Button size="lg" className="w-full h-11 rounded-xl" onClick={saveItem} disabled={!itemName.trim()}>
              <Save className="mr-2 h-4 w-4" /> Simpan Item
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
