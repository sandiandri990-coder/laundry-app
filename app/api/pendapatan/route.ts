import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Week start (Senin)
    const dayOfWeek = todayStart.getDay();
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - diffToMonday);

    // Month start
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // Year start
    const yearStart = new Date(now.getFullYear(), 0, 1);

    // Rentang 12 bulan terakhir
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    // OPTIMASI: 1 Query database tunggal untuk semua kalkulasi (menggantikan 23 query sekuensial)
    const orders = await prisma.laundryOrder.findMany({
      where: {
        createdAt: { gte: twelveMonthsAgo },
      },
      select: {
        totalPrice: true,
        createdAt: true,
      },
    });

    let todayTotal = 0;
    let weeklyTotal = 0;
    let monthlyTotal = 0;
    let yearlyTotal = 0;

    // Inisialisasi struktur data 7 hari terakhir
    const dailyMap = new Map<string, { total: number; count: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(todayStart);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      dailyMap.set(dateStr, { total: 0, count: 0 });
    }

    // Inisialisasi struktur data 12 bulan terakhir
    const monthlyMap = new Map<string, { monthLabel: string; total: number; count: number }>();
    for (let i = 11; i >= 0; i--) {
      const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`;
      const label = m.toLocaleString("id-ID", { month: "short", year: "numeric" });
      monthlyMap.set(key, { monthLabel: label, total: 0, count: 0 });
    }

    // Agregasi di memori (instant < 1ms)
    for (const o of orders) {
      const createdAt = new Date(o.createdAt);
      const price = o.totalPrice || 0;

      if (createdAt >= todayStart) todayTotal += price;
      if (createdAt >= weekStart) weeklyTotal += price;
      if (createdAt >= monthStart) monthlyTotal += price;
      if (createdAt >= yearStart) yearlyTotal += price;

      const dateStr = createdAt.toISOString().split("T")[0];
      if (dailyMap.has(dateStr)) {
        const d = dailyMap.get(dateStr)!;
        d.total += price;
        d.count += 1;
      }

      const monthKey = `${createdAt.getFullYear()}-${String(createdAt.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyMap.has(monthKey)) {
        const m = monthlyMap.get(monthKey)!;
        m.total += price;
        m.count += 1;
      }
    }

    const dailyData = Array.from(dailyMap.entries()).map(([date, val]) => ({
      date,
      total: val.total,
      count: val.count,
    }));

    const monthlyData = Array.from(monthlyMap.values()).map((val) => ({
      month: val.monthLabel,
      total: val.total,
      count: val.count,
    }));

    return NextResponse.json({
      today: todayTotal,
      weekly: weeklyTotal,
      monthly: monthlyTotal,
      yearly: yearlyTotal,
      dailyData,
      monthlyData,
    });
  } catch (error) {
    console.error("Gagal memuat data pendapatan:", error);
    return NextResponse.json({ error: "Gagal memuat data pendapatan" }, { status: 500 });
  }
}
