import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { sendWhatsAppBackground } from "@/lib/wa-gateway";
import { buildWhatsAppMessage } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const order = await prisma.laundryOrder.findUnique({
    where: { id },
    include: {
      customer: true,
      serviceType: true,
      itemType: true,
      items: { include: { itemType: true, serviceType: true } },
    },
  });

  if (!order) return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });

  return NextResponse.json({ order });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid" }, { status: 400 });
  }

  const { status } = body;

  if (!status || !["ANTRIAN", "SEDANG_DICUCI", "SIAP_DIAMBIL", "SUDAH_DIAMBIL"].includes(status)) {
    return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  }

  try {
    const order = await prisma.laundryOrder.update({
      where: { id },
      data: { status },
      include: {
        customer: true,
        serviceType: true,
        itemType: true,
        items: { include: { itemType: true, serviceType: true } },
      },
    });

    let waFallback = null;
    if (status === "SIAP_DIAMBIL") {
      const trackingLink = `${req.headers.get("origin") || "http://localhost:3000"}/tracking`;
      const settings = await prisma.settings.findFirst();

      const itemsSummary = order.items && order.items.length > 0
        ? order.items.map((i) => i.itemType?.name || "Barang").join(", ")
        : order.itemType?.name || "Barang";
      const servicesSummary = order.items && order.items.length > 0
        ? Array.from(new Set(order.items.map((i) => i.serviceType?.name || "Layanan"))).join(", ")
        : order.serviceType?.name || "Layanan";

      let readyMessage: string;
      if (settings?.waTemplate) {
        readyMessage = buildWhatsAppMessage(settings.waTemplate, {
          nama: order.customer.name,
          invoice: order.invoiceNumber,
          barang: itemsSummary,
          layanan: servicesSummary,
          total: order.totalPrice,
          linkTracking: trackingLink,
          status: "Siap Diambil",
        });
      } else {
        readyMessage = `Halo *${order.customer.name}* 🎉\n\nKabar gembira! Pakaian Anda dengan nomor nota *${order.invoiceNumber}* sudah SELESAI dan *SIAP DIAMBIL* di toko kami!\n\nSilakan datang ke *${settings?.laundryName || "LAUNDRY KUSUMA"}* untuk mengambil cucian Anda.\n\nCek e-nota di:\n${trackingLink}\n\nTerima kasih! 😊`;
      }

      const waResult = await sendWhatsAppBackground({
        phone: order.customer.whatsapp,
        message: readyMessage,
      });
      if (!waResult.success) waFallback = waResult.fallbackUrl;
    }

    return NextResponse.json({ order, waFallback });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ error: "Gagal memperbarui order" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await prisma.laundryOrder.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json({ error: "Gagal menghapus order" }, { status: 500 });
  }
}
