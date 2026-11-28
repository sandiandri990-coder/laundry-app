"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus, Search, ChevronLeft, ChevronRight, Eye, Trash2, MessageCircle, RefreshCw,
} from "lucide-react";
import {
  formatCurrency, formatDate, getStatusLabel, generateWhatsAppLink, formatFinishDate, buildWhatsAppMessage,
} from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import { AddOrderModal } from "@/components/laundry/add-order-modal";
import { OrderDetailModal } from "@/components/laundry/order-detail-modal";

interface OrderItem {
  id: string;
  weight?: number | null;
  quantity?: number | null;
  price: number;
  totalPrice: number;
  itemType?: { name: string; priceType: string; price: number } | null;
  serviceType?: { name: string } | null;
}

interface Order {
  id: string;
  invoiceNumber: string;
  customer: { id: string; name: string; whatsapp: string };
  serviceType?: { name: string } | null;
  itemType?: { name: string; priceType: string; price: number } | null;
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
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Masih Proses" },
  { value: "SUDAH_DIAMBIL", label: "Sudah Diambil" },
];

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  ANTRIAN: { bg: "rgba(245,158,11,0.15)", text: "#fbbf24", border: "rgba(245,158,11,0.3)" },
  SEDANG_DICUCI: { bg: "rgba(99,102,241,0.15)", text: "#a5b4fc", border: "rgba(99,102,241,0.3)" },
  SIAP_DIAMBIL: { bg: "rgba(16,185,129,0.15)", text: "#6ee7b7", border: "rgba(16,185,129,0.3)" },
  SUDAH_DIAMBIL: { bg: "rgba(14,165,233,0.15)", text: "#38bdf8", border: "rgba(14,165,233,0.3)" },
};

function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] ?? STATUS_COLORS.ANTRIAN;
  return (
    <span
      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: color.bg, color: color.text, border: `1px solid ${color.border}` }}
    >
      {getStatusLabel(status)}
    </span>
  );
}

