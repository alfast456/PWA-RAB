export interface ExportCategory {
  id: string;
  name: string;
}

export interface ExportBudgetItem {
  categoryId: string;
  name: string;
  budgetAmount: number;
  actualAmount: number;
  notes?: string | null;
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  if (/[",\r\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/**
 * Generates an Excel-compatible UTF-8 BOM CSV ledger of RAB categories, items,
 * subtotals, and remaining budget totals.
 */
export function buildRabCsv(
  categories: ExportCategory[],
  items: ExportBudgetItem[]
): string {
  const rows: (string | number)[][] = [
    ["Kategori", "Item", "Rencana (Rp)", "Realisasi (Rp)", "Selisih (Rp)", "Catatan"],
  ];

  let grandBudget = 0;
  let grandActual = 0;

  for (const cat of categories) {
    const catItems = items.filter((i) => i.categoryId === cat.id);
    let catBudget = 0;
    let catActual = 0;

    for (const item of catItems) {
      const budget = Number(item.budgetAmount) || 0;
      const actual = Number(item.actualAmount) || 0;
      catBudget += budget;
      catActual += actual;
      rows.push([
        cat.name,
        item.name,
        budget,
        actual,
        budget - actual,
        item.notes ?? "",
      ]);
    }

    grandBudget += catBudget;
    grandActual += catActual;

    rows.push([
      `Subtotal ${cat.name}`,
      "",
      catBudget,
      catActual,
      catBudget - catActual,
      "",
    ]);
  }

  rows.push([
    "TOTAL RAB",
    "",
    grandBudget,
    grandActual,
    grandBudget - grandActual,
    "",
  ]);

  const body = rows.map((r) => r.map(escapeCsvCell).join(",")).join("\r\n");
  return `\uFEFF${body}`;
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
