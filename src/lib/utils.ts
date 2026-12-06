import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    let message = "Gagal memuat data dari server.";
    try {
      const payload = (await res.json()) as { error?: { message?: string } };
      if (payload?.error?.message) {
        message = payload.error.message;
      }
    } catch {
      // Ignore non-JSON error responses
    }
    throw new Error(message);
  }
  return res.json();
}