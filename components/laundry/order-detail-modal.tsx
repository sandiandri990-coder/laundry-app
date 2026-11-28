"use client";

import {
  X,
  MessageCircle,
  Calendar,
  FileText,
  Zap,
  ShoppingBag,
} from "lucide-react";
import {
  formatCurrency,
  formatDate,
  getStatusLabel,
  generateWhatsAppLink,
  formatFinishDate,
  buildWhatsAppMessage,
} from "@/lib/utils";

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
  customer: { name: string; whatsapp: string };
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
}

const STATUS_CONFIG = {
  ANTRIAN: {
    bg: "rgba(245,158,11,0.15)",
    border: "rgba(245,158,11,0.35)",
    text: "#fbbf24",
    glow: "rgba(245,158,11,0.2)",
    emoji: "⏳",
  },
  SEDANG_DICUCI: {
    bg: "rgba(99,102,241,0.15)",
    border: "rgba(99,102,241,0.35)",
    text: "#a5b4fc",
    glow: "rgba(99,102,241,0.2)",
    emoji: "🫧",
  },
  SIAP_DIAMBIL: {
    bg: "rgba(16,185,129,0.15)",
    border: "rgba(16,185,129,0.35)",
    text: "#6ee7b7",
    glow: "rgba(16,185,129,0.2)",
    emoji: "✅",
  },
  SUDAH_DIAMBIL: {
    bg: "rgba(14,165,233,0.15)",
    border: "rgba(14,165,233,0.35)",
    text: "#38bdf8",
    glow: "rgba(14,165,233,0.2)",
    emoji: "🤝",
  },
};

