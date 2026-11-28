import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  return format(d, "dd MMMM yyyy", { locale: localeId });
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "-";
  return format(d, "dd MMM yyyy, HH:mm", { locale: localeId });
}

export function generateInvoiceNumber(date: Date, sequence: number): string {
  const dateStr = format(date, "yyyyMMdd");
  const seq = String(sequence).padStart(4, "0");
  return `INV-${dateStr}-${seq}`;
}

export interface LaundryPackage {
  id: string;
  name: string;
  durationLabel: string;
  hours: number;
  days: number;
  badge: string;
  color: string;
  description: string;
  additionalPricePerKg: number;
}

export const LAUNDRY_PACKAGES: LaundryPackage[] = [
  {
    id: "INSTAN",
    name: "Instan (6 Jam)",
    durationLabel: "6 Jam",
    hours: 6,
    days: 0,
    badge: "⚡ Instan (6 Jam)",
    color: "#f59e0b",
    description: "Selesai kilat dalam 6 jam",
    additionalPricePerKg: 3000,
  },
  {
    id: "EXPRESS",
    name: "Express (24 Jam)",
    durationLabel: "24 Jam",
    hours: 24,
    days: 1,
    badge: "🚀 Express (24 Jam)",
    color: "#6366f1",
    description: "Selesai cepat dalam 24 jam / 1 hari",
    additionalPricePerKg: 1000,
  },
  {
    id: "REGULER",
    name: "Reguler (3 Hari)",
    durationLabel: "3 Hari",
    hours: 72,
    days: 3,
    badge: "📦 Reguler (3 Hari)",
    color: "#10b981",
    description: "Selesai standar dalam 3 hari",
    additionalPricePerKg: 0,
  },
];

export function getPackageSurcharge(packageName?: string | null): number {
  if (!packageName) return 0;
  const lower = packageName.toLowerCase();
  if (lower.includes("6 jam") || lower.includes("instan")) return 3000;
  if (lower.includes("24 jam") || lower.includes("express") || lower.includes("espress")) return 1000;
  return 0;
}

// Standar tarif layanan pakaian kiloan
export const CLOTHES_SERVICE_RATES: Record<string, number> = {
  "cuci": 3500,
  "setrika": 1000,
  "strika": 1000,
  "cuci + setrika": 5000,
  "cuci + strika": 5000,
  "cuci strika": 5000,
  "cuci dan setrika": 5000,
};

export function getClothesServiceBasePrice(serviceName?: string | null, fallbackPrice: number = 5000): number {
  if (!serviceName) return fallbackPrice;
  const lower = serviceName.trim().toLowerCase();
  if (CLOTHES_SERVICE_RATES[lower] !== undefined) {
    return CLOTHES_SERVICE_RATES[lower];
  }
  if (lower.includes("cuci") && (lower.includes("setrika") || lower.includes("strika"))) {
    return 5000;
  }
  if (lower.includes("cuci")) {
    return 3500;
  }
  if (lower.includes("setrika") || lower.includes("strika")) {
    return 1000;
  }
  return fallbackPrice;
}

export function calculateEffectiveUnitPrice(params: {
  priceType: "PER_KG" | "PER_UNIT";
  itemPrice?: number | null;
  serviceName?: string | null;
  servicePrice?: number | null;
  packageName?: string | null;
  isPakaian?: boolean;
}): number {
  const { priceType, itemPrice = 0, serviceName, servicePrice, packageName, isPakaian = true } = params;

  if (priceType === "PER_UNIT") {
    // Barang satuan murni harga item, tidak ada tambahan paket durasi
    return itemPrice ?? 0;
  }

  // Khusus Pakaian Kiloan (PER_KG):
  // 1. Base price MURNI dari tarif layanan (Cuci: 3500, Setrika: 1000, Cuci+Setrika: 5000)
  let basePrice = 5000;
  if (servicePrice !== undefined && servicePrice !== null && servicePrice > 0) {
    basePrice = servicePrice;
  } else if (serviceName) {
    basePrice = getClothesServiceBasePrice(serviceName, 5000);
  } else if (!isPakaian && itemPrice && itemPrice > 0) {
    basePrice = itemPrice;
  }

  // 2. Tambahan biaya paket hanya jika pakaian
  const surcharge = isPakaian ? getPackageSurcharge(packageName) : 0;

  return basePrice + surcharge;
}

