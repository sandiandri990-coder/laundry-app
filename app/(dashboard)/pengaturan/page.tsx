"use client";

import { useState, useEffect } from "react";
import {
  Loader2, Save, Store, Phone, MapPin, MessageCircle, Clock,
  Settings, ShoppingBag, CheckCircle,
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface SettingsData {
  laundryName: string;
  address: string;
  whatsapp: string;
  waTemplateOrder: string;
  waTemplateDicuci: string;
  waTemplate: string;
  currency: string;
  timezone: string;
}

// Variabel yang tersedia di setiap template
const TEMPLATE_VARS = {
  order: [
    { key: "{{Nama}}", desc: "Nama pelanggan" },
    { key: "{{Invoice}}", desc: "Nomor invoice" },
    { key: "{{Barang}}", desc: "Jenis barang" },
    { key: "{{Layanan}}", desc: "Jenis layanan" },
    { key: "{{Total}}", desc: "Total biaya" },
    { key: "{{Estimasi}}", desc: "Tgl estimasi selesai" },
    { key: "{{LinkTracking}}", desc: "Link web tracking customer" },
  ],
  dicuci: [
    { key: "{{Nama}}", desc: "Nama pelanggan" },
    { key: "{{Invoice}}", desc: "Nomor invoice" },
    { key: "{{LinkTracking}}", desc: "Link web tracking customer" },
  ],
  selesai: [
    { key: "{{Nama}}", desc: "Nama pelanggan" },
    { key: "{{Invoice}}", desc: "Nomor invoice" },
    { key: "{{LinkTracking}}", desc: "Link web tracking customer" },
  ],
};

const PREVIEW_DATA = {
  nama: "Budi Santoso",
  invoice: "INV-20260804-0001",
  barang: "Pakaian",
  layanan: "Cuci + Setrika",
  total: "Rp 25.000",
  estimasi: "6 Agustus 2026",
  link: "http://localhost:3000/tracking",
};

function renderPreview(template: string) {
  return template
    .replace(/\{\{Nama\}\}/g, PREVIEW_DATA.nama)
    .replace(/\{\{Invoice\}\}/g, PREVIEW_DATA.invoice)
    .replace(/\{\{Barang\}\}/g, PREVIEW_DATA.barang)
    .replace(/\{\{Layanan\}\}/g, PREVIEW_DATA.layanan)
    .replace(/\{\{Total\}\}/g, PREVIEW_DATA.total)
    .replace(/\{\{Estimasi\}\}/g, PREVIEW_DATA.estimasi)
    .replace(/\{\{LinkTracking\}\}/g, PREVIEW_DATA.link);
}

export default function PengaturanPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<SettingsData>({
    laundryName: "", address: "", whatsapp: "",
    waTemplateOrder: "", waTemplateDicuci: "", waTemplate: "",
    currency: "IDR", timezone: "Asia/Jakarta",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "wa-order" | "wa-selesai">("general");

  useEffect(() => {
    fetch("/api/pengaturan")
      .then((r) => {
        if (!r.ok) throw new Error("Gagal mengambil pengaturan");
        return r.json();
      })
      .then((d) => {
        if (d.settings) {
          setSettings({
            laundryName: d.settings.laundryName || "",
            address: d.settings.address || "",
            whatsapp: d.settings.whatsapp || "",
            waTemplateOrder: d.settings.waTemplateOrder || "",
            waTemplateDicuci: d.settings.waTemplateDicuci || "",
            waTemplate: d.settings.waTemplate || "",
            currency: d.settings.currency || "IDR",
            timezone: d.settings.timezone || "Asia/Jakarta",
          });
        }
      })
      .catch((err) => console.error("Error fetching settings:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/pengaturan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        toast({ title: "Pengaturan disimpan!", description: "Perubahan berhasil disimpan", variant: "success" as "default" });
      } else {
        toast({ title: "Error", description: "Gagal menyimpan pengaturan", variant: "destructive" });
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
          <p className="text-sm" style={{ color: "hsl(215,20%,50%)" }}>Memuat pengaturan...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "general" as const, label: "Umum", icon: Settings, short: "Umum" },
    { id: "wa-order" as const, label: "WA Nota Awal", icon: ShoppingBag, short: "Awal" },
    { id: "wa-selesai" as const, label: "WA Siap Diambil", icon: CheckCircle, short: "Selesai" },
  ];

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Pengaturan</h2>
        <p className="text-sm mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>
          Konfigurasi informasi laundry & template notifikasi WhatsApp otomatis
        </p>
      </div>

      {/* WA Auto Info Banner */}
      <div
        className="rounded-2xl p-4 flex items-start gap-3 glass-card"
      >
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "rgba(16,185,129,0.2)" }}>
          <MessageCircle className="w-4 h-4 text-emerald-400" />
        </div>
        <div>
          <p className="text-sm font-bold text-emerald-300">WhatsApp Otomatis Aktif</p>
          <p className="text-xs mt-0.5" style={{ color: "hsl(215,20%,55%)" }}>
            Sistem akan otomatis membuka WhatsApp untuk mengirim nota ke pelanggan pada: 1) Saat awal order dibuat (berserta link web tracking customer), dan 2) Saat status diubah ke Siap Diambil / Selesai.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 rounded-2xl overflow-hidden p-1 gap-1 bg-white/5 border border-white/10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all"
              style={activeTab === tab.id
                ? { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", boxShadow: "0 4px 12px rgba(99,102,241,0.35)" }
                : { color: "hsl(215,20%,55%)" }
              }
              onMouseEnter={e => { if (activeTab !== tab.id) (e.currentTarget as HTMLButtonElement).style.color = "white"; }}
              onMouseLeave={e => { if (activeTab !== tab.id) (e.currentTarget as HTMLButtonElement).style.color = "hsl(215,20%,55%)"; }}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.short}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="card-dark p-4 sm:p-6 space-y-5">
        {/* === TAB UMUM === */}
        {activeTab === "general" && (
          <>
            <FormField icon={<Store className="w-4 h-4" />} label="Nama Laundry">
              <input
                value={settings.laundryName}
                onChange={(e) => setSettings({ ...settings, laundryName: e.target.value })}
                placeholder="contoh: LAUNDRY KUSUMA"
                className="input-dark w-full px-3.5 py-2.5 text-sm"
              />
            </FormField>

            <FormField icon={<MapPin className="w-4 h-4" />} label="Alamat">
              <textarea
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                rows={2}
                placeholder="Alamat lengkap laundry"
                className="input-dark w-full px-3.5 py-2.5 text-sm resize-none"
              />
            </FormField>

            <FormField icon={<Phone className="w-4 h-4" />} label="Nomor WhatsApp Laundry">
              <input
                value={settings.whatsapp}
                onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                placeholder="contoh: 6281234567890"
                className="input-dark w-full px-3.5 py-2.5 text-sm"
              />
              <p className="text-xs mt-1.5" style={{ color: "hsl(215,20%,40%)" }}>Format: 62 diikuti nomor (tanpa +)</p>
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: "hsl(213,31%,75%)" }}>Mata Uang</label>
                <select value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} className="input-dark w-full px-3.5 py-2.5 text-sm">
                  <option value="IDR">IDR - Rupiah</option>
                </select>
              </div>
              <FormField icon={<Clock className="w-4 h-4" />} label="Zona Waktu">
                <select value={settings.timezone} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} className="input-dark w-full px-3.5 py-2.5 text-sm">
                  <option value="Asia/Jakarta">WIB (Jakarta)</option>
                  <option value="Asia/Makassar">WITA (Makassar)</option>
                  <option value="Asia/Jayapura">WIT (Jayapura)</option>
                </select>
              </FormField>
            </div>
          </>
        )}

        {/* === TAB WA ORDER BARU === */}
        {activeTab === "wa-order" && (
          <WaTemplateTab
            label="Template WA — Order Baru"
            description="Dikirim otomatis ke pelanggan saat order baru berhasil dibuat."
            icon={<ShoppingBag className="w-4 h-4 text-indigo-400" />}
            value={settings.waTemplateOrder}
            onChange={(v) => setSettings({ ...settings, waTemplateOrder: v })}
            vars={TEMPLATE_VARS.order}
            statusEmoji="⏳"
            statusLabel="Antrian"
            statusColor="rgba(245,158,11,0.2)"
            statusText="#fbbf24"
          />
        )}

        {/* === TAB WA SIAP DIAMBIL === */}
        {activeTab === "wa-selesai" && (
          <WaTemplateTab
            label="Template WA — Siap Diambil"
            description="Dikirim otomatis saat status order diubah ke Siap Diambil."
            icon={<CheckCircle className="w-4 h-4 text-emerald-400" />}
            value={settings.waTemplate}
            onChange={(v) => setSettings({ ...settings, waTemplate: v })}
            vars={TEMPLATE_VARS.selesai}
            statusEmoji="✅"
            statusLabel="Siap Diambil"
            statusColor="rgba(16,185,129,0.2)"
            statusText="#6ee7b7"
          />
        )}

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn-primary w-full px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-70 mt-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Menyimpan..." : "Simpan Pengaturan"}
        </button>
      </div>
    </div>
  );
}