export default function LaundryPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ACTIVE");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [settings, setSettings] = useState<{ waTemplate?: string; waTemplateDicuci?: string; waTemplateOrder?: string } | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), search, status: statusFilter });
      const res = await fetch(`/api/laundry?${params}`);
      const data = await res.json();
      setOrders(data.orders || []);
      setTotal(data.total || 0);
    } catch {
      toast({ title: "Error", description: "Gagal memuat data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, toast]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);
  useEffect(() => {
    fetch("/api/pengaturan")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings))
      .catch((err) => console.error("Error loading settings:", err));
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = async (orderId: string, newStatus: string, _order?: Order) => {
    setUpdatingStatus(orderId);
    try {
      const res = await fetch(`/api/laundry/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (res.ok) {
        toast({ title: "Status diperbarui", description: `Status berhasil diubah menjadi ${getStatusLabel(newStatus)}`, variant: "success" as "default" });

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
            )
          });
        }

        fetchOrders();
      } else {
        toast({ title: "Error", description: "Gagal mengubah status", variant: "destructive" });
      }
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!confirm("Yakin ingin menghapus order ini?")) return;
    try {
      const res = await fetch(`/api/laundry/${orderId}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: "Berhasil", description: "Order berhasil dihapus", variant: "success" as "default" });
        fetchOrders();
      }
    } catch {
      toast({ title: "Error", description: "Gagal menghapus order", variant: "destructive" });
    }
  };

  const handleSendWA = (order: Order) => {
    if (!order.customer?.whatsapp) return;
    const trackingLink = typeof window !== "undefined" ? `${window.location.origin}/tracking` : "";
    const itemsSummary = order.items && order.items.length > 0
      ? order.items.map((i) => i.itemType?.name || "Barang").join(", ")
      : order.itemType?.name || "Barang";
    const servicesSummary = order.items && order.items.length > 0
      ? Array.from(new Set(order.items.map((i) => i.serviceType?.name || "Layanan"))).join(", ")
      : order.serviceType?.name || "Layanan";

    const defaultMsg = `Halo *${order.customer.name}*,\n\nLaundry Anda dengan nomor nota *${order.invoiceNumber}* saat ini berstatus: *${getStatusLabel(order.status)}*.\n\nDetail:\nBarang: ${itemsSummary}\nTotal: ${formatCurrency(order.totalPrice)}\n\nCek tracking e-nota:\n${trackingLink}\n\nTerima kasih!`;
    const template = order.status === "SIAP_DIAMBIL"
      ? (settings?.waTemplate || defaultMsg)
      : (settings?.waTemplateOrder || defaultMsg);

    const message = buildWhatsAppMessage(template, {
      nama: order.customer.name,
      invoice: order.invoiceNumber,
      barang: itemsSummary,
      layanan: servicesSummary,
      total: order.totalPrice,
      estimasi: formatFinishDate(order.finishDate, order.packageName),
      linkTracking: trackingLink,
      status: getStatusLabel(order.status),
    });
    window.open(generateWhatsAppLink(order.customer.whatsapp, message), "_blank");
  };

  const totalPages = Math.ceil(total / limit);
  const statusColor = STATUS_COLORS;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Daftar Laundry</h2>
          <p className="text-sm mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>
            Total <span className="text-indigo-400 font-semibold">{total}</span> transaksi
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          Tambah Order
        </button>
      </div>

      {/* Filters */}
      <div
        className="rounded-2xl p-4"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "hsl(215,20%,45%)" }} />
            <input
              type="text"
              placeholder="Cari nama, invoice, atau nomor WA..."
              value={search}
              onChange={handleSearch}
              className="input-dark w-full pl-9 pr-4 py-2.5 text-sm"
            />
          </div>
          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="input-dark px-3 py-2.5 text-sm"
            style={{ minWidth: "200px" }}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          {/* Refresh */}
          <button
            onClick={fetchOrders}
            className="btn-ghost flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* === DESKTOP TABLE === */}
      <div
        className="rounded-2xl overflow-hidden hidden md:block"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="table-wrapper">
          <table className="w-full table-dark" style={{ minWidth: "720px" }}>
            <thead>
              <tr>
                <th className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "hsl(215,20%,50%)" }}>Invoice</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "hsl(215,20%,50%)" }}>Pelanggan</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider hidden lg:table-cell" style={{ color: "hsl(215,20%,50%)" }}>Barang & Layanan</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "hsl(215,20%,50%)" }}>Total</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider hidden xl:table-cell" style={{ color: "hsl(215,20%,50%)" }}>Estimasi</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "hsl(215,20%,50%)" }}>Status</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "hsl(215,20%,50%)" }}>Aksi</th>
              </tr>
            </thead>
            <tbody style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3.5"><div className="skeleton h-4 rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16">
                    <EmptyState />
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                    onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.background = "rgba(99,102,241,0.06)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.background = ""; }}
                  >
                    <td className="px-4 py-3.5">
                      <span className="text-xs font-mono font-bold" style={{ color: "#a5b4fc" }}>{order.invoiceNumber}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold text-white line-clamp-1">{order.customer.name}</p>
                      <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>{order.customer.whatsapp}</p>
                    </td>
                    <td className="px-4 py-3.5 hidden lg:table-cell">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {order.items && order.items.length > 1 ? (
                          <>
                            <p className="text-sm font-semibold text-white">
                              {order.items.length} Macam Barang
                            </p>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                              Gabungan
                            </span>
                          </>
                        ) : (
                          <p className="text-sm font-semibold text-slate-200 line-clamp-1">
                            {order.items?.[0]?.itemType?.name || order.itemType?.name || "Barang"}
                          </p>
                        )}
                        {order.packageName && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                            style={{
                              background: order.packageName.includes("6 Jam")
                                ? "rgba(245,158,11,0.2)"
                                : order.packageName.includes("24 Jam")
                                ? "rgba(99,102,241,0.2)"
                                : "rgba(16,185,129,0.2)",
                              color: order.packageName.includes("6 Jam")
                                ? "#fbbf24"
                                : order.packageName.includes("24 Jam")
                                ? "#a5b4fc"
                                : "#6ee7b7",
                              border: `1px solid ${
                                order.packageName.includes("6 Jam")
                                  ? "rgba(245,158,11,0.3)"
                                  : order.packageName.includes("24 Jam")
                                  ? "rgba(99,102,241,0.3)"
                                  : "rgba(16,185,129,0.3)"
                              }`,
                            }}
                          >
                            {order.packageName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs mt-0.5 text-slate-400 line-clamp-1">
                        {order.items && order.items.length > 0
                          ? order.items
                              .map(
                                (it) =>
                                  `${it.itemType?.name || "Barang"} (${
                                    it.itemType?.priceType === "PER_KG"
                                      ? `${it.weight || 0}kg`
                                      : `${it.quantity || 1}pcs`
                                  })`
                              )
                              .join(" · ")
                          : `${order.serviceType?.name || "Cuci"} · ${
                              order.itemType?.priceType === "PER_KG"
                                ? `${order.weight || 0} Kg`
                                : `${order.quantity || 0} pcs`
                            }`}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-sm font-bold text-white whitespace-nowrap">{formatCurrency(order.totalPrice)}</span>
                    </td>
                    <td className="px-4 py-3.5 hidden xl:table-cell">
                      <p className="text-xs font-semibold text-emerald-300">{formatFinishDate(order.finishDate, order.packageName)}</p>
                      <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>Masuk: {formatDate(order.entryDate)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value, order)}
                        disabled={updatingStatus === order.id}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-full cursor-pointer focus:outline-none transition-all border"
                        style={{
                          background: statusColor[order.status]?.bg ?? "rgba(99,102,241,0.15)",
                          color: statusColor[order.status]?.text ?? "#a5b4fc",
                          borderColor: statusColor[order.status]?.border ?? "rgba(99,102,241,0.3)",
                        }}
                      >
                        <option value="ANTRIAN">Antrian</option>
                        <option value="SEDANG_DICUCI">Sedang Dicuci</option>
                        <option value="SIAP_DIAMBIL">Siap Diambil</option>
                        <option value="SUDAH_DIAMBIL">Sudah Diambil</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <ActionBtn onClick={() => setSelectedOrder(order)} color="indigo" title="Lihat detail">
                          <Eye className="w-3.5 h-3.5" />
                        </ActionBtn>
                        {order.status === "SIAP_DIAMBIL" && (
                          <ActionBtn
                            onClick={() => handleSendWA(order)}
                            color="green"
                            title="Kirim WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </ActionBtn>
                        )}
                        <ActionBtn onClick={() => handleDelete(order.id)} color="red" title="Hapus">
                          <Trash2 className="w-3.5 h-3.5" />
                        </ActionBtn>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            <p className="text-xs" style={{ color: "hsl(215,20%,50%)" }}>
              Halaman <span className="text-white font-semibold">{page}</span> dari <span className="text-white font-semibold">{totalPages}</span> · {total} transaksi
            </p>
            <div className="flex gap-2">
              <PageBtn onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
                <ChevronLeft className="w-4 h-4" />
              </PageBtn>
              <PageBtn onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
                <ChevronRight className="w-4 h-4" />
              </PageBtn>
            </div>
          </div>
        )}
      </div>

      {/* === MOBILE CARD LIST === */}
      <div className="md:hidden space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="order-card-mobile"><div className="skeleton h-32 rounded-xl" /></div>
          ))
        ) : orders.length === 0 ? (
          <div className="py-16 flex justify-center"><EmptyState /></div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="order-card-mobile space-y-3">
              {/* Top: invoice + badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-mono font-bold block" style={{ color: "#a5b4fc" }}>{order.invoiceNumber}</span>
                  <p className="text-sm font-bold text-white mt-0.5 line-clamp-1">{order.customer.name}</p>
                  <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>{order.customer.whatsapp}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              {/* Middle: details */}
              <div className="grid grid-cols-2 gap-2 py-2" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div>
                  <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>Barang &amp; Layanan</p>
                  <p className="text-xs font-medium text-slate-300 mt-0.5">
                    {order.items && order.items.length > 1
                      ? `${order.items.length} Macam Barang (${order.items.map((it) => it.itemType?.name || "-").join(", ")})`
                      : `${order.items?.[0]?.itemType?.name || order.itemType?.name || "Barang"} · ${order.items?.[0]?.serviceType?.name || order.serviceType?.name || "Cuci"}`}
                  </p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>Paket Durasi</p>
                  <p className="text-xs font-semibold text-amber-300 mt-0.5">{order.packageName || "Reguler (3 Hari)"}</p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>Total</p>
                  <p className="text-sm font-bold text-white mt-0.5">{formatCurrency(order.totalPrice)}</p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>Estimasi Selesai</p>
                  <p className="text-xs font-medium text-emerald-300 mt-0.5">{formatFinishDate(order.finishDate, order.packageName)}</p>
                </div>
              </div>

              {/* Bottom: status change + actions */}
              <div className="flex items-center justify-between gap-2">
                <select
                  value={order.status}
                  onChange={(e) => handleStatusChange(order.id, e.target.value, order)}
                  disabled={updatingStatus === order.id}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-full cursor-pointer focus:outline-none transition-all border flex-1"
                  style={{
                    background: statusColor[order.status]?.bg ?? "rgba(99,102,241,0.15)",
                    color: statusColor[order.status]?.text ?? "#a5b4fc",
                    borderColor: statusColor[order.status]?.border ?? "rgba(99,102,241,0.3)",
                    maxWidth: "160px",
                  }}
                >
                  <option value="ANTRIAN">Antrian</option>
                  <option value="SEDANG_DICUCI">Sedang Dicuci</option>
                  <option value="SIAP_DIAMBIL">Siap Diambil</option>
                  <option value="SUDAH_DIAMBIL">Sudah Diambil</option>
                </select>
                <div className="flex gap-1.5 shrink-0">
                  <ActionBtn onClick={() => setSelectedOrder(order)} color="indigo" title="Lihat detail">
                    <Eye className="w-3.5 h-3.5" />
                  </ActionBtn>
                  {order.status === "SIAP_DIAMBIL" && (
                    <ActionBtn onClick={() => handleSendWA(order)} color="green" title="Kirim WhatsApp">
                      <MessageCircle className="w-3.5 h-3.5" />
                    </ActionBtn>
                  )}
                  <ActionBtn onClick={() => handleDelete(order.id)} color="red" title="Hapus">
                    <Trash2 className="w-3.5 h-3.5" />
                  </ActionBtn>
                </div>
              </div>
            </div>
          ))
        )}
        {/* Mobile Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs" style={{ color: "hsl(215,20%,50%)" }}>Halaman {page} / {totalPages}</p>
            <div className="flex gap-2">
              <PageBtn onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>
                <ChevronLeft className="w-4 h-4" />
              </PageBtn>
              <PageBtn onClick={() => setPage(Math.min(totalPages, page + 1))} disabled={page === totalPages}>
                <ChevronRight className="w-4 h-4" />
              </PageBtn>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddModal && (
        <AddOrderModal onClose={() => setShowAddModal(false)} onSuccess={() => { setShowAddModal(false); fetchOrders(); }} />
      )}
      {selectedOrder && (
        <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} settings={settings} />
      )}
    </div>
  );
}

// Reusable Action Button
function ActionBtn({ onClick, color, title, children }: { onClick: () => void; color: "indigo" | "green" | "red"; title: string; children: React.ReactNode }) {
  const colors = {
    indigo: { base: "rgba(99,102,241,0.12)", hover: "rgba(99,102,241,0.25)", text: "#a5b4fc" },
    green: { base: "rgba(16,185,129,0.12)", hover: "rgba(16,185,129,0.25)", text: "#6ee7b7" },
    red: { base: "rgba(244,63,94,0.12)", hover: "rgba(244,63,94,0.25)", text: "#fb7185" },
  };
  const c = colors[color];
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-lg transition-all"
      style={{ background: c.base, color: c.text }}
      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = c.hover; }}
      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = c.base; }}
    >
      {children}
    </button>
  );
}

// Page navigation button
function PageBtn({ onClick, disabled, children }: { onClick: () => void; disabled: boolean; children: React.ReactNode }) {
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

function EmptyState() {
  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
        <svg className="w-8 h-8" style={{ color: "#6366f1" }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <p className="text-sm font-semibold text-slate-400">Tidak ada data laundry</p>
      <p className="text-xs" style={{ color: "hsl(215,20%,40%)" }}>Tambah order baru untuk memulai</p>
    </div>
  );
}
