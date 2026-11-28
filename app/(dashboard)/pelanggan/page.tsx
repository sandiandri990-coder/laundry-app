"use client";

import { useState, useEffect, useCallback, Fragment } from "react";
import { Search, ChevronLeft, ChevronRight, Users, ChevronDown, ChevronUp } from "lucide-react";
import { formatDate, formatCurrency, getStatusLabel } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

interface Customer {
  id: string;
  name: string;
  whatsapp: string;
  createdAt: string;
  orders: Array<{
    id: string;
    invoiceNumber: string;
    totalPrice: number;
    status: string;
    createdAt: string;
    serviceType?: { name: string } | null;
    itemType?: { name: string } | null;
  }>;
}

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #6366f1, #8b5cf6)",
  "linear-gradient(135deg, #3b82f6, #6366f1)",
  "linear-gradient(135deg, #10b981, #059669)",
  "linear-gradient(135deg, #f97316, #ea580c)",
  "linear-gradient(135deg, #f59e0b, #d97706)",
  "linear-gradient(135deg, #06b6d4, #0891b2)",
  "linear-gradient(135deg, #8b5cf6, #7c3aed)",
  "linear-gradient(135deg, #f43f5e, #e11d48)",
];

const STATUS_BADGE: Record<string, { bg: string; text: string; border: string }> = {
  ANTRIAN: { bg: "rgba(245,158,11,0.15)", text: "#fbbf24", border: "rgba(245,158,11,0.3)" },
  SEDANG_DICUCI: { bg: "rgba(99,102,241,0.15)", text: "#a5b4fc", border: "rgba(99,102,241,0.3)" },
  SIAP_DIAMBIL: { bg: "rgba(16,185,129,0.15)", text: "#6ee7b7", border: "rgba(16,185,129,0.3)" },
  SUDAH_DIAMBIL: { bg: "rgba(14,165,233,0.15)", text: "#38bdf8", border: "rgba(14,165,233,0.3)" },
};

