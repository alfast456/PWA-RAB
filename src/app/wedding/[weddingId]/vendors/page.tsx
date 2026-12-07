"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { fetcher } from "@/lib/utils";
import { formatRupiah, formatDateId } from "@/lib/format";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { LedgerRow } from "@/components/wedding/ledger-row";
import { StatusBadge } from "@/components/wedding/status-badge";
import { SectionHeading } from "@/components/wedding/section-heading";
import { StickyActionBar } from "@/components/wedding/sticky-action-bar";
import { VendorCard } from "@/components/wedding/vendor-card";
import { PageSkeleton } from "@/components/wedding/page-skeleton";
import { BottomFormSheet } from "@/components/wedding/bottom-form-sheet";
import { EmptyStateCard } from "@/components/wedding/empty-state-card";
import { Plus, Pencil, Trash, CheckCircle, Store } from "lucide-react";

interface Category {
  id: string;
  name: string;
}

interface Vendor {
  id: string;
  name: string;
  categoryId?: string | null;
  contact?: string | null;
  totalContract?: number | null;
  category?: { id: string; name: string } | null;
}

interface Payment {
  id: string;
  type: string;
  amount: number;
  dueDate?: string | null;
  status: string;
  paidAt?: string | null;
  vendorId: string;
}

export default function VendorsPage() {
  const params = useParams();
  const weddingId = params.weddingId as string;

  const { data: vData, isLoading: loadingV, mutate: mutateVendors } = useSWR(
    `/api/wedding/${weddingId}/vendors`,
    fetcher
  );
  const { data: pData, isLoading: loadingP, mutate: mutatePayments } = useSWR(
    `/api/wedding/${weddingId}/payments`,
    fetcher
  );
  const { data: cData } = useSWR(
    `/api/wedding/${weddingId}/categories`,
    fetcher
  );

  const vendors: Vendor[] = Array.isArray(vData) ? vData : [];
  const payments: Payment[] = Array.isArray(pData) ? pData : [];
  const categories: Category[] = Array.isArray(cData) ? cData : [];
  const loading = loadingV || loadingP;

  const [tab, setTab] = useState<"SEMUA" | "AKTIF" | "LUNAS">("SEMUA");

  const [vendorDialogOpen, setVendorDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [vendorName, setVendorName] = useState("");
  const [vendorCategoryId, setVendorCategoryId] = useState("none");
  const [vendorContact, setVendorContact] = useState("");
  const [vendorContract, setVendorContract] = useState("");

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentVendorId, setPaymentVendorId] = useState("");
  const [paymentType, setPaymentType] = useState("DP");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDueDate, setPaymentDueDate] = useState("");

  const openAddVendor = () => {
    setEditingVendor(null);
    setVendorName("");
    setVendorCategoryId("none");
    setVendorContact("");
    setVendorContract("");
    setVendorDialogOpen(true);
  };

  const openEditVendor = (v: Vendor) => {
    setEditingVendor(v);
    setVendorName(v.name);
    setVendorCategoryId(v.categoryId || v.category?.id || "none");
    setVendorContact(v.contact || "");
    setVendorContract(v.totalContract ? String(v.totalContract) : "");
    setVendorDialogOpen(true);
  };

  const saveVendor = async () => {
    const payload = {
      name: vendorName,
      categoryId: vendorCategoryId !== "none" ? vendorCategoryId : undefined,
      contact: vendorContact || undefined,
      totalContract: parseFloat(vendorContract) || undefined,
    };
    if (editingVendor) {
      const res = await fetch(
        `/api/wedding/${weddingId}/vendors/${editingVendor.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            categoryId: vendorCategoryId !== "none" ? vendorCategoryId : null,
          }),
        }
      );
      if (res.ok) {
        const updated = await res.json();
        mutateVendors(vendors.map((v) => (v.id === updated.id ? updated : v)), false);
        toast.success("Data vendor diperbarui");
      } else {
        toast.error("Gagal memperbarui vendor");
      }
    } else {
      const res = await fetch(`/api/wedding/${weddingId}/vendors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        mutateVendors([...vendors, created], false);
        toast.success("Vendor ditambahkan");
      } else {
        toast.error("Gagal menambah vendor");
      }
    }
    setVendorDialogOpen(false);
  };

  const deleteVendor = async (id: string) => {
    const res = await fetch(`/api/wedding/${weddingId}/vendors/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      mutateVendors(vendors.filter((v) => v.id !== id), false);
      mutatePayments(payments.filter((p) => p.vendorId !== id), false);
      toast.success("Vendor dihapus");
    } else {
      toast.error("Gagal menghapus vendor");
    }
  };

  const openAddPayment = (vendorId: string) => {
    setPaymentVendorId(vendorId);
    setPaymentType("DP");
    setPaymentAmount("");
    setPaymentDueDate("");
    setPaymentDialogOpen(true);
  };

  const savePayment = async () => {
    const res = await fetch(`/api/wedding/${weddingId}/payments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendorId: paymentVendorId,
        type: paymentType,
        amount: parseFloat(paymentAmount) || 0,
        dueDate: paymentDueDate || undefined,
      }),
    });
    if (res.ok) {
      const created = await res.json();
      mutatePayments([...payments, created], false);
      toast.success("Jadwal pembayaran ditambahkan");
    } else {
      toast.error("Gagal menambah pembayaran");
    }
    setPaymentDialogOpen(false);
  };

  const markPaid = async (id: string) => {
    const res = await fetch(`/api/wedding/${weddingId}/payments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "SUDAH_BAYAR",
        paidAt: new Date().toISOString(),
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      mutatePayments(payments.map((p) => (p.id === id ? updated : p)), false);
      toast.success("Pembayaran ditandai lunas");
    } else {
      toast.error("Gagal memperbarui status pembayaran");
    }
  };

  const deletePayment = async (id: string) => {
    const res = await fetch(`/api/wedding/${weddingId}/payments/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      mutatePayments(payments.filter((p) => p.id !== id), false);
      toast.success("Pembayaran dihapus");
    } else {
      toast.error("Gagal menghapus pembayaran");
    }
  };

  const getStatusBadge = (p: Payment) => {
    if (p.status === "SUDAH_BAYAR") return <StatusBadge variant="lunas" />;
    if (!p.dueDate) return <StatusBadge variant="belum" label="Belum Bayar" />;
    return new Date(p.dueDate) < new Date() ? (
      <StatusBadge variant="overdue" />
    ) : (
      <StatusBadge variant="jatuh-tempo" />
    );
  };

  const filteredVendors = vendors.filter((v) => {
    const vPayments = payments.filter((p) => p.vendorId === v.id);
    const allPaid =
      vPayments.length > 0 && vPayments.every((p) => p.status === "SUDAH_BAYAR");
    if (tab === "LUNAS") return allPaid;
    if (tab === "AKTIF") return !allPaid;
    return true;
  });

  if (loading) {
    return <PageSkeleton variant="cards" />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-6 space-y-5">
      <div className="hidden md:flex items-center justify-between">
        <h2 className="font-display text-2xl">Daftar Vendor</h2>
        <Button onClick={openAddVendor} className="h-11 rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> Tambah Vendor
        </Button>
      </div>

      <Tabs
        value={tab}
        onValueChange={(val) => setTab(val as "SEMUA" | "AKTIF" | "LUNAS")}
      >
        <TabsList className="bg-transparent p-0 gap-2 border-b border-border w-full justify-start rounded-none h-auto pb-2">
          <TabsTrigger
            value="SEMUA"
            className="min-h-11 rounded-xl px-4 py-2 text-xs font-medium data-[state=active]:bg-[#2A2729] data-[state=active]:text-white data-[state=active]:border-[#2A2729] bg-card border border-input"
          >
            Semua ({vendors.length})
          </TabsTrigger>
          <TabsTrigger
            value="AKTIF"
            className="min-h-11 rounded-xl px-4 py-2 text-xs font-medium data-[state=active]:bg-[#2A2729] data-[state=active]:text-white data-[state=active]:border-[#2A2729] bg-card border border-input"
          >
            Aktif
          </TabsTrigger>
          <TabsTrigger
            value="LUNAS"
            className="min-h-11 rounded-xl px-4 py-2 text-xs font-medium data-[state=active]:bg-[#2A2729] data-[state=active]:text-white data-[state=active]:border-[#2A2729] bg-card border border-input"
          >
            Lunas
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredVendors.length === 0 ? (
          <EmptyStateCard
            icon={<Store className="w-6 h-6" />}
            title={vendors.length === 0 ? "Belum ada vendor" : "Belum ada vendor di filter ini"}
            description={
              vendors.length === 0
                ? "Tambahkan vendor untuk mencatat nilai kontrak, DP, cicilan, dan tanggal jatuh tempo."
                : "Coba pindah tab filter untuk melihat vendor lainnya."
            }
            action={
              vendors.length === 0 ? (
                <Button onClick={openAddVendor} className="h-11 rounded-xl">
                  <Plus className="w-4 h-4 mr-2" /> Tambah Vendor Pertama
                </Button>
              ) : undefined
            }
          />
        ) : (
          filteredVendors.map((v) => {
            const vPayments = payments.filter((p) => p.vendorId === v.id);
            const paidAmount = vPayments
              .filter((p) => p.status === "SUDAH_BAYAR")
              .reduce((sum, p) => sum + Number(p.amount || 0), 0);

            return (
              <VendorCard
                key={v.id}
                category={v.category?.name || "Vendor"}
                name={v.name}
                location={v.contact}
                contractAmount={v.totalContract ? Number(v.totalContract) : undefined}
                paidAmount={paidAmount}
                headerActions={
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-11 w-11"
                      onClick={() => openEditVendor(v)}
                      aria-label={`Edit ${v.name}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-11 w-11 text-muted-foreground hover:text-destructive"
                          aria-label={`Hapus ${v.name}`}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Vendor</AlertDialogTitle>
                          <AlertDialogDescription>
                            Vendor &quot;{v.name}&quot; dan semua pembayarannya akan
                            dihapus. Lanjutkan?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteVendor(v.id)}>
                            Hapus
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                }
                footer={
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto rounded-xl min-h-11"
                    onClick={() => openAddPayment(v.id)}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Tambah Pembayaran
                  </Button>
                }
              >
                <SectionHeading title="Pembayaran" className="text-base" />
                <div className="space-y-1 flex-1">
                  {vPayments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Belum ada jadwal pembayaran.
                    </p>
                  ) : (
                    vPayments.map((p) => (
                      <LedgerRow
                        key={p.id}
                        label={p.type}
                        sublabel={
                          p.dueDate ? formatDateId(p.dueDate, "short") : undefined
                        }
                        value={formatRupiah(p.amount)}
                      >
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {getStatusBadge(p)}
                          {p.status !== "SUDAH_BAYAR" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="min-h-11 rounded-lg"
                              onClick={() => markPaid(p.id)}
                            >
                              <CheckCircle className="w-3.5 h-3.5 mr-1" />
                              <span>Lunas</span>
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-11 w-11"
                                aria-label="Hapus pembayaran"
                              >
                                <Trash className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Hapus Pembayaran</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Pembayaran ini akan dihapus. Lanjutkan?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction onClick={() => deletePayment(p.id)}>
                                  Hapus
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </LedgerRow>
                    ))
                  )}
                </div>
              </VendorCard>
            );
          })
        )}
      </div>

      <div className="md:hidden">
        <StickyActionBar>
          <Button onClick={openAddVendor} size="lg" className="w-full h-11 rounded-xl">
            <Plus className="w-4 h-4 mr-2" /> Tambah Vendor
          </Button>
        </StickyActionBar>
      </div>

      <BottomFormSheet
        open={vendorDialogOpen}
        onOpenChange={setVendorDialogOpen}
        title={editingVendor ? "Edit Vendor" : "Tambah Vendor"}
        description={editingVendor ? "Ubah detail vendor." : "Masukkan data vendor baru."}
        submitLabel="Simpan Vendor"
        submitDisabled={!vendorName.trim()}
        onSubmit={saveVendor}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="vName">Nama Vendor</Label>
            <Input
              id="vName"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vCategory">Kategori RAB</Label>
            <Select value={vendorCategoryId} onValueChange={setVendorCategoryId}>
              <SelectTrigger id="vCategory">
                <SelectValue placeholder="Pilih kategori (opsional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Tanpa Kategori</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="vContact">Kontak / Lokasi</Label>
            <Input
              id="vContact"
              value={vendorContact}
              onChange={(e) => setVendorContact(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="vContract">Total Kontrak (Rp)</Label>
            <Input
              id="vContract"
              type="number"
              value={vendorContract}
              onChange={(e) => setVendorContract(e.target.value)}
            />
          </div>
        </div>
      </BottomFormSheet>

      <BottomFormSheet
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        title="Tambah Pembayaran"
        description="Masukkan jadwal pembayaran."
        submitLabel="Simpan Pembayaran"
        submitDisabled={!paymentAmount.trim()}
        onSubmit={savePayment}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pType">Tipe</Label>
            <Select value={paymentType} onValueChange={setPaymentType}>
              <SelectTrigger id="pType">
                <SelectValue placeholder="Pilih tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DP">DP</SelectItem>
                <SelectItem value="CICILAN">Cicilan</SelectItem>
                <SelectItem value="PELUNASAN">Pelunasan</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pAmount">Jumlah (Rp)</Label>
            <Input
              id="pAmount"
              type="number"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pDue">Jatuh Tempo (Opsional)</Label>
            <Input
              id="pDue"
              type="date"
              value={paymentDueDate}
              onChange={(e) => setPaymentDueDate(e.target.value)}
            />
          </div>
        </div>
      </BottomFormSheet>
    </div>
  );
}
