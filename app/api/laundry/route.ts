import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { laundryOrderSchema } from "@/lib/validations";
import {
  generateInvoiceNumber,
  calculateTotalPrice,
  calculateEffectiveUnitPrice,
  formatDateTime,
  calculatePackageFinishDate,
  formatFinishDate,
  buildWhatsAppMessage,
} from "@/lib/utils";
import { sendWhatsAppBackground } from "@/lib/wa-gateway";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 10)); // Batasi maksimal 100 baris
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {};

  if (status === "ACTIVE") {
    where.status = { not: "SUDAH_DIAMBIL" };
  } else if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { invoiceNumber: { contains: search, mode: "insensitive" } },
      { customer: { name: { contains: search, mode: "insensitive" } } },
      { customer: { whatsapp: { contains: search } } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.laundryOrder.findMany({
      where,
      include: {
        customer: true,
        serviceType: true,
        itemType: true,
        items: {
          include: {
            itemType: true,
            serviceType: true,
          },
        },
      },
      orderBy: [
        { status: "asc" },
        { createdAt: "desc" }
      ],
      skip,
      take: limit,
    }),
    prisma.laundryOrder.count({ where }),
  ]);

  return NextResponse.json({ orders, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = laundryOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const {
      customerName,
      customerWhatsapp: rawWhatsapp,
      packageName = "Reguler (3 Hari)",
      notes,
      items,
      itemTypeId,
      serviceTypeId,
      weight,
      quantity,
    } = parsed.data;

    // Normalisasi daftar item (bisa array items atau fallback single item)
    const rawItems = items && items.length > 0
      ? items
      : itemTypeId
      ? [{ itemTypeId, serviceTypeId, weight, quantity }]
      : [];

    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Minimal harus ada 1 barang cucian" }, { status: 400 });
    }

    let customerWhatsapp = rawWhatsapp.replace(/\D/g, "");
    if (customerWhatsapp.startsWith("08")) {
      customerWhatsapp = "628" + customerWhatsapp.slice(2);
    } else if (customerWhatsapp.startsWith("8")) {
      customerWhatsapp = "62" + customerWhatsapp;
    }

    // Upsert customer
    const customer = await prisma.customer.upsert({
      where: { whatsapp: customerWhatsapp },
      update: { name: customerName },
      create: { name: customerName, whatsapp: customerWhatsapp },
    });

    // Ambil master item dan service
    const allItemTypes = await prisma.itemType.findMany();
    const itemTypeMap = new Map(allItemTypes.map((it) => [it.id, it]));

    const allServiceTypes = await prisma.serviceType.findMany();
    const serviceTypeMap = new Map(allServiceTypes.map((st) => [st.id, st]));

    let cuciSatuan = await prisma.serviceType.findFirst({
      where: { name: { in: ["Cuci Satuan", "Satuan"] } },
    });
    if (!cuciSatuan) {
      cuciSatuan = await prisma.serviceType.create({ data: { name: "Cuci Satuan", price: 0 } });
    }
    serviceTypeMap.set(cuciSatuan.id, cuciSatuan);

    // Durasi paket cuma bisa dipilih untuk pakaian. Jika tidak ada pakaian dalam nota, paket otomatis Reguler
    const hasPakaian = rawItems.some((it) => {
      const item = itemTypeMap.get(it.itemTypeId);
      return item && (item.priceType === "PER_KG" || item.name.toLowerCase().includes("pakaian"));
    });
    const effectivePackageName = hasPakaian ? (packageName || "Reguler (3 Hari)") : "Reguler (3 Hari)";

    const processedItems: {
      itemTypeId: string;
      serviceTypeId: string;
      weight: number | null;
      quantity: number | null;
      price: number;
      subtotal: number;
    }[] = [];

    let orderTotalPrice = 0;
    let orderTotalWeight = 0;
    let orderTotalQuantity = 0;

    for (const rawIt of rawItems) {
      const itemType = itemTypeMap.get(rawIt.itemTypeId);
      if (!itemType) {
        return NextResponse.json({ error: `Jenis barang tidak ditemukan: ${rawIt.itemTypeId}` }, { status: 404 });
      }

      // Jika item satuan (PER_UNIT), layanannya otomatis Cuci Satuan
      let finalServiceTypeId = rawIt.serviceTypeId;
      if (itemType.priceType === "PER_UNIT" || !finalServiceTypeId) {
        finalServiceTypeId = cuciSatuan.id;
      }
      const serviceType = serviceTypeMap.get(finalServiceTypeId);

      const isPakaian = itemType.priceType === "PER_KG" || itemType.name.toLowerCase().includes("pakaian");

      // Hitung tarif unit efektif:
      // - Pakaian: tarif layanan (Cuci: 3500, Setrika: 1000, Cuci+Setrika: 5000) + surcharge paket (Instan: +3000, Express: +1000, Reguler: +0)
      // - Satuan: tarif murni item satuan (tanpa surcharge paket)
      const unitPrice = calculateEffectiveUnitPrice({
        priceType: itemType.priceType,
        itemPrice: itemType.price,
        serviceName: serviceType?.name,
        servicePrice: serviceType?.price,
        packageName: effectivePackageName,
        isPakaian,
      });

      const subtotal = calculateTotalPrice(
        itemType.priceType,
        unitPrice,
        rawIt.weight,
        rawIt.quantity
      );

      orderTotalPrice += subtotal;
      if (rawIt.weight) orderTotalWeight += rawIt.weight;
      if (rawIt.quantity) orderTotalQuantity += rawIt.quantity;

      processedItems.push({
        itemTypeId: itemType.id,
        serviceTypeId: finalServiceTypeId,
        weight: rawIt.weight !== null && rawIt.weight !== undefined ? Number(rawIt.weight) : null,
        quantity: rawIt.quantity !== null && rawIt.quantity !== undefined ? Math.round(Number(rawIt.quantity)) : null,
        price: unitPrice,
        subtotal,
      });
    }

    // Generate invoice number
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(todayStart.getTime() + 86400000);

    const todayCount = await prisma.laundryOrder.count({
      where: {
        createdAt: { gte: todayStart, lt: todayEnd },
      },
    });

    // Hitung estimasi selesai berdasarkan paket (efektif)
    const finishDate = calculatePackageFinishDate(today, effectivePackageName);
    let estimationDays = 3;
    if (effectivePackageName.includes("6 Jam") || effectivePackageName.includes("Instan")) {
      estimationDays = 0;
    } else if (effectivePackageName.includes("24 Jam") || effectivePackageName.includes("Express") || effectivePackageName.includes("Espress")) {
      estimationDays = 1;
    } else {
      estimationDays = 3;
    }

    // Simpan order beserta rincian OrderItem (bisa gabungan satuan & kiloan)
    const primaryItem = processedItems[0];
    let order;
    let attempts = 0;
    while (attempts < 5) {
      try {
        const currentInvoiceNumber = generateInvoiceNumber(today, todayCount + 1 + attempts);
        order = await prisma.laundryOrder.create({
          data: {
            invoiceNumber: currentInvoiceNumber,
            customerId: customer.id,
            serviceTypeId: primaryItem.serviceTypeId,
            itemTypeId: primaryItem.itemTypeId,
            packageName: effectivePackageName,
            weight: orderTotalWeight > 0 ? orderTotalWeight : null,
            quantity: orderTotalQuantity > 0 ? Math.round(orderTotalQuantity) : null,
            totalPrice: orderTotalPrice,
            notes: notes ?? null,
            estimationDays,
            entryDate: today,
            finishDate,
            status: "ANTRIAN",
            items: {
              create: processedItems.map((p) => ({
                itemTypeId: p.itemTypeId,
                serviceTypeId: p.serviceTypeId,
                weight: p.weight,
                quantity: p.quantity,
                price: p.price,
                totalPrice: p.subtotal,
              })),
            },
          },
          include: {
            customer: true,
            serviceType: true,
            itemType: true,
            items: {
              include: {
                itemType: true,
                serviceType: true,
              },
            },
          },
        });
        break;
      } catch (err: unknown) {
        const prismaErr = err as { code?: string };
        if (prismaErr?.code === "P2002" && attempts < 4) {
          attempts++;
          continue;
        }
        throw err;
      }
    }

    if (!order) {
      return NextResponse.json({ error: "Gagal membuat pesanan laundry" }, { status: 500 });
    }

    // Handle background WA message
    const settings = await prisma.settings.findFirst();
    let waFallback = null;
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const trackingLink = `${origin}/tracking`;

    const estimasiFormatted = formatFinishDate(finishDate, order.packageName);
    const formatCurrencyStr = (val: number) =>
      new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(val);

    const itemsListFormatted = order.items
      .map((it, idx) => {
        const itemName = it.itemType?.name || "Barang";
        const serviceName = it.serviceType?.name || "Cuci";
        const detail =
          it.itemType?.priceType === "PER_KG"
            ? `${it.weight || 0} Kg × ${formatCurrencyStr(it.price)}/Kg (${serviceName})`
            : `${it.quantity || 1} pcs × ${formatCurrencyStr(it.price)}/pcs`;
        return `${idx + 1}. *${itemName}* (${detail}) : ${formatCurrencyStr(it.totalPrice)}`;
      })
      .join("\n");

    const defaultOrderMessage = `Halo *${order.customer.name}* 👋
Terima kasih telah mempercayakan laundry Anda pada *${settings?.laundryName || "LAUNDRY KUSUMA"}*!

Berikut adalah rincian nota Anda:
➖➖➖➖➖➖➖➖➖➖➖➖
🧾 *No. Nota:* {{Invoice}}
📅 *Tanggal:* ${formatDateTime(new Date())}
⚡ *Paket:* {{Layanan}}

📋 *Rincian Cucian:*
{{Barang}}

💰 *Total Biaya:* {{Total}}
⏱️ *Estimasi Selesai:* {{Estimasi}}
➖➖➖➖➖➖➖➖➖➖➖➖

Silakan simpan pesan ini sebagai bukti. 
Anda dapat memantau status cucian Anda secara *real-time* melalui tautan berikut:
{{LinkTracking}}

Kami akan segera menghubungi Anda apabila cucian sudah siap diambil! 😊`;

    const templateToUse = settings?.waTemplateOrder || defaultOrderMessage;
    const message = buildWhatsAppMessage(templateToUse, {
      nama: order.customer.name,
      invoice: order.invoiceNumber,
      barang: itemsListFormatted,
      layanan: order.packageName || "Reguler (3 Hari)",
      total: orderTotalPrice,
      estimasi: estimasiFormatted,
      linkTracking: trackingLink,
    });

    const waResult = await sendWhatsAppBackground({
      phone: order.customer.whatsapp,
      message,
    });
    if (!waResult.success) waFallback = waResult.fallbackUrl;

    return NextResponse.json({ order, waFallback }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
