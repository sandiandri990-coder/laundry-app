"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Loader2, X, Package } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

interface ItemType {
  id: string;
  name: string;
  priceType: "PER_KG" | "PER_UNIT";
  price: number;
}

const ITEM_GRADIENTS = [
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "linear-gradient(135deg, #3b82f6, #6366f1)",
  "linear-gradient(135deg, #10b981, #059669)",
  "linear-gradient(135deg, #f97316, #ea580c)",
  "linear-gradient(135deg, #f59e0b, #d97706)",
  "linear-gradient(135deg, #06b6d4, #0891b2)",
];

export default function JenisBarangPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<ItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<ItemType | null>(null);
  const [formData, setFormData] = useState({ name: "", priceType: "PER_KG", price: "" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/jenis-barang");
      if (!res.ok) throw new Error("Gagal mengambil jenis barang");
      const data = await res.json();
      setItems(data.itemTypes || []);
    } catch {
      toast({ title: "Error", description: "Gagal memuat jenis barang", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openAdd = () => {
    setEditItem(null);
    setFormData({ name: "", priceType: "PER_KG", price: "" });
    setShowModal(true);
  };

  const openEdit = (item: ItemType) => {
    setEditItem(item);
    setFormData({ name: item.name, priceType: item.priceType, price: String(item.price) });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.price) {
      toast({ title: "Error", description: "Nama dan harga wajib diisi", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const payload = { name: formData.name, priceType: formData.priceType, price: parseFloat(formData.price) };
      const url = editItem ? `/api/jenis-barang/${editItem.id}` : "/api/jenis-barang";
      const method = editItem ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (res.ok) {
        toast({ title: "Berhasil", description: editItem ? "Data diperbarui" : "Jenis barang ditambahkan", variant: "success" as "default" });
        setShowModal(false);
        fetchItems();
      } else {
        toast({ title: "Error", description: "Gagal menyimpan data", variant: "destructive" });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name?: string) => {
    if (!confirm(`Yakin ingin menghapus jenis barang "${name || ""}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/jenis-barang/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        toast({
          title: "Berhasil Dihapus",
          description: `Jenis barang ${name ? `"${name}"` : ""} berhasil dihapus`,
          variant: "success" as "default",
        });
        setItems((prev) => prev.filter((item) => item.id !== id));
        fetchItems();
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
        description: "Terjadi kesalahan jaringan saat menghapus barang",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Jenis Barang &amp; Harga</h2>
          <p className="text-sm mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>Kelola kategori barang dan harga laundry</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold">
          <Plus className="w-4 h-4" />
          Tambah
        </button>
      </div>

      {/* Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="skeleton h-10 w-10 rounded-xl mb-4" />
                <div className="skeleton h-4 w-24 rounded mb-2" />
                <div className="skeleton h-4 w-16 rounded mb-3" />
                <div className="skeleton h-6 w-20 rounded" />
              </div>
            ))
          : items.length === 0 ? (
              <div className="col-span-full py-20 flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
                  <Package className="w-8 h-8 text-indigo-400" />
                </div>
                <p className="text-sm text-slate-400">Belum ada jenis barang</p>
                <button onClick={openAdd} className="btn-primary px-4 py-2 rounded-xl text-sm font-semibold">Tambah Sekarang</button>
              </div>
            ) : items.map((item, idx) => {
              const grad = ITEM_GRADIENTS[idx % ITEM_GRADIENTS.length];
              return (
                <div
                  key={item.id}
                  className="stat-card rounded-2xl p-5 relative overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(99,102,241,0.3)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.07)"; }}
                >
                  {/* bg glow */}
                  <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-15 blur-xl pointer-events-none" style={{ background: grad }} />

                  <div className="flex items-start justify-between mb-4 relative">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center"
                      style={{ background: grad, boxShadow: "0 4px 14px rgba(0,0,0,0.3)" }}
                    >
                      <Package className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg transition-all"
                        style={{ background: "rgba(99,102,241,0.1)", color: "#a5b4fc" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.25)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.1)"; }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.name)}
                        disabled={deletingId === item.id}
                        className="p-1.5 rounded-lg transition-all"
                        style={{ background: "rgba(244,63,94,0.1)", color: "#fb7185" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,63,94,0.25)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,63,94,0.1)"; }}
                        title={`Hapus ${item.name}`}
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="font-bold text-white text-sm mb-1 relative">{item.name}</h3>
                  <p className="text-xs mb-3 relative" style={{ color: "hsl(215,20%,50%)" }}>
                    {item.priceType === "PER_KG" ? "Per Kilogram (Kiloan)" : "Per Satuan"}
                  </p>
                  {item.name.toLowerCase().includes("pakaian") ? (
                    <div className="relative">
                      <p className="text-sm font-bold text-indigo-300">
                        Sesuai Tarif Layanan
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Cuci, Setrika, Cuci+Setrika
                      </p>
                    </div>
                  ) : (
                    <p className="text-xl font-extrabold relative" style={{ color: "#a5b4fc" }}>
                      {formatCurrency(item.price)}
                      <span className="text-xs font-normal ml-1" style={{ color: "hsl(215,20%,50%)" }}>
                        {item.priceType === "PER_KG" ? "/Kg" : "/pcs"}
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="modal-content rounded-2xl w-full max-w-sm animate-fade-in">
            <div className="flex items-center justify-between p-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <h2 className="text-lg font-bold text-white">{editItem ? "Edit Jenis Barang" : "Tambah Jenis Barang"}</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg transition-all"
                style={{ background: "rgba(255,255,255,0.07)", color: "hsl(213,31%,60%)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.12)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.07)"; }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: "hsl(213,31%,75%)" }}>Nama Barang</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="contoh: Pakaian"
                  className="input-dark w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: "hsl(213,31%,75%)" }}>Tipe Harga</label>
                <select
                  value={formData.priceType}
                  onChange={(e) => setFormData({ ...formData, priceType: e.target.value as "PER_KG" | "PER_UNIT" })}
                  className="input-dark w-full px-3.5 py-2.5 text-sm"
                >
                  <option value="PER_UNIT">Per Satuan (Pcs) — Treatment khusus (Helm, Sepatu, Jas, Boneka, Selimut, dll)</option>
                  <option value="PER_KG">Per Kilogram (Kg) — Pakaian kiloan (dengan opsi Cuci / Setrika / Cuci + Setrika)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: "hsl(213,31%,75%)" }}>
                  Harga (Rp) {formData.priceType === "PER_KG" ? "per Kg" : "per pcs"}
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="contoh: 5000"
                  min="0"
                  className="input-dark w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowModal(false)}
                  className="btn-ghost flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold"
                >
                  Batal
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn-primary flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
