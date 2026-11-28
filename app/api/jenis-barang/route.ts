import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { itemTypeSchema } from "@/lib/validations";
import { getCached, setCached, invalidateCache } from "@/lib/cache";

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cached = getCached("itemTypes");
  if (cached) {
    return NextResponse.json({ itemTypes: cached });
  }

  const itemTypes = await prisma.itemType.findMany({
    orderBy: { name: "asc" },
  });

  setCached("itemTypes", itemTypes, 30000);
  return NextResponse.json({ itemTypes });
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

  const parsed = itemTypeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const itemType = await prisma.itemType.create({
      data: parsed.data,
    });

    invalidateCache("itemTypes");
    return NextResponse.json({ itemType }, { status: 201 });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Nama jenis barang sudah digunakan" }, { status: 400 });
    }
    return NextResponse.json({ error: "Gagal menambahkan jenis barang" }, { status: 500 });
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
        where: { itemTypeId: id },
        data: { itemTypeId: null },
      }),
      prisma.laundryOrder.updateMany({
        where: { itemTypeId: id },
        data: { itemTypeId: null },
      }),
      prisma.itemType.delete({ where: { id } }),
    ]);

    invalidateCache("itemTypes");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Gagal menghapus jenis barang via transaction:", error);
    try {
      await prisma.itemType.delete({ where: { id } });
      invalidateCache("itemTypes");
      return NextResponse.json({ success: true });
    } catch (err2) {
      console.error("Gagal total menghapus jenis barang:", err2);
      return NextResponse.json(
        { error: "Gagal menghapus jenis barang" },
        { status: 500 }
      );
    }
  }
}