export function calculateFinishDate(entryDate: Date, estimationDays: number): Date {
  const finish = new Date(entryDate);
  finish.setDate(finish.getDate() + estimationDays);
  return finish;
}

export function calculatePackageFinishDate(entryDate: Date, packageName?: string | null): Date {
  const d = new Date(entryDate);
  if (!packageName) return new Date(d.getTime() + 72 * 3600 * 1000);
  const lower = packageName.toLowerCase();
  if (lower.includes("6 jam") || lower.includes("instan")) {
    return new Date(d.getTime() + 6 * 3600 * 1000);
  }
  if (lower.includes("24 jam") || lower.includes("express") || lower.includes("espress")) {
    return new Date(d.getTime() + 24 * 3600 * 1000);
  }
  if (lower.includes("3 hari") || lower.includes("reguler")) {
    return new Date(d.getTime() + 72 * 3600 * 1000);
  }
  return new Date(d.getTime() + 72 * 3600 * 1000);
}

export function formatFinishDate(date: Date | string, packageName?: string | null): string {
  if (!date) return "-";
  const lower = (packageName || "").toLowerCase();
  if (lower.includes("6 jam") || lower.includes("instan") || lower.includes("24 jam") || lower.includes("express") || lower.includes("espress")) {
    return formatDateTime(date);
  }
  return formatDate(date);
}

export function calculateTotalPrice(
  priceType: "PER_KG" | "PER_UNIT",
  price: number,
  weight?: number | null,
  quantity?: number | null
): number {
  if (priceType === "PER_KG" && weight !== null && weight !== undefined) {
    return Math.round(price * weight);
  }
  if (priceType === "PER_UNIT" && quantity !== null && quantity !== undefined) {
    return Math.round(price * quantity);
  }
  return 0;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "ANTRIAN":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "SEDANG_DICUCI":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "SIAP_DIAMBIL":
      return "bg-green-100 text-green-800 border-green-200";
    case "SUDAH_DIAMBIL":
      return "bg-sky-100 text-sky-800 border-sky-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case "ANTRIAN":
      return "Antrian";
    case "SEDANG_DICUCI":
      return "Sedang Dicuci";
    case "SIAP_DIAMBIL":
      return "Siap Diambil";
    case "SUDAH_DIAMBIL":
      return "Sudah Diambil";
    default:
      return status;
  }
}

export function generateWhatsAppLink(
  phone: string,
  message: string
): string {
  let cleanPhone = phone.replace(/\D/g, "");
  if (cleanPhone.startsWith("08")) {
    cleanPhone = "628" + cleanPhone.slice(2);
  } else if (cleanPhone.startsWith("8")) {
    cleanPhone = "62" + cleanPhone;
  }
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}

export function buildWhatsAppMessage(
  template: string,
  vars: {
    nama?: string;
    invoice?: string;
    barang?: string;
    layanan?: string;
    total?: string | number;
    estimasi?: string;
    linkTracking?: string;
    status?: string;
  }
): string {
  let msg = template;
  if (vars.nama !== undefined) msg = msg.replace(/\{\{Nama\}\}/gi, vars.nama);
  if (vars.invoice !== undefined) msg = msg.replace(/\{\{Invoice\}\}/gi, vars.invoice);
  if (vars.barang !== undefined) msg = msg.replace(/\{\{Barang\}\}/gi, vars.barang);
  if (vars.layanan !== undefined) msg = msg.replace(/\{\{Layanan\}\}/gi, vars.layanan);
  if (vars.status !== undefined) msg = msg.replace(/\{\{Status\}\}/gi, vars.status);
  if (vars.total !== undefined) {
    const formatted =
      typeof vars.total === "number"
        ? new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(vars.total)
        : vars.total;
    msg = msg.replace(/\{\{Total\}\}/gi, formatted);
  }
  if (vars.estimasi !== undefined) msg = msg.replace(/\{\{Estimasi\}\}/gi, vars.estimasi);
  if (vars.linkTracking !== undefined) msg = msg.replace(/\{\{LinkTracking\}\}/gi, vars.linkTracking);
  return msg;
}