export function OrderDetailModal({
  order,
  onClose,
  settings,
}: {
  order: Order;
  onClose: () => void;
  settings?: { waTemplate?: string } | null;
}) {
  const handleWhatsApp = () => {
    if (!order.customer?.whatsapp) return;
    const trackingLink = typeof window !== "undefined" ? `${window.location.origin}/tracking` : "";
    const itemsSummary = order.items && order.items.length > 0
      ? order.items.map((i) => i.itemType?.name || "Barang").join(", ")
      : order.itemType?.name || "Barang";
    const servicesSummary = order.items && order.items.length > 0
      ? Array.from(new Set(order.items.map((i) => i.serviceType?.name || "Layanan"))).join(", ")
      : order.serviceType?.name || "Layanan";

    const defaultMsg = `Halo *${order.customer?.name || "Pelanggan"}*,\n\nLaundry Anda dengan nomor invoice *${order.invoiceNumber}* saat ini berstatus: *${getStatusLabel(order.status)}*.\n\nDetail:\nBarang: ${itemsSummary}\nTotal: ${formatCurrency(order.totalPrice)}\n\nCek tracking e-nota:\n${trackingLink}\n\nTerima kasih!`;
    const template = settings?.waTemplate || defaultMsg;
    const message = buildWhatsAppMessage(template, {
      nama: order.customer?.name || "Pelanggan",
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

  const statusCfg =
    STATUS_CONFIG[order.status as keyof typeof STATUS_CONFIG] ??
    STATUS_CONFIG.ANTRIAN;

  const orderItems = order.items && order.items.length > 0 ? order.items : [];

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-content rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fade-in">
        {/* Header */}
        <div
          className="flex items-center justify-between p-5 sticky top-0 bg-[#0f172a]/95 backdrop-blur z-20"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Detail Nota</h2>
            <p className="text-xs font-mono mt-0.5 text-indigo-400">
              {order.invoiceNumber}
            </p>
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

        <div className="p-5 space-y-4">
          {/* Status Badge */}
          <div className="flex justify-center">
            <div
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold"
              style={{
                background: statusCfg.bg,
                border: `1px solid ${statusCfg.border}`,
                color: statusCfg.text,
                boxShadow: `0 0 20px ${statusCfg.glow}`,
              }}
            >
              <span>{statusCfg.emoji}</span>
              {getStatusLabel(order.status)}
            </div>
          </div>

          {/* Customer Info */}
          <div
            className="rounded-xl p-4"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <p
              className="text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: "hsl(215,20%,50%)" }}
            >
              Pelanggan
            </p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-white">{order.customer?.name || "-"}</p>
                <p
                  className="text-xs font-mono mt-0.5"
                  style={{ color: "hsl(215,20%,55%)" }}
                >
                  {order.customer?.whatsapp || "-"}
                </p>
              </div>
              <button
                onClick={handleWhatsApp}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                style={{
                  background: "rgba(16,185,129,0.12)",
                  color: "#6ee7b7",
                  border: "1px solid rgba(16,185,129,0.25)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(16,185,129,0.25)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "rgba(16,185,129,0.12)";
                }}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WA
              </button>
            </div>
          </div>

          {/* Rincian Barang Cucian (Multi-Item) */}
          <div
            className="rounded-xl overflow-hidden"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              className="p-3 flex items-center justify-between text-xs font-bold text-slate-300"
              style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}
            >
              <span className="flex items-center gap-1.5 text-indigo-300">
                <ShoppingBag className="w-3.5 h-3.5" /> Rincian Barang dalam Nota
              </span>
              <span className="text-[11px] text-slate-400">
                {orderItems.length > 0 ? `${orderItems.length} Macam Barang` : "1 Barang"}
              </span>
            </div>

            <div className="divide-y divide-white/5">
              {orderItems.length > 0 ? (
                orderItems.map((it, idx) => {
                  const isKg = it.itemType?.priceType === "PER_KG";
                  return (
                    <div
                      key={it.id || idx}
                      className="p-3.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white text-sm">
                            {it.itemType?.name || "Barang"}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white/10 text-slate-300">
                            {it.serviceType?.name || "Cuci Satuan"}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
                          {isKg
                            ? `${it.weight || 0} Kg × ${formatCurrency(it.price)}/Kg`
                            : `${it.quantity || 1} pcs × ${formatCurrency(it.price)}/pcs`}
                        </p>
                      </div>
                      <span className="text-sm font-bold font-mono text-indigo-300 shrink-0">
                        {formatCurrency(it.totalPrice)}
                      </span>
                    </div>
                  );
                })
              ) : (
                // Fallback for single item legacy order
                <div className="p-3.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-white text-sm">
                      {order.itemType?.name || "Barang"}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {order.serviceType?.name || "Cuci"} ·{" "}
                      {order.itemType?.priceType === "PER_KG"
                        ? `${order.weight || 0} Kg`
                        : `${order.quantity || 0} pcs`}
                    </p>
                  </div>
                  <span className="text-sm font-bold font-mono text-indigo-300">
                    {formatCurrency(order.totalPrice)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Details Paket & Estimasi */}
          <div className="space-y-2.5 pt-1">
            {order.packageName && (
              <InfoRow icon={Zap} label="Paket Durasi" value={order.packageName} />
            )}
            <InfoRow
              icon={Calendar}
              label="Tanggal Masuk"
              value={formatDate(order.entryDate)}
            />
            <InfoRow
              icon={Calendar}
              label="Estimasi Selesai"
              value={formatFinishDate(order.finishDate, order.packageName)}
            />
            {order.notes && (
              <InfoRow icon={FileText} label="Catatan" value={order.notes} />
            )}
          </div>

          {/* Total Biaya Nota */}
          <div
            className="rounded-xl p-4 flex items-center justify-between"
            style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))",
              border: "1px solid rgba(99,102,241,0.3)",
            }}
          >
            <div>
              <span className="text-xs uppercase tracking-wider text-indigo-300 font-bold block">
                Total Biaya Nota
              </span>
              <span className="text-xs text-slate-400">
                Lunas / Belum Lunas
              </span>
            </div>
            <span className="text-2xl font-extrabold text-white">
              {formatCurrency(order.totalPrice)}
            </span>
          </div>
        </div>

        <div className="px-5 pb-5">
          <button
            onClick={onClose}
            className="btn-ghost w-full px-4 py-2.5 rounded-xl text-sm font-semibold"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
        style={{
          background: "rgba(99,102,241,0.1)",
          border: "1px solid rgba(99,102,241,0.2)",
        }}
      >
        <Icon className="w-3.5 h-3.5 text-indigo-400" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px]" style={{ color: "hsl(215,20%,50%)" }}>
          {label}
        </p>
        <p className="text-xs font-semibold text-white break-words">{value}</p>
      </div>
    </div>
  );
}
