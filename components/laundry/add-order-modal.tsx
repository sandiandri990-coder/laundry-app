"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  X,
  Loader2,
  Calculator,
  WashingMachine,
  Search,
  Clock,
  CheckCircle2,
  Plus,
  Trash2,
  ShoppingBag,
} from "lucide-react";
import {
  calculateTotalPrice,
  calculateEffectiveUnitPrice,
  getPackageSurcharge,
  getClothesServiceBasePrice,
  formatCurrency,
  LAUNDRY_PACKAGES,
  calculatePackageFinishDate,
} from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

const clientOrderFormSchema = z.object({
  customerName: z.string().min(1, "Nama pelanggan wajib diisi"),
  customerWhatsapp: z
    .string()
    .min(10, "Nomor WhatsApp minimal 10 digit")
    .regex(/^[\+0-9\s\-\.]+$/, "Nomor WhatsApp hanya boleh angka dan simbol telepon (+, -, spasi)"),
  packageName: z.string().optional(),
  notes: z.string().optional().nullable(),
  estimationDays: z.number().int().min(0, "Estimasi hari tidak valid").optional(),
});

type ClientOrderFormInput = z.infer<typeof clientOrderFormSchema>;

interface ServiceType {
  id: string;
  name: string;
  price?: number;
}

interface ItemType {
  id: string;
  name: string;
  priceType: "PER_KG" | "PER_UNIT";
  price: number;
}

interface OrderItemRow {
  rowId: string;
  itemTypeId: string;
  serviceTypeId: string;
  weight: number | null;
  quantity: number | null;
}

