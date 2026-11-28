import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// Public tracking route - no auth required
// Mengembalikan daftar semua order (atau hasil pencarian nama/hp/invoice)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim() || "";

    const whereCondition: Prisma.LaundryOrderWhereInput = {
      status: { not: "SUDAH_DIAMBIL" }, // Otomatis hilang/dihapus dari web tracking jika pesanan sudah diambil customer
    };

    if (query) {
      whereCondition.OR = [
        { invoiceNumber: { contains: query, mode: "insensitive" } },
        { customer: { name: { contains: query, mode: "insensitive" } } },
        { customer: { whatsapp: { contains: query } } },
      ];
    }

    const orders = await prisma.laundryOrder.findMany({
      where: whereCondition,
      include: {
        customer: true,
        serviceType: true,
        itemType: true,
        items: { include: { itemType: true, serviceType: true } },
      },
      orderBy: [
        { createdAt: "desc" },
      ],
      take: 100, // Ambil 100 data terbaru
    });

    // Mask nomor WhatsApp agar tidak mengekspos PII pelanggan di endpoint publik
    const sanitizedOrders = orders.map((order) => ({
      ...order,
      customer: {
        id: order.customer.id,
        name: order.customer.name,
        whatsapp: order.customer.whatsapp
          ? order.customer.whatsapp.length > 7
            ? order.customer.whatsapp.slice(0, 4) + "****" + order.customer.whatsapp.slice(-3)
            : "****"
          : "",
      },
    }));

    return NextResponse.json({ orders: sanitizedOrders });
  } catch (error) {
    console.error("Error fetching tracking data:", error);
    return NextResponse.json({ error: "Gagal memuat data laundry" }, { status: 500 });
  }
}