export default function PelangganPage() {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const limit = 10;

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), search });
      const res = await fetch(`/api/pelanggan?${params}`);
      if (!res.ok) throw new Error("Gagal mengambil data pelanggan");
      const data = await res.json();
      setCustomers(data.customers || []);
      setTotal(data.total || 0);
    } catch {
      toast({
        title: "Error",
        description: "Gagal memuat data pelanggan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, toast]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const totalPages = Math.ceil(total / limit);

  const getAvatarGradient = (name: string) => {
    const idx = name.charCodeAt(0) % AVATAR_GRADIENTS.length;
    return AVATAR_GRADIENTS[idx];
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Data Pelanggan</h2>
          <p className="text-sm mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>
            Total <span className="text-indigo-400 font-semibold">{total}</span> pelanggan terdaftar
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)" }}
        >
          <Users className="w-4 h-4 text-indigo-400" />
          <span className="text-sm font-bold text-indigo-300">{total}</span>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(215,20%,45%)" }} />
          <input
            type="text"
            placeholder="Cari nama atau nomor WhatsApp..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input-dark w-full pl-9 pr-4 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* === DESKTOP TABLE === */}
      <div
        className="rounded-2xl overflow-hidden hidden md:block"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                {["Nama", "WhatsApp", "Total Order", "Terdaftar", "Riwayat"].map((h, i) => (
                  <th
                    key={h}
                    className={`text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider ${i >= 2 && i <= 3 ? (i === 2 ? "hidden lg:table-cell" : "hidden xl:table-cell") : ""} ${i === 4 ? "text-right" : ""}`}
                    style={{ color: "hsl(215,20%,50%)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      {[1,2,3,4,5].map((j) => (
                        <td key={j} className="px-4 py-3.5"><div className="skeleton h-4 rounded" /></td>
                      ))}
                    </tr>
                  ))
                : customers.length === 0
                ? (
                    <tr>
                      <td colSpan={5} className="text-center py-16">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
                            <Users className="w-8 h-8 text-indigo-400" />
                          </div>
                          <p className="text-sm font-semibold text-slate-400">Belum ada pelanggan</p>
                        </div>
                      </td>
                    </tr>
                  )
                : customers.map((c) => (
                    <Fragment key={c.id}>
                      <tr
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                        onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.background = "rgba(99,102,241,0.06)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.background = ""; }}
                      >
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white text-sm font-bold"
                              style={{ background: getAvatarGradient(c.name), boxShadow: "0 2px 8px rgba(0,0,0,0.3)" }}
                            >
                              {c.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-semibold text-white">{c.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-sm font-mono" style={{ color: "hsl(215,20%,65%)" }}>{c.whatsapp}</span>
                        </td>
                        <td className="px-4 py-3.5 hidden lg:table-cell">
                          <span
                            className="text-xs font-bold px-2.5 py-1 rounded-full"
                            style={{ background: "rgba(99,102,241,0.12)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.25)" }}
                          >
                            {c.orders.length} order
                          </span>
                        </td>
                        <td className="px-4 py-3.5 hidden xl:table-cell text-xs" style={{ color: "hsl(215,20%,50%)" }}>
                          {formatDate(c.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                            style={{ color: "#a5b4fc", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.2)"; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.1)"; }}
                          >
                            {expandedId === c.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            {expandedId === c.id ? "Tutup" : "Lihat"}
                          </button>
                        </td>
                      </tr>
                      {expandedId === c.id && c.orders.length > 0 && (
                        <tr key={`${c.id}-history`} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                          <td colSpan={5} className="px-4 pb-4">
                            <div
                              className="rounded-xl p-3 space-y-2"
                              style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)" }}
                            >
                              <p className="text-xs font-bold mb-2 text-indigo-300 uppercase tracking-wider">Riwayat Transaksi</p>
                              {c.orders.slice(0, 5).map((order) => {
                                const sc = STATUS_BADGE[order.status] ?? STATUS_BADGE.ANTRIAN;
                                return (
                                  <div
                                    key={order.id}
                                    className="flex items-center justify-between rounded-xl px-3 py-2.5"
                                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                                  >
                                    <div>
                                      <p className="text-xs font-mono font-bold" style={{ color: "#a5b4fc" }}>{order.invoiceNumber}</p>
                                      <p className="text-xs mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>{order.itemType?.name || "-"} · {order.serviceType?.name || "-"}</p>
                                    </div>
                                    <div className="text-right">
                                      <p className="text-xs font-bold text-white">{formatCurrency(order.totalPrice)}</p>
                                      <span
                                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                                        style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}` }}
                                      >
                                        {getStatusLabel(order.status)}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-xs" style={{ color: "hsl(215,20%,50%)" }}>
              Halaman <span className="text-white font-semibold">{page}</span> dari <span className="text-white font-semibold">{totalPages}</span>
            </p>
            <div className="flex gap-2">
              <PaginBtn onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}><ChevronLeft className="w-4 h-4" /></PaginBtn>
              <PaginBtn onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}><ChevronRight className="w-4 h-4" /></PaginBtn>
            </div>
          </div>
        )}
      </div>

      {/* === MOBILE CARD VIEW === */}
      <div className="md:hidden space-y-3">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="order-card-mobile"><div className="skeleton h-20 rounded-xl" /></div>
            ))
          : customers.length === 0 ? (
              <div className="py-16 flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
                  <Users className="w-8 h-8 text-indigo-400" />
                </div>
                <p className="text-sm text-slate-400">Belum ada pelanggan</p>
              </div>
            ) : customers.map((c) => (
              <div key={c.id}>
                <div
                  className="order-card-mobile cursor-pointer"
                  onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shrink-0"
                      style={{ background: getAvatarGradient(c.name) }}
                    >
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white">{c.name}</p>
                      <p className="text-xs font-mono" style={{ color: "hsl(215,20%,50%)" }}>{c.whatsapp}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xs font-bold px-2 py-1 rounded-full"
                        style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                      >
                        {c.orders.length}
                      </span>
                      {expandedId === c.id ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    </div>
                  </div>
                </div>
                {expandedId === c.id && c.orders.length > 0 && (
                  <div className="mt-2 space-y-2 px-1">
                    {c.orders.slice(0, 5).map((order) => {
                      const sc = STATUS_BADGE[order.status] ?? STATUS_BADGE.ANTRIAN;
                      return (
                        <div
                          key={order.id}
                          className="flex items-center justify-between rounded-xl px-3 py-2.5"
                          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(99,102,241,0.15)" }}
                        >
                          <div>
                            <p className="text-xs font-mono font-bold" style={{ color: "#a5b4fc" }}>{order.invoiceNumber}</p>
                            <p className="text-xs mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>{order.itemType?.name || "-"}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-white">{formatCurrency(order.totalPrice)}</p>
                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: sc.bg, color: sc.text }}>
                              {getStatusLabel(order.status)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
        {/* Mobile Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs" style={{ color: "hsl(215,20%,50%)" }}>Halaman {page} / {totalPages}</p>
            <div className="flex gap-2">
              <PaginBtn onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}><ChevronLeft className="w-4 h-4" /></PaginBtn>
              <PaginBtn onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}><ChevronRight className="w-4 h-4" /></PaginBtn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PaginBtn({ onClick, disabled, children }: { onClick: () => void; disabled: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="p-1.5 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "hsl(213,31%,70%)" }}
      onMouseEnter={e => !disabled && ((e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.2)")}
      onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)")}
    >
      {children}
    </button>
  );
}