export function AddOrderModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [itemTypes, setItemTypes] = useState<ItemType[]>([]);
  const [loading, setLoading] = useState(false);
  const [autoFillLoading, setAutoFillLoading] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string>("Reguler (3 Hari)");
  const [preview, setPreview] = useState({ total: 0, finishDateStr: "" });

  // Multiple items list in 1 Nota
  const [items, setItems] = useState<OrderItemRow[]>([
    {
      rowId: "row-1",
      itemTypeId: "",
      serviceTypeId: "",
      weight: null,
      quantity: 1,
    },
  ]);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    { id: string; name: string; whatsapp: string }[]
  >([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ClientOrderFormInput>({
    resolver: zodResolver(clientOrderFormSchema),
    defaultValues: {
      customerName: "",
      customerWhatsapp: "",
      packageName: "Reguler (3 Hari)",
      estimationDays: 3,
      notes: "",
    },
  });

  const watchedWa = watch("customerWhatsapp");

  // Load master data
  useEffect(() => {
    Promise.all([
      fetch("/api/jenis-layanan").then((r) => r.json()),
      fetch("/api/jenis-barang").then((r) => r.json()),
    ])
      .then(([svc, itemsData]) => {
        setServiceTypes(svc.serviceTypes || []);
        setItemTypes(itemsData.itemTypes || []);
      })
      .catch((err) => console.error("Error loading master data:", err));
  }, []);

  // Autofill by WA lookup
  useEffect(() => {
    if (!watchedWa || watchedWa.length < 10) return;
    const timer = setTimeout(async () => {
      setAutoFillLoading(true);
      try {
        const res = await fetch(`/api/pelanggan/lookup?whatsapp=${watchedWa}`);
        const data = await res.json();
        if (data.customer) {
          setValue("customerName", data.customer.name, { shouldValidate: true, shouldDirty: true });
        }
      } finally {
        setAutoFillLoading(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [watchedWa, setValue]);

  // Search customer
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/pelanggan?search=${encodeURIComponent(searchQuery)}&limit=5`
        );
        const data = await res.json();
        setSearchResults(data.customers || []);
        setShowDropdown(true);
      } catch (e) {
        console.error(e);
      } finally {
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Add a new item row
  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      {
        rowId: `row-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        itemTypeId: "",
        serviceTypeId: "",
        weight: null,
        quantity: 1,
      },
    ]);
  };

  // Remove an item row (atau reset jika hanya ada 1 baris)
  const removeItemRow = (rowId: string) => {
    if (items.length <= 1) {
      setItems([
        {
          rowId: `row-${Date.now()}`,
          itemTypeId: "",
          serviceTypeId: "",
          weight: null,
          quantity: 1,
        },
      ]);
      return;
    }
    setItems((prev) => prev.filter((it) => it.rowId !== rowId));
  };

  // Update a specific item row
  const updateItemRow = (rowId: string, updates: Partial<OrderItemRow>) => {
    setItems((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId) return row;
        const updated = { ...row, ...updates };

        // Jika item type berubah, sesuaikan tipe harga & layanan otomatis
        if (updates.itemTypeId !== undefined) {
          const item = itemTypes.find((i) => i.id === updates.itemTypeId);
          if (item) {
            if (item.priceType === "PER_UNIT") {
              const cuciSatuan = serviceTypes.find(
                (s) => s.name === "Cuci Satuan" || s.name === "Satuan"
              );
              updated.serviceTypeId = cuciSatuan?.id || "";
              updated.weight = null;
              updated.quantity = row.quantity && row.quantity > 0 ? row.quantity : 1;
            } else {
              // Kiloan: reset serviceTypeId jika sebelumnya Cuci Satuan
              const cuciSatuan = serviceTypes.find(
                (s) => s.name === "Cuci Satuan" || s.name === "Satuan"
              );
              if (row.serviceTypeId === cuciSatuan?.id) {
                updated.serviceTypeId = "";
              }
              updated.quantity = null;
            }
          }
        }

        return updated;
      })
    );
  };

  // Deteksi apakah ada pakaian kiloan dalam daftar item
  const hasPakaian = items.some((row) => {
    const item = itemTypes.find((i) => i.id === row.itemTypeId);
    return item && (item.priceType === "PER_KG" || item.name.toLowerCase().includes("pakaian"));
  });

  const effectivePackageName = hasPakaian ? selectedPackage : "Reguler (3 Hari)";

  // Calculate total price & finish date preview
  useEffect(() => {
    let total = 0;
    for (const row of items) {
      const item = itemTypes.find((i) => i.id === row.itemTypeId);
      if (item) {
        const service = serviceTypes.find((s) => s.id === row.serviceTypeId);
        const isPakaian = item.priceType === "PER_KG" || item.name.toLowerCase().includes("pakaian");
        const unitPrice = calculateEffectiveUnitPrice({
          priceType: item.priceType,
          itemPrice: item.price,
          serviceName: service?.name,
          servicePrice: service?.price,
          packageName: effectivePackageName,
          isPakaian,
        });

        total += calculateTotalPrice(
          item.priceType,
          unitPrice,
          row.weight,
          row.quantity
        );
      }
    }

    const finishDate = calculatePackageFinishDate(new Date(), effectivePackageName);
    let finishDateStr = "";
    if (effectivePackageName.includes("6 Jam") || effectivePackageName.includes("24 Jam")) {
      finishDateStr =
        format(finishDate, "EEEE, dd MMM yyyy, HH:mm", { locale: localeId }) +
        " WIB";
    } else {
      finishDateStr = format(finishDate, "EEEE, dd MMMM yyyy", { locale: localeId });
    }

    setPreview({ total, finishDateStr });
  }, [items, itemTypes, serviceTypes, selectedPackage, effectivePackageName]);

  const handleSelectPackage = (pkg: (typeof LAUNDRY_PACKAGES)[number]) => {
    setSelectedPackage(pkg.name);
    setValue("packageName", pkg.name);
    setValue("estimationDays", pkg.days);
  };

  const onInvalid = (formErrors: Record<string, { message?: string }>) => {
    console.warn("Validasi form gagal:", formErrors);
    const firstKey = Object.keys(formErrors)[0];
    const msg = formErrors[firstKey]?.message || "Silakan lengkapi data pelanggan terlebih dahulu.";
    toast({
      title: "Data Belum Lengkap",
      description: msg,
      variant: "destructive",
    });
  };

  const onSubmit = async (data: ClientOrderFormInput) => {
    // Validasi data pelanggan
    if (!data.customerName || data.customerName.trim().length === 0) {
      toast({
        title: "Nama Pelanggan Kosong",
        description: "Silakan masukkan nama pelanggan.",
        variant: "destructive",
      });
      return;
    }
    if (!data.customerWhatsapp || data.customerWhatsapp.trim().length < 10) {
      toast({
        title: "Nomor WhatsApp Tidak Valid",
        description: "Nomor WhatsApp minimal 10 digit angka.",
        variant: "destructive",
      });
      return;
    }

    // Validasi barang cucian
    if (items.length === 0) {
      toast({
        title: "Peringatan",
        description: "Minimal harus ada 1 barang cucian dalam nota.",
        variant: "destructive",
      });
      return;
    }

    for (let i = 0; i < items.length; i++) {
      const row = items[i];
      if (!row.itemTypeId) {
        toast({
          title: `Barang #${i + 1} belum dipilih`,
          description: "Silakan pilih jenis barang pada setiap baris.",
          variant: "destructive",
        });
        return;
      }

      const item = itemTypes.find((it) => it.id === row.itemTypeId);
      if (!item) continue;

      if (item.priceType === "PER_KG") {
        if (!row.serviceTypeId) {
          toast({
            title: `Layanan untuk ${item.name} belum dipilih`,
            description: "Pilih layanan Cuci, Setrika, atau Cuci + Setrika.",
            variant: "destructive",
          });
          return;
        }
        if (!row.weight || Number(row.weight) <= 0) {
          toast({
            title: `Berat untuk ${item.name} belum diisi`,
            description: "Masukkan berat pakaian kiloan (Kg).",
            variant: "destructive",
          });
          return;
        }
      } else {
        if (!row.quantity || Number(row.quantity) <= 0) {
          toast({
            title: `Jumlah untuk ${item.name} belum diisi`,
            description: "Masukkan jumlah satuan barang (pcs).",
            variant: "destructive",
          });
          return;
        }
      }
    }

    setLoading(true);
    try {
      const payload = {
        customerName: data.customerName.trim(),
        customerWhatsapp: data.customerWhatsapp.trim(),
        packageName: effectivePackageName,
        notes: data.notes || null,
        estimationDays: data.estimationDays,
        items: items.map((r) => ({
          itemTypeId: r.itemTypeId,
          serviceTypeId: r.serviceTypeId || null,
          weight: r.weight !== null && r.weight !== undefined ? Number(r.weight) : null,
          quantity: r.quantity !== null && r.quantity !== undefined ? Math.round(Number(r.quantity)) : null,
        })),
      };

      const res = await fetch("/api/laundry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        toast({
          title: "Order berhasil dibuat!",
          description: `Invoice: ${json.order.invoiceNumber} (${items.length} item)`,
          variant: "success" as "default",
        });

        if (json.waFallback) {
          toast({
            title: "Server WA Sibuk",
            description: "Pesan WA otomatis gagal. Klik di sini untuk kirim manual.",
            variant: "destructive",
            action: (
              <button
                onClick={() => window.open(json.waFallback, "_blank")}
                className="bg-white text-red-600 px-3 py-1 rounded text-xs font-semibold"
              >
                Kirim WA
              </button>
            ),
          });
        } else {
          toast({
            title: "Pesan Terkirim",
            description: "WA konfirmasi order otomatis dikirim ke pelanggan.",
          });
        }

        onSuccess();
      } else {
        const errorMsg =
          typeof json.error === "string"
            ? json.error
            : json.error?.message ||
              (Array.isArray(json.error?.formErrors) && json.error.formErrors[0]) ||
              "Gagal membuat order";
        toast({
          title: "Error",
          description: errorMsg,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Gagal submit order:", err);
      toast({
        title: "Kesalahan Jaringan",
        description: "Gagal terhubung ke server. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter layanan khusus pakaian (Cuci, Setrika, Cuci + Setrika)
  const pakaianServices = serviceTypes.filter(
    (s) => s.name !== "Cuci Satuan" && s.name !== "Satuan"
  );

  const satuanItems = itemTypes.filter((i) => i.priceType === "PER_UNIT");
  const kiloanItems = itemTypes.filter((i) => i.priceType === "PER_KG");

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="modal-content rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto animate-fade-in"
        style={{ scrollbarWidth: "thin" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between p-5 sticky top-0 bg-[#0f172a]/95 backdrop-blur z-20"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                boxShadow: "0 4px 14px rgba(99,102,241,0.4)",
              }}
            >
              <WashingMachine className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Tambah Order Baru (1 Nota)
              </h2>
              <p className="text-xs text-slate-400">
                Bisa gabungkan pakaian kiloan dan cuci satuan dalam 1 nota
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-all"
            style={{ background: "rgba(255,255,255,0.07)", color: "hsl(213,31%,60%)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "rgba(244,63,94,0.15)";
              (e.currentTarget as HTMLButtonElement).style.color = "#fb7185";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                "rgba(255,255,255,0.07)";
              (e.currentTarget as HTMLButtonElement).style.color =
                "hsl(213,31%,60%)";
            }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="p-5 space-y-4">
          {/* Section 1: Data Pelanggan */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <span>👤</span> Data Pelanggan
              </span>
            </div>

            {/* Cari Pelanggan */}
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748b]" />
                <input
                  type="text"
                  placeholder="Cari pelanggan lama (ketik nama / nomor WA)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => {
                    if (searchResults.length > 0) setShowDropdown(true);
                  }}
                  onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                  className="input-dark w-full pl-9 pr-3.5 py-2 text-xs"
                  autoComplete="off"
                />
                {isSearching && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400 animate-spin" />
                )}
              </div>

              {showDropdown && searchResults.length > 0 && (
                <div className="absolute z-30 w-full mt-1 bg-[#1e293b] border border-[#334155] rounded-xl shadow-2xl max-h-48 overflow-y-auto">
                  {searchResults.map((cust) => (
                    <button
                      key={cust.id}
                      type="button"
                      className="w-full text-left px-4 py-2 hover:bg-[#334155] transition-colors flex flex-col border-b border-white/5 last:border-0"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setValue("customerName", cust.name, { shouldValidate: true, shouldDirty: true });
                        setValue("customerWhatsapp", cust.whatsapp, { shouldValidate: true, shouldDirty: true });
                        setSearchQuery("");
                        setShowDropdown(false);
                      }}
                    >
                      <span className="text-white font-medium text-sm">
                        {cust.name}
                      </span>
                      <span className="text-[#94a3b8] text-xs font-mono">
                        {cust.whatsapp}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <FormGroup
                label="Nomor WhatsApp"
                required
                error={errors.customerWhatsapp?.message}
              >
                <div className="relative">
                  <input
                    {...register("customerWhatsapp")}
                    placeholder="contoh: 08123456789"
                    className="input-dark w-full px-3 py-2 text-sm pr-9"
                  />
                  {autoFillLoading && (
                    <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-indigo-400 animate-spin" />
                  )}
                </div>
              </FormGroup>

              <FormGroup
                label="Nama Pelanggan"
                required
                error={errors.customerName?.message}
              >
                <input
                  {...register("customerName")}
                  placeholder="Nama lengkap"
                  className="input-dark w-full px-3 py-2 text-sm"
                />
              </FormGroup>
            </div>
          </div>

          {/* Section 2: Pilihan Paket Durasi */}
          <div
            className="rounded-xl p-4 space-y-3"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Pilihan Paket Durasi
              </span>
              <span className="text-[11px] text-slate-400">
                {hasPakaian
                  ? "Pilih paket pengerjaan untuk pakaian kiloan"
                  : "Khusus untuk pakaian kiloan"}
              </span>
            </div>

            {!hasPakaian && (
              <div
                className="p-3 rounded-xl text-xs flex items-center gap-2.5"
                style={{
                  background: "rgba(245, 158, 11, 0.08)",
                  border: "1px solid rgba(245, 158, 11, 0.25)",
                  color: "#fcd34d",
                }}
              >
                <span className="text-base shrink-0">ℹ️</span>
                <span className="leading-relaxed">
                  <strong>Paket durasi hanya dapat dipilih untuk cucian pakaian.</strong> Karena nota ini hanya berisi item satuan (helm, sepatu, selimut, dll), pengerjaan menggunakan durasi standar (Reguler 3 Hari) tanpa tambahan biaya.
                </span>
              </div>
            )}

            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-2.5 ${!hasPakaian ? "opacity-40 pointer-events-none" : ""}`}>
              {LAUNDRY_PACKAGES.map((pkg) => {
                const isActive = (hasPakaian ? selectedPackage : "Reguler (3 Hari)") === pkg.name;
                const extraPriceLabel =
                  pkg.additionalPricePerKg > 0
                    ? `+${formatCurrency(pkg.additionalPricePerKg)} / Kg`
                    : "Tarif Normal (+Rp 0)";

                return (
                  <button
                    key={pkg.id}
                    type="button"
                    disabled={!hasPakaian}
                    onClick={() => handleSelectPackage(pkg)}
                    className="relative p-3 rounded-xl text-left transition-all flex flex-col justify-between"
                    style={{
                      background: isActive
                        ? "rgba(99, 102, 241, 0.15)"
                        : "rgba(255, 255, 255, 0.03)",
                      border: isActive
                        ? `1.5px solid ${pkg.color}`
                        : "1px solid rgba(255, 255, 255, 0.08)",
                      boxShadow: isActive ? `0 0 16px ${pkg.color}33` : "none",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs font-bold flex items-center gap-1"
                        style={{ color: isActive ? "#ffffff" : "#cbd5e1" }}
                      >
                        {pkg.badge}
                      </span>
                      {isActive && (
                        <CheckCircle2
                          className="w-4 h-4"
                          style={{ color: pkg.color }}
                        />
                      )}
                    </div>
                    <div className="mb-1.5">
                      <span
                        className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded"
                        style={{
                          background: pkg.additionalPricePerKg > 0 ? "rgba(245, 158, 11, 0.2)" : "rgba(16, 185, 129, 0.2)",
                          color: pkg.additionalPricePerKg > 0 ? "#fbbf24" : "#34d399",
                        }}
                      >
                        {extraPriceLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      {pkg.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {preview.finishDateStr && (
              <div
                className="flex items-center gap-2 p-2.5 rounded-xl text-xs"
                style={{
                  background: "rgba(16, 185, 129, 0.1)",
                  border: "1px solid rgba(16, 185, 129, 0.25)",
                  color: "#6ee7b7",
                }}
              >
                <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Estimasi Selesai:{" "}
                  <strong className="text-white">{preview.finishDateStr}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Section 3: Rincian Barang Cucian (Multi-Item) */}
          <div
            className="rounded-xl p-4 space-y-3.5"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4" /> Rincian Barang Cucian ({items.length} Item)
                </span>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Gabungkan item satuan (helm, sepatu, selimut) &amp; pakaian kiloan
                </p>
              </div>

              <button
                type="button"
                onClick={addItemRow}
                className="btn-primary text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-md shadow-indigo-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Barang
              </button>
            </div>

            {/* List of Item Rows */}
            <div className="space-y-3">
              {items.map((row, index) => {
                const currentItem = itemTypes.find((i) => i.id === row.itemTypeId);
                const isSatuan = currentItem?.priceType === "PER_UNIT";
                const isKiloan = currentItem?.priceType === "PER_KG";

                return (
                  <div
                    key={row.rowId}
                    className="rounded-xl p-3.5 transition-all space-y-2.5 relative"
                    style={{
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                    }}
                  >
                    {/* Header baris item */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center">
                          {index + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-300">
                          {currentItem ? currentItem.name : "Pilih Barang..."}
                        </span>
                        {isSatuan && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            🏷️ Satuan
                          </span>
                        )}
                        {isKiloan && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                            🧺 Kiloan
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItemRow(row.rowId)}
                        className="p-1 rounded-lg text-rose-400 hover:bg-rose-500/20 transition-all"
                        title={items.length > 1 ? "Hapus barang ini" : "Kosongkan/Reset barang ini"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Inputs row */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      {/* 1. Pilih Barang */}
                      <div className={isKiloan ? "sm:col-span-5" : "sm:col-span-7"}>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                          Jenis Barang
                        </label>
                        <select
                          value={row.itemTypeId}
                          onChange={(e) =>
                            updateItemRow(row.rowId, { itemTypeId: e.target.value })
                          }
                          className="input-dark w-full px-2.5 py-1.5 text-xs font-medium"
                        >
                          <option value="">-- Pilih Barang --</option>
                          {satuanItems.length > 0 && (
                            <optgroup label="🏷️ CUCI SATUAN (Helm, Sepatu, Jas, Boneka, Selimut)">
                              {satuanItems.map((it) => (
                                <option key={it.id} value={it.id}>
                                  {it.name} — {formatCurrency(it.price)} / pcs
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {kiloanItems.length > 0 && (
                            <optgroup label="🧺 PAKAIAN (Kiloan)">
                              {kiloanItems.map((it) => {
                                const isPakaian = it.name.toLowerCase().includes("pakaian");
                                return (
                                  <option key={it.id} value={it.id}>
                                    {isPakaian || it.price === 0 ? it.name : `${it.name} — ${formatCurrency(it.price)} / Kg`}
                                  </option>
                                );
                              })}
                            </optgroup>
                          )}
                        </select>
                      </div>

                      {/* 2. Layanan (Hanya jika Kiloan) */}
                      {isKiloan && (
                        <div className="sm:col-span-4">
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            Layanan Pakaian
                          </label>
                          <select
                            value={row.serviceTypeId}
                            onChange={(e) =>
                              updateItemRow(row.rowId, { serviceTypeId: e.target.value })
                            }
                            className="input-dark w-full px-2.5 py-1.5 text-xs font-medium"
                          >
                            <option value="">-- Pilih Layanan --</option>
                            {pakaianServices.map((svc) => {
                              const basePrice =
                                svc.price && svc.price > 0
                                  ? svc.price
                                  : getClothesServiceBasePrice(svc.name);
                              return (
                                <option key={svc.id} value={svc.id}>
                                  {svc.name} — {formatCurrency(basePrice)} / Kg
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      )}

                      {/* Info Layanan Otomatis Jika Satuan */}
                      {isSatuan && (
                        <div className="sm:col-span-2 hidden sm:block">
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            Treatment
                          </label>
                          <div className="px-2 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-bold text-indigo-300 text-center">
                            Cuci Satuan
                          </div>
                        </div>
                      )}

                      {/* 3. Berat / Qty */}
                      <div className={isKiloan ? "sm:col-span-3" : "sm:col-span-3"}>
                        <label className="block text-[11px] font-medium text-slate-400 mb-1">
                          {isKiloan ? "Berat (Kg)" : "Jumlah (pcs)"}
                        </label>
                        {isKiloan ? (
                          <input
                            type="number"
                            step="0.01"
                            min="0.1"
                            placeholder="cth: 2.5"
                            value={row.weight ?? ""}
                            onChange={(e) =>
                              updateItemRow(row.rowId, {
                                weight: e.target.value ? parseFloat(e.target.value) : null,
                              })
                            }
                            className="input-dark w-full px-2.5 py-1.5 text-xs"
                          />
                        ) : (
                          <input
                            type="number"
                            step="1"
                            min="1"
                            placeholder="cth: 1"
                            value={row.quantity ?? 1}
                            onChange={(e) =>
                              updateItemRow(row.rowId, {
                                quantity: e.target.value ? parseInt(e.target.value, 10) : 1,
                              })
                            }
                            className="input-dark w-full px-2.5 py-1.5 text-xs"
                          />
                        )}
                      </div>
                    </div>

                    {/* Subtotal baris ini */}
                    {currentItem && (() => {
                      const service = serviceTypes.find((s) => s.id === row.serviceTypeId);
                      const isPakaian = currentItem.priceType === "PER_KG" || currentItem.name.toLowerCase().includes("pakaian");
                      const unitPrice = calculateEffectiveUnitPrice({
                        priceType: currentItem.priceType,
                        itemPrice: currentItem.price,
                        serviceName: service?.name,
                        servicePrice: service?.price,
                        packageName: effectivePackageName,
                        isPakaian,
                      });
                      const rowSubtotal = calculateTotalPrice(
                        currentItem.priceType,
                        unitPrice,
                        row.weight,
                        row.quantity
                      );
                      const basePrice = isPakaian
                        ? (service?.price && service.price > 0 ? service.price : getClothesServiceBasePrice(service?.name))
                        : currentItem.price;
                      const surcharge = isPakaian ? getPackageSurcharge(effectivePackageName) : 0;

                      return (
                        <div className="flex justify-between items-center pt-1.5 border-t border-white/5 text-xs">
                          <span className="text-slate-400 text-[11px]">
                            Subtotal:{" "}
                            <span className="font-mono text-slate-300">
                              {isKiloan ? (
                                <>
                                  {row.weight || 0} Kg × {formatCurrency(unitPrice)}/Kg
                                  {surcharge > 0 && (
                                    <span className="text-amber-400 ml-1">
                                      ({formatCurrency(basePrice)} + {effectivePackageName.split(" ")[0]} {formatCurrency(surcharge)})
                                    </span>
                                  )}
                                </>
                              ) : (
                                `${row.quantity || 0} pcs × ${formatCurrency(currentItem.price)}`
                              )}
                            </span>
                          </span>
                          <span className="font-bold font-mono text-indigo-300">
                            {formatCurrency(rowSubtotal)}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>

            {/* Tombol Tambah Barang Bawah */}
            <button
              type="button"
              onClick={addItemRow}
              className="w-full py-2.5 rounded-xl border border-dashed border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/10 transition-all text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              + Tambah Barang Lain dalam Nota Ini
            </button>
          </div>

          {/* Catatan */}
          <FormGroup label="Catatan Tambahan (opsional)">
            <textarea
              {...register("notes")}
              rows={2}
              placeholder="Contoh: sepatu jangan disikat kasar, noda di kerah kemeja, dll."
              className="input-dark w-full px-3 py-2 text-xs resize-none"
            />
          </FormGroup>

          {/* Total Preview Breakdown */}
          {preview.total > 0 && (
            <div
              className="rounded-xl p-4 animate-fade-in"
              style={{
                background:
                  "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))",
                border: "1px solid rgba(99,102,241,0.3)",
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Calculator className="w-5 h-5 text-indigo-400" />
                  <div>
                    <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold block">
                      Total Biaya Nota
                    </span>
                    <span className="text-xs text-slate-400">
                      Gabungan {items.length} item cucian
                    </span>
                  </div>
                </div>
                <span className="text-2xl font-extrabold text-white">
                  {formatCurrency(preview.total)}
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-70 shadow-lg shadow-indigo-500/25"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Menyimpan Order..." : "Simpan Order (1 Nota)"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormGroup({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        className="block text-xs font-semibold mb-1"
        style={{ color: "hsl(213,31%,78%)" }}
      >
        {label} {required && <span className="text-rose-400">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  );
}
