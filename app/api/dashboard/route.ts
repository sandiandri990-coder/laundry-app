import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      todayOrders,
      antrian,
      sedangDicuci,
      siapDiambil,
      totalCustomers,
      todayRevenue,
      monthRevenue,
    ] = await Promise.all([
      prisma.laundryOrder.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.laundryOrder.count({ where: { status: "ANTRIAN" } }),
      prisma.laundryOrder.count({ where: { status: "SEDANG_DICUCI" } }),
      prisma.laundryOrder.count({ where: { status: "SIAP_DIAMBIL" } }),
      prisma.customer.count(),
      prisma.laundryOrder.aggregate({
        where: { createdAt: { gte: todayStart } },
        _sum: { totalPrice: true },
      }),
      prisma.laundryOrder.aggregate({
        where: {
          createdAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), 1),
          },
        },
        _sum: { totalPrice: true },
      }),
    ]);

    return NextResponse.json({
      todayOrders,
      antrian,
      sedangDicuci,
      siapDiambil,
      totalCustomers,
      todayRevenue: todayRevenue._sum.totalPrice ?? 0,
      monthRevenue: monthRevenue._sum.totalPrice ?? 0,
    });
  } catch (error) {
    console.error("Gagal memuat data dashboard:", error);
    return NextResponse.json({ error: "Gagal memuat data dashboard" }, { status: 500 });
  }
}
