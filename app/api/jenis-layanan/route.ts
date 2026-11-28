import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { serviceTypeSchema } from "@/lib/validations";
import { getCached, setCached, invalidateCache } from "@/lib/cache";

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cached = getCached("serviceTypes");
  if (cached) {
    return NextResponse.json({ serviceTypes: cached });
  }

  const serviceTypes = await prisma.serviceType.findMany({
    orderBy: { name: "asc" },
  });
  setCached("serviceTypes", serviceTypes, 30000);
  return NextResponse.json({ serviceTypes });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid" }, { status: 400 });
  }

  const parsed = serviceTypeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const serviceType = await prisma.serviceType.create({
      data: parsed.data,
    });

    invalidateCache("serviceTypes");
    return NextResponse.json({ serviceType }, { status: 201 });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Nama layanan sudah digunakan" }, { status: 400 });
    }
    return NextResponse.json({ error: "Gagal menambahkan layanan" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid" }, { status: 400 });
  }

  const { id, name, price } = body;
  if (!id) return NextResponse.json({ error: "ID layanan diperlukan" }, { status: 400 });

  if (name !== undefined && (typeof name !== "string" || name.trim().length === 0)) {
    return NextResponse.json({ error: "Nama layanan tidak boleh kosong" }, { status: 400 });
  }

  let parsedPrice: number | undefined;
  if (price !== undefined) {
    parsedPrice = Number(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return NextResponse.json({ error: "Harga layanan tidak valid" }, { status: 400 });
    }
  }

  try {
    const serviceType = await prisma.serviceType.update({
      where: { id },
      data: {
        ...(name ? { name: name.trim() } : {}),
        ...(parsedPrice !== undefined ? { price: parsedPrice } : {}),
      },
    });

    invalidateCache("serviceTypes");
    return NextResponse.json({ serviceType });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json({ error: "Layanan tidak ditemukan" }, { status: 404 });
    }
    if ((error as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Nama layanan sudah digunakan" }, { status: 400 });
    }
    return NextResponse.json({ error: "Gagal memperbarui layanan" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID diperlukan" }, { status: 400 });

  try {
    await prisma.$transaction([
      prisma.orderItem.updateMany({
        where: { serviceTypeId: id },
        data: { serviceTypeId: null },
      }),
      prisma.laundryOrder.updateMany({
        where: { serviceTypeId: id },
        data: { serviceTypeId: null },
      }),
      prisma.serviceType.delete({ where: { id } }),
    ]);

    invalidateCache("serviceTypes");
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json({ error: "Layanan tidak ditemukan" }, { status: 404 });
    }
    console.error("Gagal menghapus jenis layanan:", error);
    return NextResponse.json({ error: "Gagal menghapus jenis layanan" }, { status: 500 });
  }
}
