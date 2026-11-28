"use client";

import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Clock,
  WashingMachine,
  CheckCircle,
  DollarSign,
  TrendingUp,
  Users,
  Sparkles,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DashboardStats {
  todayOrders: number;
  antrian: number;
  sedangDicuci: number;
  siapDiambil: number;
  totalCustomers: number;
  todayRevenue: number;
  monthRevenue: number;
}

interface RevenueData {
  dailyData: Array<{ date: string; total: number; count: number }>;
  monthlyData: Array<{ month: string; total: number; count: number }>;
}

const CARD_CONFIGS = [
  {
    key: "todayOrders",
    title: "Order Hari Ini",
    icon: ShoppingBag,
    gradient: "linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)",
    glow: "rgba(99,102,241,0.3)",
    bg: "rgba(99,102,241,0.1)",
    subtitle: "Total transaksi hari ini",
  },
  {
    key: "antrian",
    title: "Antrian",
    icon: Clock,
    gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    glow: "rgba(245,158,11,0.3)",
    bg: "rgba(245,158,11,0.1)",
    subtitle: "Menunggu diproses",
  },
  {
    key: "sedangDicuci",
    title: "Sedang Dicuci",
    icon: WashingMachine,
    gradient: "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)",
    glow: "rgba(6,182,212,0.3)",
    bg: "rgba(6,182,212,0.1)",
    subtitle: "Sedang dalam proses",
  },
  {
    key: "siapDiambil",
    title: "Siap Diambil",
    icon: CheckCircle,
    gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    glow: "rgba(16,185,129,0.3)",
    bg: "rgba(16,185,129,0.1)",
    subtitle: "Siap diambil pelanggan",
  },
  {
    key: "todayRevenue",
    title: "Pendapatan Hari Ini",
    icon: DollarSign,
    gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    glow: "rgba(16,185,129,0.3)",
    bg: "rgba(16,185,129,0.1)",
    subtitle: "Total pendapatan hari ini",
    isCurrency: true,
  },
  {
    key: "monthRevenue",
    title: "Pendapatan Bulan Ini",
    icon: TrendingUp,
    gradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
    glow: "rgba(139,92,246,0.3)",
    bg: "rgba(139,92,246,0.1)",
    subtitle: "Total pendapatan bulan ini",
    isCurrency: true,
  },
  {
    key: "totalCustomers",
    title: "Total Pelanggan",
    icon: Users,
    gradient: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    glow: "rgba(249,115,22,0.3)",
    bg: "rgba(249,115,22,0.1)",
    subtitle: "Pelanggan terdaftar",
  },
];

function StatCard({
  config,
  value,
  loading,
}: {
  config: (typeof CARD_CONFIGS)[0];
  value: number;
  loading: boolean;
}) {
  const Icon = config.icon;
  const displayValue = config.isCurrency ? formatCurrency(value) : value;

  return (
    <div
      className="stat-card rounded-2xl p-5 relative overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow: `0 4px 24px rgba(0,0,0,0.3)`,
        transition: "all 0.3s ease",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = `rgba(${config.glow.match(/[\d.]+/g)?.slice(0,3).join(',')},0.4)`;
        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px ${config.glow}`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.08)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 24px rgba(0,0,0,0.3)";
      }}
    >
      {/* Subtle bg glow */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full opacity-20 blur-xl pointer-events-none"
        style={{ background: config.gradient }}
      />

      <div className="flex items-start justify-between relative">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "hsl(215,20%,50%)" }}>
            {config.title}
          </p>
          {loading ? (
            <div className="skeleton h-8 w-24 rounded-lg mt-1" />
          ) : (
            <p
              className="text-2xl font-extrabold tracking-tight animate-fade-in"
              style={{ color: "hsl(213,31%,94%)" }}
            >
              {displayValue}
            </p>
          )}
          <p className="text-xs mt-1.5" style={{ color: "hsl(215,20%,40%)" }}>
            {config.subtitle}
          </p>
        </div>

        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ml-3"
          style={{ background: config.gradient, boxShadow: `0 4px 16px ${config.glow}` }}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

const formatTooltipCurrency = (value: unknown) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value));

const ChartTooltipStyle = {
  fontSize: 12,
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.1)",
  background: "hsl(222,47%,10%)",
  color: "hsl(213,31%,85%)",
  boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revenue, setRevenue] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, revenueRes] = await Promise.all([
          fetch("/api/dashboard"),
          fetch("/api/pendapatan"),
        ]);
        if (statsRes.ok) {
          setStats(await statsRes.json());
        }
        if (revenueRes.ok) {
          setRevenue(await revenueRes.json());
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("id-ID", { day: "numeric", month: "short" });

  const now = new Date();
  const greeting =
    now.getHours() < 12 ? "Selamat Pagi" : now.getHours() < 17 ? "Selamat Siang" : "Selamat Malam";

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div
        className="rounded-2xl p-5 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(139,92,246,0.15) 100%)",
          border: "1px solid rgba(99,102,241,0.2)",
          boxShadow: "0 4px 24px rgba(99,102,241,0.1)",
        }}
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full opacity-20 blur-2xl pointer-events-none"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }} />
        <div className="flex items-center justify-between relative">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Dashboard</span>
            </div>
            <h2 className="text-xl font-bold text-white">{greeting}! 👋</h2>
            <p className="text-sm mt-0.5" style={{ color: "hsl(215,20%,55%)" }}>
              {now.toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 6px 20px rgba(99,102,241,0.5)" }}
          >
            <WashingMachine className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {CARD_CONFIGS.map((config) => (
          <StatCard
            key={config.key}
            config={config}
            value={(stats as Record<string, number> | null)?.[config.key] ?? 0}
            loading={loading}
          />
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Revenue */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
          }}
        >
          <div className="flex items-center gap-2 mb-5">
            <div className="w-2 h-5 rounded-full" style={{ background: "linear-gradient(to bottom, #6366f1, #8b5cf6)" }} />
            <h3 className="text-sm font-bold text-white">Pendapatan 7 Hari Terakhir</h3>
          </div>
          {loading ? (
            <div className="skeleton h-48 rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={revenue?.dailyData || []}>
                <defs>
                  <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{ fontSize: 10, fill: "hsl(215,20%,50%)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(v) =>
                    new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v)
                  }
                  tick={{ fontSize: 10, fill: "hsl(215,20%,50%)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [formatTooltipCurrency(value), "Pendapatan"]}
                  labelFormatter={(label) => formatDate(String(label))}
                  contentStyle={ChartTooltipStyle}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="url(#lineGrad)"
                  strokeWidth={2.5}
                  dot={{ fill: "#6366f1", r: 4, strokeWidth: 2, stroke: "#8b5cf6" }}
                  activeDot={{ r: 6, fill: "#a5b4fc" }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Monthly Revenue */}
        <div
          className="rounded-2xl p-5"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
          }}
        >
          <div className="flex items-center gap-2 mb-5">
            <div className="w-2 h-5 rounded-full" style={{ background: "linear-gradient(to bottom, #8b5cf6, #7c3aed)" }} />
            <h3 className="text-sm font-bold text-white">Pendapatan 12 Bulan Terakhir</h3>
          </div>
          {loading ? (
            <div className="skeleton h-48 rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={revenue?.monthlyData || []}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 9, fill: "hsl(215,20%,50%)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(v) =>
                    new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v)
                  }
                  tick={{ fontSize: 10, fill: "hsl(215,20%,50%)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value: unknown) => [formatTooltipCurrency(value), "Pendapatan"]}
                  contentStyle={ChartTooltipStyle}
                />
                <Bar dataKey="total" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
