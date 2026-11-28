"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Tag,
  Clock,
  Sparkles,
  Zap,
  Package,
  WashingMachine,
  Calculator,
  Pencil,
  Loader2,
  X,
  Trash2,
  Plus,
} from "lucide-react";
import { formatCurrency, LAUNDRY_PACKAGES } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import Link from "next/link";

interface ServiceType {
  id: string;
  name: string;
  price: number;
}

interface ItemType {
  id: string;
  name: string;
  priceType: "PER_KG" | "PER_UNIT";
  price: number;
}

export default function HargaPage() {
  const { toast } = useToast();
  const [services, setServices] = useState<ServiceType[]>([]);
  const [items, setItems] = useState<ItemType[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Service Price Modal State
  const [editService, setEditService] = useState<ServiceType | null>(null);
  const [editPrice, setEditPrice] = useState<string>("");
  const [savingService, setSavingService] = useState(false);

  // Edit & Delete Satuan Item State
  const [editSatuan, setEditSatuan] = useState<ItemType | null>(null);
  const [editSatuanPrice, setEditSatuanPrice] = useState<string>("");
  const [savingSatuan, setSavingSatuan] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);

  // Add Item Modal State
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [addingItem, setAddingItem] = useState(false);

  // Simulator State
  const [simServiceId, setSimServiceId] = useState<string>("");
  const [simWeight, setSimWeight] = useState<number>(3);
  const [simPackage, setSimPackage] = useState<string>("Express (24 Jam)");
  const [simSatuanId, setSimSatuanId] = useState<string>("");
  const [simSatuanQty, setSimSatuanQty] = useState<number>(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [resSvc, resItems] = await Promise.all([
        fetch("/api/jenis-layanan").then((r) => {
          if (!r.ok) throw new Error("Gagal mengambil data layanan");
          return r.json();
        }),
        fetch("/api/jenis-barang").then((r) => {
          if (!r.ok) throw new Error("Gagal mengambil data barang");
          return r.json();
        }),
      ]);
      const svcs = (resSvc.serviceTypes || []).filter(
        (s: ServiceType) => s.name !== "Cuci Satuan" && s.name !== "Satuan"
      );
      setServices(svcs);
      if (svcs.length > 0) {
        setSimServiceId((prev) => prev || svcs[0].id);
      }

      const allItems: ItemType[] = resItems.itemTypes || [];
      setItems(allItems);
      const firstSatuan = allItems.find((i) => i.priceType === "PER_UNIT");
      if (firstSatuan) {
        setSimSatuanId((prev) => prev || firstSatuan.id);
      }
    } catch {
      toast({ title: "Error", description: "Gagal memuat data harga", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenEditService = (svc: ServiceType) => {
    setEditService(svc);
    setEditPrice(String(svc.price));
  };

  const handleSaveServicePrice = async () => {
    if (!editService) return;
    setSavingService(true);
    try {
      const res = await fetch("/api/jenis-layanan", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editService.id,
          price: parseFloat(editPrice) || 0,
        }),
      });

      if (res.ok) {
        toast({
          title: "Berhasil!",
          description: `Tarif ${editService.name} diperbarui menjadi ${formatCurrency(
            parseFloat(editPrice) || 0
          )} / Kg`,
          variant: "success" as "default",
        });
        setEditService(null);
        fetchData();
      } else {
        toast({
          title: "Gagal",
          description: "Gagal memperbarui tarif layanan",
          variant: "destructive",
        });
      }
    } finally {
      setSavingService(false);
    }
  };

  const handleOpenEditSatuan = (item: ItemType) => {
    setEditSatuan(item);
    setEditSatuanPrice(String(item.price));
  };

  const handleSaveSatuanPrice = async () => {
    if (!editSatuan) return;
    setSavingSatuan(true);
    try {
      const res = await fetch(`/api/jenis-barang/${editSatuan.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editSatuan.name,
          priceType: editSatuan.priceType,
          price: parseFloat(editSatuanPrice) || 0,
        }),
      });

      if (res.ok) {
        toast({
          title: "Berhasil!",
          description: `Tarif ${editSatuan.name} diperbarui menjadi ${formatCurrency(
            parseFloat(editSatuanPrice) || 0
          )} / pcs`,
          variant: "success" as "default",
        });
        setEditSatuan(null);
        fetchData();
      } else {
        toast({
          title: "Gagal",
          description: "Gagal memperbarui tarif barang",
          variant: "destructive",
        });
      }
    } finally {
      setSavingSatuan(false);
    }
  };

  const handleDeleteItem = async (id: string, name: string) => {
    if (!confirm(`Yakin ingin menghapus jenis barang "${name}"?`)) return;
    setDeletingItemId(id);
    try {
      const res = await fetch(`/api/jenis-barang/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        toast({
          title: "Berhasil Dihapus",
          description: `Barang "${name}" berhasil dihapus`,
          variant: "success" as "default",
        });
        setItems((prev) => prev.filter((it) => it.id !== id));
        fetchData();
      } else {
        toast({
          title: "Gagal Menghapus",
          description: json.error || "Gagal menghapus jenis barang",
          variant: "destructive",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Terjadi kesalahan jaringan",
        variant: "destructive",
      });
    } finally {
      setDeletingItemId(null);
    }
  };

  const handleAddNewItem = async () => {
    if (!newItemName || !newItemPrice) {
      toast({
        title: "Perhatian",
        description: "Nama barang dan harga wajib diisi",
        variant: "destructive",
      });
      return;
    }
    setAddingItem(true);
    try {
      const res = await fetch("/api/jenis-barang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newItemName,
          priceType: "PER_UNIT",
          price: parseFloat(newItemPrice) || 0,
        }),
      });

      if (res.ok) {
        toast({
          title: "Berhasil Ditambahkan",
          description: `Barang "${newItemName}" berhasil ditambahkan`,
          variant: "success" as "default",
        });
        setShowAddItemModal(false);
        setNewItemName("");
        setNewItemPrice("");
        fetchData();
      } else {
        const json = await res.json().catch(() => ({}));
        toast({
          title: "Gagal",
          description: json.error?.name?._errors?.[0] || "Gagal menambahkan barang",
          variant: "destructive",
        });
      }
    } finally {
      setAddingItem(false);
    }
  };

  // Hitung simulasi
  const currentSimService = services.find((s) => s.id === simServiceId);
  const currentSimPackage = LAUNDRY_PACKAGES.find((p) => p.name === simPackage);
  const currentSimSatuan = items.find((i) => i.id === simSatuanId);

  const basePakaianRate = currentSimService?.price || 5000;
  const packageSurchargeRate = currentSimPackage?.additionalPricePerKg || 0;
  const effectivePakaianRate = basePakaianRate + packageSurchargeRate;
  const subtotalPakaian = effectivePakaianRate * (simWeight || 0);

  const satuanRate = currentSimSatuan?.price || 0;
  const subtotalSatuan = satuanRate * (simSatuanQty || 0);
  const totalSimulasi = subtotalPakaian + subtotalSatuan;

  const satuanItems = items.filter((i) => i.priceType === "PER_UNIT");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-400" />
            Daftar Tarif &amp; Paket Layanan
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Tarif resmi pakaian per kg, biaya tambahan paket pengerjaan, dan harga cuci satuan
          </p>
        </div>

        <Link
          href="/jenis-barang"
          className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold self-start sm:self-auto"
        >
          <Package className="w-4 h-4" />
          Kelola Jenis Barang Satuan
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-16">
          <Loader2 className="w-7 h-7 text-indigo-400 animate-spin" />
        </div>
      ) : (
        <>
          {/* Section 1 & 2: Grid Tarif Layanan Pakaian & Durasi Paket */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* CARD 1: Tarif Layanan Pakaian (Per Kg) */}
            <div
              className="rounded-2xl p-5 space-y-4"
              style={{
                background: "rgba(15, 23, 42, 0.65)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                backdropFilter: "blur(12px)",
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(99, 102, 241, 0.15)", color: "#818cf8" }}
                  >
                    <WashingMachine className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Tarif Layanan Pakaian</h3>
                    <p className="text-xs text-slate-400">Harga dasar per kilogram (Kg)</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  Per Kg
                </span>
              </div>

              <div className="space-y-2.5">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="flex items-center justify-between p-3.5 rounded-xl transition-all"
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                    }}
                  >
                    <div>
                      <span className="text-sm font-semibold text-slate-200 block">
                        {svc.name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {svc.name === "Cuci"
                          ? "Pencucian bersih & wangi"
                          : svc.name === "Setrika"
                          ? "Setrika rapi & wangi"
                          : "Cuci bersih, setrika rapi & lipat"}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-base font-extrabold font-mono text-emerald-400">
                        {formatCurrency(svc.price)}
                        <span className="text-xs text-slate-400 font-normal"> / Kg</span>
                      </span>
                      <button
                        onClick={() => handleOpenEditService(svc)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                        title="Ubah tarif"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CARD 2: Biaya Tambahan Paket Pengerjaan (Khusus Pakaian) */}
            <div
              className="rounded-2xl p-5 space-y-4"
              style={{
                background: "rgba(15, 23, 42, 0.65)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                backdropFilter: "blur(12px)",
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: "rgba(245, 158, 11, 0.15)", color: "#fbbf24" }}
                  >
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Paket Durasi Pengerjaan
                    </h3>
                    <p className="text-xs text-slate-400">
                      Biaya tambahan per kg (khusus pakaian kiloan)
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  Khusus Pakaian
                </span>
              </div>

              <div className="space-y-2.5">
                {LAUNDRY_PACKAGES.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex items-center justify-between p-3.5 rounded-xl"
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-white">{pkg.badge}</span>
                      </div>
                      <span className="text-xs text-slate-400">{pkg.description}</span>
                    </div>

                    <div className="text-right">
                      <span
                        className="text-sm font-extrabold font-mono block"
                        style={{ color: pkg.additionalPricePerKg > 0 ? pkg.color : "#34d399" }}
                      >
                        {pkg.additionalPricePerKg > 0
                          ? `+${formatCurrency(pkg.additionalPricePerKg)} / Kg`
                          : "Normal (+Rp 0)"}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {pkg.durationLabel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="p-3 rounded-xl text-xs flex items-center gap-2 text-slate-300"
                style={{
                  background: "rgba(99, 102, 241, 0.08)",
                  border: "1px solid rgba(99, 102, 241, 0.2)",
                }}
              >
                <Zap className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>
                  <strong>Aturan Sistem:</strong> Durasi paket Instan (+3rb) &amp; Express (+1rb) hanya dapat dipilih dan menambahkan biaya pada cucian pakaian. Item satuan tidak dikenakan surcharge paket.
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Tabel Matriks Tarif Lengkap (Layanan + Paket) */}
          <div
            className="rounded-2xl p-5 space-y-4"
            style={{
              background: "rgba(15, 23, 42, 0.65)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Matriks Total Tarif Pakaian per Kg
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Kombinasi tarif layanan pakaian + biaya paket durasi
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-semibold">
                    <th className="py-2.5 px-3">Layanan Pakaian</th>
                    <th className="py-2.5 px-3">Tarif Dasar</th>
                    <th className="py-2.5 px-3 text-emerald-400">📦 Reguler (+0)</th>
                    <th className="py-2.5 px-3 text-indigo-400">🚀 Express (+1.000)</th>
                    <th className="py-2.5 px-3 text-amber-400">⚡ Instan (+3.000)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {services.map((svc) => (
                    <tr key={svc.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-3 font-bold text-white text-sm">{svc.name}</td>
                      <td className="py-3 px-3 font-mono text-slate-300">
                        {formatCurrency(svc.price)} / Kg
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-400">
                        {formatCurrency(svc.price + 0)} / Kg
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-indigo-300">
                        {formatCurrency(svc.price + 1000)} / Kg
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-amber-300">
                        {formatCurrency(svc.price + 3000)} / Kg
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 4: Cuci Satuan (Helm, Sepatu, Jas, dll.) & Simulator Nota */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* CARD Cuci Satuan */}
            <div
              className="rounded-2xl p-5 space-y-4"
              style={{
                background: "rgba(15, 23, 42, 0.65)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Package className="w-4 h-4 text-emerald-400" />
                    Tarif Cuci Satuan
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Item satuan langsung cuci sesuai tarif per pcs
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAddItemModal(true)}
                    className="btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah
                  </button>
                  <Link
                    href="/jenis-barang"
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    Kelola &rarr;
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {satuanItems.map((it) => (
                  <div
                    key={it.id}
                    className="p-3 rounded-xl space-y-1.5 transition-all group"
                    style={{
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.06)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-xs font-semibold text-slate-200 block truncate" title={it.name}>
                        {it.name}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleOpenEditSatuan(it)}
                          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                          title={`Ubah harga ${it.name}`}
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(it.id, it.name)}
                          disabled={deletingItemId === it.id}
                          className="p-1 rounded text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 transition-all"
                          title={`Hapus ${it.name}`}
                        >
                          {deletingItemId === it.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Trash2 className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-sm font-extrabold font-mono text-emerald-400 block">
                        {formatCurrency(it.price)}
                      </span>
                      <span className="text-[10px] text-slate-400 block">per pcs</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CARD Kalkulator Simulasi Nota Gabungan */}
            <div
              className="rounded-2xl p-5 space-y-4"
              style={{
                background: "linear-gradient(135deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))",
                border: "1px solid rgba(99, 102, 241, 0.3)",
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-indigo-400" />
                  Simulasi Hitung Nota Gabungan
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300">
                  Live Preview
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {/* 1. Pakaian */}
                <div
                  className="p-3 rounded-xl space-y-2"
                  style={{ background: "rgba(255, 255, 255, 0.03)" }}
                >
                  <span className="font-bold text-slate-300 block">🧺 Cucian Pakaian:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Layanan</label>
                      <select
                        value={simServiceId}
                        onChange={(e) => setSimServiceId(e.target.value)}
                        className="input-dark w-full px-2 py-1 text-xs"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({formatCurrency(s.price)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Paket Durasi</label>
                      <select
                        value={simPackage}
                        onChange={(e) => setSimPackage(e.target.value)}
                        className="input-dark w-full px-2 py-1 text-xs"
                      >
                        {LAUNDRY_PACKAGES.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Berat (Kg)</label>
                      <input
                        type="number"
                        min="0.5"
                        step="0.5"
                        value={simWeight}
                        onChange={(e) => setSimWeight(parseFloat(e.target.value) || 0)}
                        className="input-dark w-full px-2 py-1 text-xs"
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 flex justify-between pt-1">
                    <span>
                      Tarif per Kg: {formatCurrency(effectivePakaianRate)} ({formatCurrency(basePakaianRate)} + {formatCurrency(packageSurchargeRate)})
                    </span>
                    <strong className="text-white font-mono">{formatCurrency(subtotalPakaian)}</strong>
                  </div>
                </div>

                {/* 2. Item Satuan */}
                <div
                  className="p-3 rounded-xl space-y-2"
                  style={{ background: "rgba(255, 255, 255, 0.03)" }}
                >
                  <span className="font-bold text-slate-300 block">🏷️ Cucian Satuan:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Pilih Item</label>
                      <select
                        value={simSatuanId}
                        onChange={(e) => setSimSatuanId(e.target.value)}
                        className="input-dark w-full px-2 py-1 text-xs"
                      >
                        {satuanItems.map((it) => (
                          <option key={it.id} value={it.id}>
                            {it.name} ({formatCurrency(it.price)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">Jumlah (pcs)</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={simSatuanQty}
                        onChange={(e) => setSimSatuanQty(parseInt(e.target.value, 10) || 1)}
                        className="input-dark w-full px-2 py-1 text-xs"
                      />
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 flex justify-between pt-1">
                    <span>
                      {simSatuanQty} pcs × {formatCurrency(satuanRate)} (tanpa tambahan paket)
                    </span>
                    <strong className="text-white font-mono">{formatCurrency(subtotalSatuan)}</strong>
                  </div>
                </div>

                {/* Total Nota Simulasi */}
                <div
                  className="p-3 rounded-xl flex items-center justify-between"
                  style={{
                    background: "rgba(99, 102, 241, 0.2)",
                    border: "1px solid rgba(99, 102, 241, 0.35)",
                  }}
                >
                  <div>
                    <span className="text-[10px] uppercase font-bold text-indigo-300 block">
                      Total 1 Nota Gabungan
                    </span>
                    <span className="text-xs text-slate-300">
                      Pakaian ({simWeight} Kg) + {currentSimSatuan?.name} ({simSatuanQty} pcs)
                    </span>
                  </div>
                  <span className="text-xl font-extrabold text-white font-mono">
                    {formatCurrency(totalSimulasi)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal Edit Tarif Layanan */}
      {editService && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="modal-content rounded-2xl w-full max-w-sm p-5 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Ubah Tarif: {editService.name}
              </h3>
              <button
                onClick={() => setEditService(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Tarif per Kilogram (Rp)
                </label>
                <input
                  type="number"
                  min="500"
                  step="500"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="input-dark w-full px-3 py-2 text-sm font-mono"
                  placeholder="Contoh: 5000"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditService(null)}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/5"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingService}
                onClick={handleSaveServicePrice}
                className="btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                {savingService && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Simpan Tarif
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Tarif Barang Satuan */}
      {editSatuan && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="modal-content rounded-2xl w-full max-w-sm p-5 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Ubah Tarif: {editSatuan.name}
              </h3>
              <button
                onClick={() => setEditSatuan(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Tarif Satuan per Pcs (Rp)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={editSatuanPrice}
                  onChange={(e) => setEditSatuanPrice(e.target.value)}
                  className="input-dark w-full px-3 py-2 text-sm font-mono"
                  placeholder="Contoh: 15000"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditSatuan(null)}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/5"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={savingSatuan}
                onClick={handleSaveSatuanPrice}
                className="btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                {savingSatuan && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Simpan Tarif
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Barang Satuan Baru */}
      {showAddItemModal && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="modal-content rounded-2xl w-full max-w-sm p-5 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-indigo-400" />
                Tambah Barang Satuan
              </h3>
              <button
                onClick={() => setShowAddItemModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Nama Barang
                </label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="input-dark w-full px-3 py-2 text-sm"
                  placeholder="Contoh: Helm, Karpet, Gordyn"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Tarif Satuan (Rp / pcs)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  className="input-dark w-full px-3 py-2 text-sm font-mono"
                  placeholder="Contoh: 20000"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddItemModal(false)}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/5"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={addingItem}
                onClick={handleAddNewItem}
                className="btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                {addingItem && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Tambah Barang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
