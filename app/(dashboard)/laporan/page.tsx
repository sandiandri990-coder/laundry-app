"use client";

import { useState, useEffect, useCallback } from "react";
import { Download, FileText, Filter, TrendingUp } from "lucide-react";
import { formatCurrency, formatDate, getStatusLabel } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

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
  status: string;
  entryDate: string;
  finishDate: string;
}

const PERIODS = [
  { value: "daily", label: "Hari Ini" },
  { value: "weekly", label: "7 Hari" },
  { value: "monthly", label: "Bulan Ini" },
  { value: "yearly", label: "Tahun Ini" },
];

const STATUS_BADGE: Record<string, { bg: string; text: string; border: string }> = {
  ANTRIAN: { bg: "rgba(245,158,11,0.15)", text: "#fbbf24", border: "rgba(245,158,11,0.3)" },
  SEDANG_DICUCI: { bg: "rgba(99,102,241,0.15)", text: "#a5b4fc", border: "rgba(99,102,241,0.3)" },
  SIAP_DIAMBIL: { bg: "rgba(16,185,129,0.15)", text: "#6ee7b7", border: "rgba(16,185,129,0.3)" },
  SUDAH_DIAMBIL: { bg: "rgba(14,165,233,0.15)", text: "#38bdf8", border: "rgba(14,165,233,0.3)" },
};

