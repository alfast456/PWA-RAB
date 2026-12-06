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
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/wedding/status-badge";
import { StickyActionBar } from "@/components/wedding/sticky-action-bar";
import { PageSkeleton } from "@/components/wedding/page-skeleton";
import { Plus, Trash, Save, Pencil } from "lucide-react";

interface Task {
  id: string;
  title: string;
  dueDate?: string | null;
  status: string;
  assignedTo?: { name: string } | null;
}

interface Member {
  user: {
    id: string;
    name: string;
  };
}

export default function ChecklistPage() {
  const params = useParams();
  const weddingId = params.weddingId as string;

  const { data: tData, isLoading: loadingT, mutate: mutateTasks } = useSWR(
    `/api/wedding/${weddingId}/tasks`,
    fetcher
  );
  const { data: mData, isLoading: loadingM } = useSWR(
    `/api/wedding/${weddingId}/members`,
    fetcher
  );

  const tasks: Task[] = Array.isArray(tData) ? tData : [];
  const members: Member[] = Array.isArray(mData) ? mData : [];
  const loading = loadingT || loadingM;

  const [filter, setFilter] = useState("SEMUA");
  const [quickTitle, setQuickTitle] = useState("");
  const [addingQuick, setAddingQuick] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskAssigned, setTaskAssigned] = useState("");
  const [taskStatus, setTaskStatus] = useState("BELUM");

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || addingQuick) return;
    setAddingQuick(true);
    try {
      const res = await fetch(`/api/wedding/${weddingId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (res.ok) {
        const created = await res.json();
        mutateTasks([...tasks, created], false);
        setQuickTitle("");
        toast.success("Task ditambahkan");
      } else {
        toast.error("Gagal menambah task");
      }
    } finally {
      setAddingQuick(false);
    }
  };

  const saveTask = async () => {
    const payload = {
      title: taskTitle,
      dueDate: taskDueDate || undefined,
      assignedToId: taskAssigned !== "none" ? taskAssigned : undefined,
      status: taskStatus,
    };

    if (editingTask) {
      const res = await fetch(
        `/api/wedding/${weddingId}/tasks/${editingTask.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        const updated = await res.json();
        mutateTasks(
          tasks.map((t) => (t.id === updated.id ? updated : t)),
          false
        );
        toast.success("Task diperbarui");
      } else {
        toast.error("Gagal memperbarui task");
      }
    } else {
      const res = await fetch(`/api/wedding/${weddingId}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        mutateTasks([...tasks, created], false);
        toast.success("Task ditambahkan");
      } else {
        toast.error("Gagal menambah task");
      }
    }
    setDialogOpen(false);
  };

  const toggleTask = async (taskId: string, isDone: boolean) => {
    const status = isDone ? "SELESAI" : "BELUM";
    const res = await fetch(`/api/wedding/${weddingId}/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const updated = await res.json();
      mutateTasks(
        tasks.map((t) => (t.id === taskId ? updated : t)),
        false
      );
      toast.success(isDone ? "Task ditandai selesai" : "Task dibuka kembali");
    } else {
      toast.error("Gagal mengubah status task");
    }
  };

  const deleteTask = async (taskId: string) => {
    const res = await fetch(`/api/wedding/${weddingId}/tasks/${taskId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      mutateTasks(
        tasks.filter((t) => t.id !== taskId),
        false
      );
      toast.success("Task dihapus");
    } else {
      toast.error("Gagal menghapus task");
    }
  };

  const completedCount = tasks.filter((t) => t.status === "SELESAI").length;
  const progressVal =
    tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  const filteredTasks = tasks
    .filter((t) => {
      if (filter === "SEMUA") return true;
      if (filter === "BELUM") return t.status === "BELUM";
      if (filter === "SEDANG") return t.status === "SEDANG_BERJALAN";
      if (filter === "SELESAI") return t.status === "SELESAI";
      return true;
    })
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

  const openAddTask = () => {
    setEditingTask(null);
    setTaskTitle("");
    setTaskDueDate("");
    setTaskAssigned("none");
    setTaskStatus("BELUM");
    setDialogOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDueDate(
      task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : ""
    );
    setTaskAssigned(
      task.assignedTo?.name
        ? members.find((m) => m.user.name === task.assignedTo!.name)?.user.id ||
            "none"
        : "none"
    );
    setTaskStatus(task.status);
    setDialogOpen(true);
  };

  if (loading) {
    return <PageSkeleton variant="list" />;
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-6 lg:px-8 py-5 md:py-6 space-y-5">
      <div className="hidden md:flex items-center justify-between">
        <h2 className="font-display text-2xl">Checklist Persiapan</h2>
        <Button className="h-11 rounded-xl" onClick={openAddTask}>
          <Plus className="w-4 h-4 mr-2" /> Tambah Detail Task
        </Button>
      </div>

      <Card className="rounded-2xl tactile-card">
        <CardContent className="p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between text-sm font-medium">
            <span>Progress Persiapan</span>
            <span className="tabular-nums text-muted-foreground">
              <strong className="text-foreground">{completedCount}</strong> /{" "}
              {tasks.length} selesai
            </span>
          </div>
          <Progress value={progressVal} className="h-2.5 bg-muted" />
        </CardContent>
      </Card>

      {/* Inline Quick-Add Input */}
      <form onSubmit={handleQuickAdd} className="flex gap-2">
        <Input
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
          placeholder="Tambah cepat tugas (mis. Fitting kebaya)..."
          className="h-11 rounded-xl bg-card flex-1"
          aria-label="Tambah cepat tugas"
        />
        <Button
          type="submit"
          disabled={!quickTitle.trim() || addingQuick}
          className="h-11 rounded-xl px-4 shrink-0"
        >
          <Plus className="w-4 h-4 sm:mr-1.5" />
          <span className="hidden sm:inline">Tambah</span>
        </Button>
      </form>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="flex w-full bg-transparent p-0 gap-2 overflow-x-auto justify-start rounded-none h-auto">
          {[
            { value: "SEMUA", label: "Semua" },
            { value: "BELUM", label: "Belum" },
            { value: "SEDANG", label: "Proses" },
            { value: "SELESAI", label: "Selesai" },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-xl px-4 py-2 text-xs font-medium bg-card border border-border text-muted-foreground data-[state=active]:bg-[#2A2729] data-[state=active]:text-white data-[state=active]:border-[#2A2729] shadow-none shrink-0"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <Card className="rounded-2xl tactile-card">
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Tidak ada tugas di kategori ini.
            </CardContent>
          </Card>
        ) : (
          filteredTasks.map((t) => (
            <div
              key={t.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-card border border-border p-4 tactile-card transition-shadow hover:shadow-md"
            >
              <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                <Checkbox
                  checked={t.status === "SELESAI"}
                  onCheckedChange={(c) => toggleTask(t.id, !!c)}
                  className="mt-0.5 sm:mt-0 w-5 h-5 rounded-md data-[state=checked]:bg-[#2A2729] data-[state=checked]:border-[#2A2729]"
                />
                <div className="min-w-0 flex-1">
                  <span
                    className={`block text-sm font-semibold ${
                      t.status === "SELESAI"
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {t.title}
                  </span>
                  <span className="text-xs text-muted-foreground block truncate mt-0.5">
                    {t.dueDate
                      ? new Date(t.dueDate).toLocaleDateString("id-ID")
                      : "Tanpa tenggat waktu"}
                    {t.assignedTo && ` • ${t.assignedTo.name}`}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0 shrink-0">
                <div>
                  {t.status === "SELESAI" && (
                    <StatusBadge variant="lunas" label="Selesai" />
                  )}
                  {t.status === "SEDANG_BERJALAN" && (
                    <StatusBadge variant="sedang" label="Proses" />
                  )}
                  {t.status === "BELUM" && (
                    <StatusBadge variant="belum" label="Belum" />
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-primary"
                    onClick={() => openEditTask(t)}
                    aria-label={`Edit ${t.title}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        aria-label={`Hapus ${t.title}`}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Task</AlertDialogTitle>
                        <AlertDialogDescription>
                          Task ini akan dihapus permanen. Lanjutkan?
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteTask(t.id)}>
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="md:hidden">
        <StickyActionBar>
          <Button size="lg" className="w-full h-11 rounded-xl" onClick={openAddTask}>
            <Plus className="w-4 h-4 mr-2" /> Tambah Detail Task
          </Button>
        </StickyActionBar>
      </div>

      <Sheet open={dialogOpen} onOpenChange={setDialogOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] rounded-t-2xl flex flex-col p-0 w-full">
          <SheetHeader className="p-6 pb-0">
            <SheetTitle>{editingTask ? "Edit Task" : "Tambah Task"}</SheetTitle>
            <SheetDescription>
              {editingTask ? "Ubah detail task." : "Masukkan detail task baru."}
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto flex-1 p-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="tTitle">Judul Task</Label>
                <Input
                  id="tTitle"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tDue">Tenggat Waktu</Label>
                <Input
                  id="tDue"
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Ditugaskan Kepada</Label>
                <Select value={taskAssigned} onValueChange={setTaskAssigned}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih anggota" />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectItem value="none">Tidak ada</SelectItem>
                    {members.map((m) => (
                      <SelectItem key={m.user.id} value={m.user.id}>
                        {m.user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={taskStatus} onValueChange={setTaskStatus}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Pilih status" />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectItem value="BELUM">Belum</SelectItem>
                    <SelectItem value="SEDANG_BERJALAN">Sedang Dikerjakan</SelectItem>
                    <SelectItem value="SELESAI">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className="sticky bottom-0 bg-card border-t border-border p-4 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
            <Button size="lg" className="w-full h-11 rounded-xl" onClick={saveTask} disabled={!taskTitle.trim()}>
              <Save className="mr-2 h-4 w-4" /> Simpan Task
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
