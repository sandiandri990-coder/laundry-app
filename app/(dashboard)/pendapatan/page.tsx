"use client";

import { useState, useEffect } from "react";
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
import { TrendingUp, DollarSign, Calendar, CalendarDays } from "lucide-react";

interface RevenueData {
  today: number;
  weekly: number;
  monthly: number;
  yearly: number;
  dailyData: Array<{ date: string; total: number; count: number }>;
  monthlyData: Array<{ month: string; total: number; count: number }>;
}

export default function PendapatanPage() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"daily" | "monthly">("daily");

  useEffect(() => {
    fetch("/api/pendapatan")
      .then((r) => {
        if (!r.ok) throw new Error("Gagal mengambil data pendapatan");
        return r.json();
      })
      .then((d) => { setData(d); })
      .catch((err) => console.error("Error fetching pendapatan:", err))
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  };

  const tooltipCurrency = (value: unknown) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(Number(value));

  const cards = [
    { title: "Hari Ini", value: data?.today ?? 0, icon: DollarSign, color: "bg-blue-100 text-blue-600" },
    { title: "Minggu Ini", value: data?.weekly ?? 0, icon: Calendar, color: "bg-emerald-100 text-emerald-600" },
    { title: "Bulan Ini", value: data?.monthly ?? 0, icon: CalendarDays, color: "bg-purple-100 text-purple-600" },
    { title: "Tahun Ini", value: data?.yearly ?? 0, icon: TrendingUp, color: "bg-orange-100 text-orange-600" },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="stat-card bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{card.title}</p>
                  {loading ? (
                    <div className="skeleton h-7 w-28 rounded mt-2" />
                  ) : (
                    <p className="text-xl font-bold text-gray-900 mt-1">{formatCurrency(card.value)}</p>
                  )}
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-semibold text-gray-900">Grafik Pendapatan</h3>
          <div className="flex rounded-lg border border-gray-200 overflow-hidden">
            <button
              onClick={() => setView("daily")}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${view === "daily" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
            >
              7 Hari
            </button>
            <button
              onClick={() => setView("monthly")}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${view === "monthly" ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"}`}
            >
              12 Bulan
            </button>
          </div>
        </div>

        {loading ? (
          <div className="skeleton h-64 rounded-lg" />
        ) : view === "daily" ? (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data?.dailyData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fontSize: 11 }} tickLine={false} />
              <YAxis tickFormatter={(v) => new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v)} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: unknown) => [tooltipCurrency(v), "Pendapatan"]} labelFormatter={(l) => formatDate(String(l))} contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Line type="monotone" dataKey="total" stroke="#2563eb" strokeWidth={2.5} dot={{ fill: "#2563eb", r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data?.monthlyData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} />
              <YAxis tickFormatter={(v) => new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v)} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: unknown) => [tooltipCurrency(v), "Pendapatan"]} contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e5e7eb" }} />
              <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
