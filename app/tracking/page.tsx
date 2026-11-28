"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, WashingMachine, Loader2, CheckCircle, Clock, RefreshCw, User } from "lucide-react";
import { formatCurrency, formatDate, formatFinishDate } from "@/lib/utils";

interface OrderItem {
  id: string;
  weight?: number | null;
  quantity?: number | null;
  price: number;
  totalPrice: number;
  itemType?: { name: string; priceType: string } | null;
  serviceType?: { name: string } | null;
}

interface Order {
  id: string;
  invoiceNumber: string;
  customer: { name: string; whatsapp: string };
  serviceType?: { name: string } | null;
  itemType?: { name: string; priceType: string } | null;
  items?: OrderItem[];
  packageName?: string | null;
  weight?: number | null;
  quantity?: number | null;
  totalPrice: number;
  notes?: string | null;
  estimationDays: number;
  entryDate: string;
  finishDate: string;
  status: string;
}

const STATUS_CONFIG = {
  ANTRIAN: {
    step: 1,
    icon: Clock,
    label: "Antrian",
    bg: "rgba(245,158,11,0.15)",
    border: "rgba(245,158,11,0.35)",
    text: "#fbbf24",
    glow: "rgba(245,158,11,0.2)",
    emoji: "⏳",
  },
  SEDANG_DICUCI: {
    step: 2,
    icon: WashingMachine,
    label: "Sedang Dicuci",
    bg: "rgba(99,102,241,0.15)",
    border: "rgba(99,102,241,0.35)",
    text: "#a5b4fc",
    glow: "rgba(99,102,241,0.2)",
    emoji: "🫧",
  },
  SIAP_DIAMBIL: {
    step: 3,
    icon: CheckCircle,
    label: "Siap Diambil",
    bg: "rgba(16,185,129,0.15)",
    border: "rgba(16,185,129,0.35)",
    text: "#6ee7b7",
    glow: "rgba(16,185,129,0.2)",
    emoji: "✅",
  },
};