function WaTemplateTab({
  label, description, icon, value, onChange, vars, statusEmoji, statusLabel, statusColor, statusText,
}: {
  label: string;
  description: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  vars: { key: string; desc: string }[];
  statusEmoji: string;
  statusLabel: string;
  statusColor: string;
  statusText: string;
}) {
  return (
    <>
      {/* Header info */}
      <div className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "rgba(99,102,241,0.15)" }}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold text-white">{label}</p>
          <p className="text-xs mt-0.5" style={{ color: "hsl(215,20%,50%)" }}>{description}</p>
        </div>
        <div className="ml-auto shrink-0">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ background: statusColor, color: statusText }}>
            {statusEmoji} {statusLabel}
          </span>
        </div>
      </div>

      {/* Template editor */}
      <div>
        <label className="block text-sm font-semibold mb-1.5" style={{ color: "hsl(213,31%,75%)" }}>Isi Pesan</label>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={10}
          className="input-dark w-full px-3.5 py-2.5 text-sm resize-none font-mono"
          placeholder="Tulis template pesan WhatsApp di sini..."
        />
      </div>

      {/* Variables */}
      <div className="rounded-xl p-4" style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
        <p className="text-xs font-bold text-indigo-300 mb-3 uppercase tracking-wider">Variabel yang tersedia:</p>
        <div className="flex flex-wrap gap-2">
          {vars.map((v) => (
            <div key={v.key} className="flex items-center gap-1.5">
              <code className="text-xs px-2 py-1 rounded-lg font-mono cursor-pointer" style={{ background: "rgba(99,102,241,0.2)", color: "#c7d2fe" }}
                onClick={() => onChange(value + v.key)}
                title={`Klik untuk sisipkan ${v.key}`}
              >{v.key}</code>
              <span className="text-xs" style={{ color: "hsl(215,20%,50%)" }}>{v.desc}</span>
            </div>
          ))}
        </div>
        <p className="text-xs mt-2" style={{ color: "hsl(215,20%,40%)" }}>💡 Klik variabel untuk menyisipkan ke template</p>
      </div>

      {/* Preview */}
      {value && (
        <div>
          <p className="text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: "hsl(215,20%,50%)" }}>Preview Pesan:</p>
          <div
            className="rounded-xl p-4 relative"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            {/* WhatsApp bubble style */}
            <div className="flex justify-end">
              <div 
                className="max-w-[85%] rounded-[1.25rem] rounded-tr-sm px-3.5 py-2.5 relative shadow-sm" 
                style={{ background: "#005c4b", color: "#e9edef" }}
              >
                <pre className="text-xs sm:text-sm whitespace-pre-wrap font-sans leading-relaxed">
                  {renderPreview(value)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function FormField({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-semibold mb-1.5" style={{ color: "hsl(213,31%,75%)" }}>
        <span style={{ color: "hsl(215,20%,50%)" }}>{icon}</span>
        {label}
      </label>
      {children}
    </div>
  );
}

