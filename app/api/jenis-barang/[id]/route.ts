import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { itemTypeSchema } from "@/lib/validations";
import { invalidateCache } from "@/lib/cache";

export async function PUT(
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

  const parsed = itemTypeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const itemType = await prisma.itemType.update({
      where: { id },
      data: parsed.data,
    });

    invalidateCache("itemTypes");
    return NextResponse.json({ itemType });
  } catch (error: unknown) {
    if ((error as { code?: string })?.code === "P2025") {
      return NextResponse.json({ error: "Jenis barang tidak ditemukan" }, { status: 404 });
    }
    if ((error as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Nama jenis barang sudah digunakan" }, { status: 400 });
    }
    return NextResponse.json({ error: "Gagal memperbarui jenis barang" }, { status: 500 });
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
    // Unlink referensi di transaksi agar penghapusan berhasil tanpa melanggar foreign key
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
