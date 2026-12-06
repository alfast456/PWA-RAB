"use client";

import { useState } from "react";
import useSWR from "swr";
import { toast } from "sonner";
import { fetcher } from "@/lib/utils";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import { StickyActionBar } from "@/components/wedding/sticky-action-bar";
import { PageSkeleton } from "@/components/wedding/page-skeleton";
import { Calendar, MapPin, Plus, Pencil, Trash, Save } from "lucide-react";

interface WeddingEvent {
  id: string;
  title: string;
  category: string;
  eventDate?: string | null;
  location?: string | null;
  status: "PLANNING" | "UPCOMING" | "COMPLETED";
  notes?: string | null;
}

const CATEGORIES = ["Semua", "Lamaran", "Akad", "Resepsi", "Lainnya"];

const STATUS_BADGE: Record<
  WeddingEvent["status"],
  { label: string; className: string }
> = {
  COMPLETED: {
    label: "Selesai",
    className: "bg-[#E9F0E6] text-[#526C49] border border-[#93A587]/40",
  },
  UPCOMING: {
    label: "Mendatang",
    className: "bg-[#F4E7EC] text-primary border border-primary/30",
  },
  PLANNING: {
    label: "Persiapan",
    className: "bg-[#FAF0DF] text-[#8F651D] border border-[#C79A4B]/30",
  },
};

export default function EventsPage() {
  const params = useParams();
  const weddingId = params.weddingId as string;

  const { data, error, isLoading, mutate } = useSWR(
    `/api/wedding/${weddingId}/events`,
    fetcher
  );
  const events: WeddingEvent[] = Array.isArray(data) ? data : [];

  const [filter, setFilter] = useState("Semua");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<WeddingEvent | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Resepsi");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState<WeddingEvent["status"]>("PLANNING");
  const [notes, setNotes] = useState("");

  const filteredEvents = events.filter((ev) =>
    filter === "Semua" ? true : ev.category === filter
  );

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setCategory("Resepsi");
    setEventDate("");
    setLocation("");
    setStatus("PLANNING");
    setNotes("");
    setSheetOpen(true);
  };

  const openEdit = (ev: WeddingEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setCategory(ev.category || "Resepsi");
    setEventDate(
      ev.eventDate ? new Date(ev.eventDate).toISOString().split("T")[0] : ""
    );
    setLocation(ev.location || "");
    setStatus(ev.status);
    setNotes(ev.notes || "");
    setSheetOpen(true);
  };

  const saveEvent = async () => {
    const payload = {
      title,
      category,
      eventDate: eventDate || undefined,
      location: location || undefined,
      status,
      notes: notes || undefined,
    };

    if (editing) {
      const res = await fetch(
        `/api/wedding/${weddingId}/events/${editing.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        const updated = await res.json();
        mutate(
          events.map((e) => (e.id === updated.id ? updated : e)),
          false
        );
        toast.success("Acara diperbarui");
      } else {
        toast.error("Gagal memperbarui acara");
      }
    } else {
      const res = await fetch(`/api/wedding/${weddingId}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        mutate([...events, created], false);
        toast.success("Acara ditambahkan");
      } else {
        toast.error("Gagal menambah acara");
      }
    }
    setSheetOpen(false);
  };

  const deleteEvent = async (eventId: string) => {
    const res = await fetch(`/api/wedding/${weddingId}/events/${eventId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      mutate(
        events.filter((e) => e.id !== eventId),
        false
      );
      toast.success("Acara dihapus");
    } else {
      toast.error("Gagal menghapus acara");
    }
  };

  if (isLoading) {
    return <PageSkeleton variant="cards" />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-6 space-y-5">
      <div className="hidden md:flex items-center justify-between">
        <h2 className="font-display text-2xl">Acara Pernikahan</h2>
        <Button onClick={openAdd} className="h-11 rounded-xl">
          <Plus className="w-4 h-4 mr-2" /> Tambah Acara
        </Button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground border border-border hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {error && (
        <Card className="rounded-2xl tactile-card border-destructive/40">
          <CardContent className="p-4 text-sm text-destructive">
            Gagal memuat daftar acara. Pastikan migrasi database (`npx prisma db push`) sudah dijalankan.
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredEvents.length === 0 ? (
          <Card className="col-span-full rounded-2xl tactile-card">
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Belum ada rangkaian acara. Tambahkan Lamaran, Akad, atau Resepsi.
            </CardContent>
          </Card>
        ) : (
          filteredEvents.map((ev, index) => {
            const badge = STATUS_BADGE[ev.status] ?? STATUS_BADGE.PLANNING;
            const darkBanner = index % 3 === 1;
            return (
              <Card
                key={ev.id}
                className="rounded-2xl tactile-card overflow-hidden flex flex-col"
              >
                <div
                  className={`relative h-32 p-3 flex items-start justify-between ${
                    darkBanner ? "bg-[#2A2729]" : "bg-[#F3DCE0]"
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className={`w-16 h-16 rounded-t-full mx-auto mt-4 border-2 ${
                      darkBanner
                        ? "border-[#F3D58D] bg-[#3B3538]"
                        : "border-white bg-[#FCF9F7]"
                    }`}
                  />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-semibold ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <CardContent className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-medium text-primary">
                      {ev.category}
                    </span>
                    <h3 className="font-display text-lg font-bold text-foreground mt-0.5">
                      {ev.title}
                    </h3>
                    <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {ev.eventDate
                            ? new Date(ev.eventDate).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "Tanggal belum ditentukan"}
                        </span>
                      </div>
                      {ev.location && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{ev.location}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-1 pt-2 border-t border-border/70">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(ev)}
                      aria-label={`Edit ${ev.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          aria-label={`Hapus ${ev.title}`}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Hapus Acara</AlertDialogTitle>
                          <AlertDialogDescription>
                            Acara &quot;{ev.title}&quot; akan dihapus. Lanjutkan?
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteEvent(ev.id)}>
                            Hapus
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <div className="md:hidden">
        <StickyActionBar>
          <Button onClick={openAdd} size="lg" className="w-full h-11 rounded-xl">
            <Plus className="w-4 h-4 mr-2" /> Tambah Acara
          </Button>
        </StickyActionBar>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl flex flex-col p-0">
          <SheetHeader className="p-6 pb-0">
            <SheetTitle>{editing ? "Edit Acara" : "Tambah Acara"}</SheetTitle>
            <SheetDescription>
              Catat rangkaian acara pernikahan Anda.
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto flex-1 p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="evTitle">Nama Acara</Label>
              <Input
                id="evTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Misal: Akad Nikah & Resepsi"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Kategori</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.filter((c) => c !== "Semua").map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={status}
                  onValueChange={(v) => setStatus(v as WeddingEvent["status"])}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PLANNING">Persiapan</SelectItem>
                    <SelectItem value="UPCOMING">Mendatang</SelectItem>
                    <SelectItem value="COMPLETED">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="evDate">Tanggal Acara</Label>
              <Input
                id="evDate"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="evLoc">Lokasi</Label>
              <Input
                id="evLoc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Nama gedung / alamat"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="evNotes">Catatan</Label>
              <Input
                id="evNotes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan singkat (opsional)"
              />
            </div>
          </div>
          <div className="sticky bottom-0 bg-card border-t border-border p-4 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
            <Button
              size="lg"
              className="w-full h-11 rounded-xl"
              onClick={saveEvent}
              disabled={!title.trim()}
            >
              <Save className="mr-2 h-4 w-4" /> Simpan Acara
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