export default function LaporanPage() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("monthly");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/laporan?period=${period}`);
      if (!res.ok) throw new Error("Gagal mengambil data laporan");
      const data = await res.json();
      setOrders(data.orders || []);
    } catch {
      toast({ title: "Error", description: "Gagal memuat data laporan", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [period, toast]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const exportExcel = async () => {
    try {
      const xlsxModule = await import("xlsx");
      const XLSX = xlsxModule.default || xlsxModule;
      
      const excelData: Record<string, string | number | undefined>[] = orders.map((o, index) => ({
        "No": index + 1,
        "Nomor Invoice": o.invoiceNumber,
        "Nama Pelanggan": o.customer?.name || "-",
        "Nomor WhatsApp": o.customer?.whatsapp || "-", 
        "Jenis Barang": o.items && o.items.length > 0
          ? o.items.map((i) => i.itemType?.name || "-").join(", ")
          : o.itemType?.name || "-",
        "Jenis Layanan": o.items && o.items.length > 0
          ? Array.from(new Set(o.items.map((i) => i.serviceType?.name || "-"))).join(", ")
          : o.serviceType?.name || "-",
        "Paket": o.packageName || "Reguler (3 Hari)",
        "Berat / Jumlah": o.items && o.items.length > 0
          ? o.items.map((i) => (i.itemType?.priceType === "PER_KG" ? `${i.weight || 0} Kg` : `${i.quantity || 1} pcs`)).join(", ")
          : o.itemType?.priceType === "PER_KG" ? `${o.weight || 0} Kg` : `${o.quantity || 0} pcs`,
        "Total Harga": o.totalPrice, // Biarkan angka agar bisa dihitung SUM di Excel
        "Status": getStatusLabel(o.status),
        "Tanggal Masuk": formatDate(o.entryDate),
        "Tanggal Selesai": formatDate(o.finishDate),
      }));

      // Tambahkan baris total di bawah laporan
      if (orders.length > 0) {
        // Baris kosong pemisah
        excelData.push({
          "No": undefined, "Nomor Invoice": "", "Nama Pelanggan": "", "Nomor WhatsApp": "",
          "Jenis Barang": "", "Jenis Layanan": "", "Berat / Jumlah": "",
          "Total Harga": undefined, "Status": "", "Tanggal Masuk": "", "Tanggal Selesai": "",
        });

        const totalPendapatan = orders.reduce((sum, o) => sum + o.totalPrice, 0);
        excelData.push({
          "No": undefined, "Nomor Invoice": "", "Nama Pelanggan": "", "Nomor WhatsApp": "",
          "Jenis Barang": "", "Jenis Layanan": "", "Berat / Jumlah": "TOTAL PENDAPATAN:",
          "Total Harga": totalPendapatan,
          "Status": "", "Tanggal Masuk": "", "Tanggal Selesai": "",
        });
      }

      const worksheet = XLSX.utils.json_to_sheet(excelData);
      
      // Mengatur jarak/lebar per kolom agar rapi (diukur dalam karakter)
      worksheet["!cols"] = [
        { wch: 5 },  // No
        { wch: 22 }, // Invoice
        { wch: 25 }, // Nama Pelanggan
        { wch: 18 }, // WhatsApp
        { wch: 15 }, // Jenis Barang
        { wch: 20 }, // Jenis Layanan
        { wch: 18 }, // Berat / Jumlah
        { wch: 18 }, // Total Harga
        { wch: 20 }, // Status
        { wch: 22 }, // Tgl Masuk
        { wch: 22 }, // Tgl Selesai
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Laundry");
      
      // Ekspor dan unduh sebagai file .xlsx
      XLSX.writeFile(workbook, `Laporan_Laundry_${period.toUpperCase()}_${new Date().toISOString().split("T")[0]}.xlsx`);

      toast({ title: "Excel diekspor!", description: "File Excel berhasil diunduh dan diformat rapi", variant: "success" as "default" });
    } catch (err) {
      console.error("Gagal export excel:", err);
      toast({ title: "Error", description: "Gagal mengekspor Excel", variant: "destructive" });
    }
  };

  const exportPDF = async () => {
    try {
      const { jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFontSize(16);
      doc.text("Laporan Laundry - " + (PERIODS.find((p) => p.value === period)?.label || period), 14, 15);
      doc.setFontSize(10);
      doc.text(`Diekspor: ${new Date().toLocaleDateString("id-ID")}`, 14, 22);
      autoTable(doc, {
        startY: 28,
        head: [["Invoice", "Pelanggan", "WA", "Barang", "Layanan", "Paket", "Berat/Jml", "Total", "Status", "Masuk", "Selesai"]],
        body: orders.map((o) => [
          o.invoiceNumber,
          o.customer?.name || "-",
          o.customer?.whatsapp || "-",
          o.items && o.items.length > 0
            ? o.items.map((i) => i.itemType?.name || "-").join(", ")
            : o.itemType?.name || "-",
          o.items && o.items.length > 0
            ? Array.from(new Set(o.items.map((i) => i.serviceType?.name || "-"))).join(", ")
            : o.serviceType?.name || "-",
          o.packageName || "Reguler (3 Hari)",
          o.items && o.items.length > 0
            ? o.items.map((i) => (i.itemType?.priceType === "PER_KG" ? `${i.weight || 0} Kg` : `${i.quantity || 1} pcs`)).join(", ")
            : o.itemType?.priceType === "PER_KG" ? `${o.weight || 0} Kg` : `${o.quantity || 0} pcs`,
          formatCurrency(o.totalPrice),
          getStatusLabel(o.status),
          formatDate(o.entryDate),
          formatDate(o.finishDate),
        ]),
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [99, 102, 241], textColor: 255 },
        alternateRowStyles: { fillColor: [240, 242, 255] },
      });
      doc.save(`laporan-laundry-${period}-${new Date().toISOString().split("T")[0]}.pdf`);
      toast({ title: "PDF diekspor!", description: "File berhasil diunduh", variant: "success" as "default" });
    } catch (err) {
      console.error("Gagal export PDF:", err);
      toast({ title: "Error", description: "Gagal mengekspor PDF", variant: "destructive" });
    }
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Laporan</h2>
          <p className="text-sm mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>
            <span className="text-indigo-400 font-semibold">{orders.length}</span> transaksi ·{" "}
            <span className="text-emerald-400 font-semibold">{formatCurrency(totalRevenue)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportExcel}
            className="btn-ghost flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>Excel</span>
          </button>
          <button
            onClick={exportPDF}
            className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold"
          >
            <FileText className="w-4 h-4" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Summary Card */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: "linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(99,102,241,0.08) 100%)",
          border: "1px solid rgba(16,185,129,0.2)",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}>
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "hsl(215,20%,55%)" }}>Total Pendapatan</p>
            <p className="text-2xl font-extrabold text-white">{formatCurrency(totalRevenue)}</p>
          </div>
        </div>
      </div>

      {/* Period Filter */}
      <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center gap-3">
          <Filter className="w-4 h-4" style={{ color: "hsl(215,20%,50%)" }} />
          <div className="flex flex-wrap gap-2">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className="px-4 py-1.5 rounded-xl text-sm font-semibold transition-all"
                style={period === p.value
                  ? { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", boxShadow: "0 4px 12px rgba(99,102,241,0.4)" }
                  : { background: "rgba(255,255,255,0.06)", color: "hsl(215,20%,60%)", border: "1px solid rgba(255,255,255,0.08)" }
                }
                onMouseEnter={e => { if (period !== p.value) (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.1)"; }}
                onMouseLeave={e => { if (period !== p.value) (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)"; }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                {["Invoice", "Pelanggan", "Barang", "Berat/Jml", "Total", "Tgl Masuk", "Status"].map((h, i) => (
                  <th
                    key={h}
                    className={`text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider
                      ${i >= 2 && i <= 3 ? "hidden sm:table-cell" : ""}
                      ${i === 4 || i === 5 ? "hidden md:table-cell" : ""}
                      ${i === 5 ? "hidden lg:table-cell" : ""}
                    `}
                    style={{ color: "hsl(215,20%,50%)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                      {[1,2,3,4,5,6,7].map((j) => (
                        <td key={j} className="px-4 py-3.5"><div className="skeleton h-4 rounded" /></td>
                      ))}
                    </tr>
                  ))
                : orders.length === 0
                ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16 text-sm" style={{ color: "hsl(215,20%,45%)" }}>
                        Tidak ada data untuk periode ini
                      </td>
                    </tr>
                  )
                : orders.map((order) => {
                    const sc = STATUS_BADGE[order.status] ?? STATUS_BADGE.ANTRIAN;
                    return (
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
                          <p className="text-sm font-semibold text-white">{order.customer.name}</p>
                          <p className="text-xs" style={{ color: "hsl(215,20%,45%)" }}>{order.customer.whatsapp}</p>
                        </td>
                        <td className="px-4 py-3.5 hidden sm:table-cell text-sm" style={{ color: "hsl(213,31%,75%)" }}>
                          {order.items && order.items.length > 0
                            ? order.items.map((i) => i.itemType?.name || "-").join(", ")
                            : order.itemType?.name || "-"}
                        </td>
                        <td className="px-4 py-3.5 hidden sm:table-cell text-sm" style={{ color: "hsl(213,31%,75%)" }}>
                          {order.items && order.items.length > 0
                            ? order.items.map((i) => (i.itemType?.priceType === "PER_KG" ? `${i.weight || 0} Kg` : `${i.quantity || 1} pcs`)).join(", ")
                            : order.itemType?.priceType === "PER_KG" ? `${order.weight || 0} Kg` : `${order.quantity || 0} pcs`}
                        </td>
                        <td className="px-4 py-3.5 hidden md:table-cell">
                          <span className="text-sm font-bold text-white">{formatCurrency(order.totalPrice)}</span>
                        </td>
                        <td className="px-4 py-3.5 hidden lg:table-cell text-xs" style={{ color: "hsl(215,20%,50%)" }}>{formatDate(order.entryDate)}</td>
                        <td className="px-4 py-3.5">
                          <span
                            className="text-xs font-semibold px-2.5 py-1 rounded-full"
                            style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}` }}
                          >
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
