import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number | null | undefined): string {
  if (amount == null) return "—";
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function formatMoney(amount: number | null | undefined, currency: string | null | undefined): string {
  if (amount == null) return "—";
  const c = (currency || "USD").toUpperCase();
  const symbols: Record<string, string> = { USD: "$", INR: "₹", GBP: "£", EUR: "€", SGD: "S$", CAD: "C$", AUD: "A$", CHF: "CHF ", JPY: "¥" };
  const sym = symbols[c] ?? `${c} `;
  if (amount >= 1_000_000) return `${sym}${(amount / 1_000_000).toFixed(2)}M`;
  if (amount >= 1_000) return `${sym}${(amount / 1_000).toFixed(0)}K`;
  return `${sym}${amount.toLocaleString()}`;
}

export function timeAgo(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo}mo ago`;
  return `${Math.floor(mo / 12)}y ago`;
}

export function istNow(): Date {
  return new Date();
}

// Approx FX rates (fallback; refresh via setting). INR per 1 unit of foreign.
export const FX: Record<string, number> = {
  USD: 85, INR: 1, GBP: 108, EUR: 92, SGD: 63, CAD: 61, AUD: 56, CHF: 96, JPY: 0.55, HKD: 11, AED: 23, SEK: 8,
};

export function toINR(amount: number | null | undefined, currency: string | null | undefined): number | null {
  if (amount == null) return null;
  const c = (currency || "USD").toUpperCase();
  const rate = FX[c] ?? FX.USD;
  return Math.round(amount * rate);
}