export default function TrackingPage() {
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [settings, setSettings] = useState<{ laundryName?: string; address?: string } | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>("SEMUA");

  const fetchOrders = useCallback(async (searchQuery: string = "") => {
    setLoading(true);
    setError("");
    try {
      const url = searchQuery 
        ? `/api/tracking?query=${encodeURIComponent(searchQuery.trim())}` 
        : `/api/tracking`;
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data.orders || []);
    } catch {
      setError("Terjadi kesalahan saat memuat data. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/pengaturan")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings))
      .catch((err) => console.error("Error loading settings:", err));
    fetchOrders();
  }, [fetchOrders]);

  // Handle search parameter from URL if provided (e.g. from WA link with query)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q") || params.get("query") || "";
      if (q) {
        setQuery(q);
        fetchOrders(q);
      }
    }
  }, [fetchOrders]);

  const handleSearch = () => {
    fetchOrders(query);
  };

  // Filter local by status
  const filteredOrders = selectedStatus === "SEMUA"
    ? orders
    : orders.filter((o) => o.status === selectedStatus);

  return (
    <div
      className="min-h-screen relative overflow-x-hidden flex flex-col"
      style={{ background: "linear-gradient(135deg, hsl(222,47%,4%) 0%, hsl(238,47%,7%) 50%, hsl(222,47%,4%) 100%)" }}
    >
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none fixed">
        <div
          className="absolute -top-32 -right-32 w-[32rem] h-[32rem] rounded-full opacity-20 blur-3xl animate-blob"
          style={{ background: "radial-gradient(circle, #6366f1, #8b5cf6)" }}
        />
        <div
          className="absolute top-1/2 -left-32 w-[32rem] h-[32rem] rounded-full opacity-15 blur-3xl animate-blob animation-delay-2000"
          style={{ background: "radial-gradient(circle, #3b82f6, #10b981)" }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-[32rem] h-[32rem] rounded-full opacity-15 blur-3xl animate-blob animation-delay-4000"
          style={{ background: "radial-gradient(circle, #f59e0b, #ec4899)" }}
        />
      </div>

      <div className="relative flex-1 flex flex-col max-w-5xl mx-auto w-full px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{
              background: "rgba(255,255,255,0.08)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            <WashingMachine className="w-8 h-8 text-indigo-400 animate-pulse-subtle" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {settings?.laundryName || "LAUNDRY KUSUMA"} — Tracking Pelanggan
          </h1>
          <p className="text-sm sm:text-base mt-1.5 max-w-lg mx-auto" style={{ color: "hsl(215,20%,60%)" }}>
            Pantau seluruh progres cucian secara real-time. Cari menggunakan nama pelanggan, nomor WhatsApp, atau nomor invoice Anda.
          </p>
        </div>

        {/* Search Bar & Filter */}
        <div className="w-full mb-8 animate-fade-in animation-delay-200">
          <div
            className="rounded-2xl p-4 sm:p-6"
            style={{
              background: "rgba(255,255,255,0.04)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
            }}
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400" />
                <input
                  type="text"
                  placeholder="Ketik Nama Anda, No. HP/WhatsApp, atau Invoice..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (e.target.value === "") fetchOrders("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="input-dark w-full pl-12 pr-4 py-3 text-sm sm:text-base rounded-xl"
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={loading}
                className="btn-primary px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shrink-0"
                style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                <span>Cari Cucian Saya</span>
              </button>
              <button
                onClick={() => {
                  setQuery("");
                  fetchOrders("");
                }}
                disabled={loading}
                title="Refresh Daftar"
                className="p-3 rounded-xl flex items-center justify-center transition-all shrink-0"
                style={{ background: "rgba(255,255,255,0.06)", color: "hsl(215,20%,65%)", border: "1px solid rgba(255,255,255,0.1)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = "white"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.12)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = "hsl(215,20%,65%)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)"; }}
              >
                <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>

            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-white/5">
              <span className="text-xs font-bold uppercase tracking-wider mr-2 text-indigo-300">Filter Status:</span>
              {[
                { id: "SEMUA", label: "Semua Proses", emoji: "📋" },
                { id: "ANTRIAN", label: "Antrian", emoji: "⏳", color: "rgba(245,158,11,0.2)", text: "#fbbf24" },
                { id: "SEDANG_DICUCI", label: "Sedang Dicuci", emoji: "🫧", color: "rgba(99,102,241,0.2)", text: "#a5b4fc" },
                { id: "SIAP_DIAMBIL", label: "Siap Diambil", emoji: "✅", color: "rgba(16,185,129,0.2)", text: "#6ee7b7" },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStatus(st.id)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5"
                  style={selectedStatus === st.id
                    ? { background: st.color || "rgba(255,255,255,0.2)", color: st.text || "white", border: "1px solid rgba(255,255,255,0.3)", boxShadow: "0 2px 10px rgba(0,0,0,0.3)" }
                    : { background: "rgba(255,255,255,0.04)", color: "hsl(215,20%,50%)", border: "1px solid rgba(255,255,255,0.06)" }
                  }
                >
                  <span>{st.emoji}</span>
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div
            className="rounded-2xl p-4 text-center mb-6 animate-fade-in"
            style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.25)", color: "#fb7185" }}
          >
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mb-3" />
            <p className="text-sm" style={{ color: "hsl(215,20%,55%)" }}>Memuat daftar progres laundry...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredOrders.length === 0 && (
          <div
            className="rounded-2xl p-12 text-center my-4 animate-fade-in"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)" }}
          >
            <WashingMachine className="w-12 h-12 text-indigo-400/50 mx-auto mb-3" />
            <h3 className="text-base font-bold text-white mb-1">Tidak Ada Data Cucian Ditemukan</h3>
            <p className="text-sm max-w-md mx-auto" style={{ color: "hsl(215,20%,50%)" }}>
              {query
                ? `Tidak ditemukan cucian dengan kata kunci "${query}". Coba periksa kembali nama, nomor HP, atau nomor invoice Anda.`
                : "Saat ini belum ada daftar cucian pada status yang dipilih."}
            </p>
          </div>
        )}

        {/* Order List / Grid */}
        {!loading && filteredOrders.length > 0 && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider px-2" style={{ color: "hsl(215,20%,50%)" }}>
              <span>Menampilkan {filteredOrders.length} Cucian</span>
              <span>Diperbarui Real-Time</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredOrders.map((ord) => {
                const cfg = STATUS_CONFIG[ord.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.ANTRIAN;
                return (
                  <div
                    key={ord.id}
                    className="rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden transition-all hover:scale-[1.01]"
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      backdropFilter: "blur(16px)",
                      border: "1px solid rgba(255,255,255,0.09)",
                      boxShadow: "0 12px 36px rgba(0,0,0,0.3)",
                    }}
                  >
                    {/* Top Section: Invoice & Badge */}
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-4">
                        <div>
                          <span className="text-xs font-mono px-2 py-0.5 rounded-md font-bold" style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" }}>
                            {ord.invoiceNumber}
                          </span>
                          <h3 className="text-lg font-extrabold text-white mt-2 flex items-center gap-2">
                            <User className="w-4 h-4 text-indigo-400 shrink-0" />
                            <span>{ord.customer?.name || "Pelanggan"}</span>
                          </h3>
                        </div>

                        <div
                          className="px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0"
                          style={{
                            background: cfg.bg,
                            border: `1px solid ${cfg.border}`,
                            color: cfg.text,
                            boxShadow: `0 0 15px ${cfg.glow}`,
                          }}
                        >
                          <span>{cfg.emoji}</span>
                          <span>{cfg.label}</span>
                        </div>
                      </div>

                      {/* 3-Step Visual Timeline Pipeline */}
                      <div className="my-5 px-1">
                        <div className="relative flex items-center justify-between">
                          {/* Connecting Background Line */}
                          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 rounded-full bg-white/10 z-0" />
                          {/* Active Line Progress */}
                          <div
                            className="absolute left-4 top-1/2 -translate-y-1/2 h-1 rounded-full transition-all duration-500 z-0"
                            style={{
                              width: cfg.step === 1 ? "0%" : cfg.step === 2 ? "50%" : "calc(100% - 2rem)",
                              background: cfg.step === 3 ? "linear-gradient(to right, #6366f1, #10b981)" : "linear-gradient(to right, #f59e0b, #6366f1)",
                            }}
                          />

                          {/* Step 1: Antrian */}
                          <div className="relative z-10 flex flex-col items-center">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                              style={cfg.step >= 1 ? { background: "#f59e0b", color: "black", boxShadow: "0 0 12px rgba(245,158,11,0.5)" } : { background: "rgba(255,255,255,0.1)", color: "white" }}
                            >
                              ⏳
                            </div>
                            <span className="text-[10px] sm:text-xs font-semibold mt-1" style={{ color: cfg.step >= 1 ? "#fcd34d" : "hsl(215,20%,50%)" }}>
                              Antrian
                            </span>
                          </div>

                          {/* Step 2: Dicuci */}
                          <div className="relative z-10 flex flex-col items-center">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                              style={cfg.step >= 2 ? { background: "#6366f1", color: "white", boxShadow: "0 0 12px rgba(99,102,241,0.5)" } : { background: "rgba(255,255,255,0.1)", color: "white" }}
                            >
                              🫧
                            </div>
                            <span className="text-[10px] sm:text-xs font-semibold mt-1" style={{ color: cfg.step >= 2 ? "#a5b4fc" : "hsl(215,20%,50%)" }}>
                              Dicuci
                            </span>
                          </div>

                          {/* Step 3: Siap Diambil */}
                          <div className="relative z-10 flex flex-col items-center">
                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                              style={cfg.step >= 3 ? { background: "#10b981", color: "white", boxShadow: "0 0 12px rgba(16,185,129,0.5)" } : { background: "rgba(255,255,255,0.1)", color: "white" }}
                            >
                              ✅
                            </div>
                            <span className="text-[10px] sm:text-xs font-semibold mt-1" style={{ color: cfg.step >= 3 ? "#6ee7b7" : "hsl(215,20%,50%)" }}>
                              Siap Diambil
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Details Card */}
                      <div className="space-y-2.5 text-xs sm:text-sm p-3.5 rounded-xl mt-3" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                        {ord.items && ord.items.length > 1 ? (
                          <div className="space-y-1.5 pb-2 border-b border-white/5">
                            <div className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider flex justify-between">
                              <span>Rincian Barang Cucian</span>
                              <span>{ord.items.length} Macam Barang</span>
                            </div>
                            <div className="space-y-1 pt-1">
                              {ord.items.map((it, idx) => (
                                <div key={it.id || idx} className="flex justify-between items-center p-2 rounded-lg bg-white/[0.03] text-xs">
                                  <div>
                                    <span className="font-semibold text-white">{it.itemType?.name || "Barang"}</span>
                                    <span className="text-[10px] text-slate-400 ml-1.5">
                                      ({it.serviceType?.name || "Cuci Satuan"} · {it.itemType?.priceType === "PER_KG" ? `${it.weight || 0}kg` : `${it.quantity || 1}pcs`})
                                    </span>
                                  </div>
                                  <span className="font-mono text-indigo-300 font-semibold">{formatCurrency(it.totalPrice)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="flex justify-between items-center">
                            <span style={{ color: "hsl(215,20%,55%)" }}>Barang &amp; Layanan:</span>
                            <span className="font-bold text-white text-right">
                              {ord.items?.[0]?.itemType?.name || ord.itemType?.name || "Barang"} — <span className="text-indigo-300">{ord.items?.[0]?.serviceType?.name || ord.serviceType?.name || "Cuci Satuan"}</span>
                            </span>
                          </div>
                        )}

                        {ord.packageName && (
                          <div className="flex justify-between items-center">
                            <span style={{ color: "hsl(215,20%,55%)" }}>Paket Durasi:</span>
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-bold"
                              style={{
                                background: ord.packageName.includes("6 Jam")
                                  ? "rgba(245,158,11,0.2)"
                                  : ord.packageName.includes("24 Jam")
                                  ? "rgba(99,102,241,0.2)"
                                  : "rgba(16,185,129,0.2)",
                                color: ord.packageName.includes("6 Jam")
                                  ? "#fbbf24"
                                  : ord.packageName.includes("24 Jam")
                                  ? "#a5b4fc"
                                  : "#6ee7b7",
                              }}
                            >
                              {ord.packageName}
                            </span>
                          </div>
                        )}

                        {(!ord.items || ord.items.length <= 1) && (
                          <div className="flex justify-between">
                            <span style={{ color: "hsl(215,20%,55%)" }}>Jumlah / Berat:</span>
                            <span className="font-medium text-white text-right">
                              {ord.itemType?.priceType === "PER_KG" && ord.weight ? `${ord.weight} Kg (Kiloan)` : ""}
                              {ord.itemType?.priceType === "PER_UNIT" && ord.quantity ? `${ord.quantity} pcs (Satuan)` : ""}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span style={{ color: "hsl(215,20%,55%)" }}>Tanggal Masuk:</span>
                          <span className="font-medium text-white text-right">{formatDate(ord.entryDate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span style={{ color: "hsl(215,20%,55%)" }}>Estimasi Selesai:</span>
                          <span className="font-bold text-emerald-400 text-right">
                            {formatFinishDate(ord.finishDate, ord.packageName)}
                          </span>
                        </div>
                        {ord.notes && (
                          <div className="pt-2 border-t border-white/5 text-xs text-amber-300/80 font-mono">
                            📌 Catatan: {ord.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom: Total */}
                    <div className="mt-4 pt-3 flex items-center justify-between border-t border-white/5">
                      <span className="text-xs font-semibold" style={{ color: "hsl(215,20%,50%)" }}>Total Biaya Laundry</span>
                      <span className="text-lg font-extrabold text-indigo-300">{formatCurrency(ord.totalPrice)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center text-xs mt-16 pt-8 border-t border-white/10" style={{ color: "hsl(215,20%,40%)" }}>
          <p>© 2026 {settings?.laundryName || "LAUNDRY KUSUMA"}. Semua Hak Dilindungi.</p>
          {settings?.address && <p className="mt-1 text-slate-500">{settings.address}</p>}
        </footer>
      </div>
    </div>
  );
}
