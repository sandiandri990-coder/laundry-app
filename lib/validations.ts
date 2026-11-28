import { z } from "zod";

export const orderItemInputSchema = z.object({
  itemTypeId: z.string().min(1, "Pilih jenis barang"),
  serviceTypeId: z.string().optional().nullable(),
  weight: z.number().positive("Berat harus lebih dari 0").optional().nullable(),
  quantity: z.number().int().positive("Jumlah harus lebih dari 0").optional().nullable(),
});

export const laundryOrderSchema = z.object({
  customerName: z.string().min(1, "Nama pelanggan wajib diisi"),
  customerWhatsapp: z
    .string()
    .min(10, "Nomor WhatsApp minimal 10 digit")
    .regex(/^[\+0-9\s\-\.]+$/, "Nomor WhatsApp hanya boleh angka dan simbol telepon (+, -, spasi)"),
  packageName: z.string().optional(),
  notes: z.string().optional().nullable(),
  estimationDays: z.number().int().min(0, "Estimasi hari tidak valid").optional(),
  // Array of items (satuan + kiloan can be combined in 1 order)
  items: z.array(orderItemInputSchema).min(1, "Minimal 1 barang cucian").optional(),
  // Single-item fallback fields
  serviceTypeId: z.string().optional().nullable(),
  itemTypeId: z.string().optional().nullable(),
  weight: z.number().positive("Berat harus lebih dari 0").optional().nullable(),
  quantity: z.number().int().positive("Jumlah harus lebih dari 0").optional().nullable(),
}).refine(
  (data) => (data.items && data.items.length > 0) || Boolean(data.itemTypeId),
  { message: "Minimal 1 barang cucian harus dipilih", path: ["items"] }
);

export type OrderItemInput = z.infer<typeof orderItemInputSchema>;

export const itemTypeSchema = z.object({
  name: z.string().min(1, "Nama barang wajib diisi"),
  priceType: z.enum(["PER_KG", "PER_UNIT"]),
  price: z.number().min(0, "Harga tidak boleh negatif"),
});

export const serviceTypeSchema = z.object({
  name: z.string().min(1, "Nama layanan wajib diisi"),
  price: z.number().min(0, "Harga tidak boleh negatif").optional(),
});

export const settingsSchema = z.object({
  laundryName: z.string().min(1, "Nama laundry wajib diisi"),
  address: z.string().optional(),
  whatsapp: z.string().optional(),
  waTemplate: z.string().optional().default(""),
  waTemplateOrder: z.string().optional().default(""),
  waTemplateDicuci: z.string().optional().default(""),
  currency: z.string().default("IDR"),
  timezone: z.string().default("Asia/Jakarta"),
});

export const trackingSchema = z.object({
  query: z.string().min(1, "Masukkan nomor invoice atau nomor WhatsApp"),
});

export type LaundryOrderInput = z.infer<typeof laundryOrderSchema>;
export type ItemTypeInput = z.infer<typeof itemTypeSchema>;
export type ServiceTypeInput = z.infer<typeof serviceTypeSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
