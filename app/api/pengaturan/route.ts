import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { settingsSchema } from "@/lib/validations";
import { getCached, setCached, invalidateCache } from "@/lib/cache";

export async function GET() {
  const cached = getCached("settings");
  if (cached) {
    return NextResponse.json({ settings: cached });
  }

  const settings = await prisma.settings.findFirst();
  setCached("settings", settings, 60000);
  return NextResponse.json({ settings });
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

  const parsed = settingsSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const existing = await prisma.settings.findFirst();

    const settings = existing
      ? await prisma.settings.update({
          where: { id: existing.id },
          data: parsed.data,
        })
      : await prisma.settings.create({
          data: parsed.data,
        });

    invalidateCache("settings");
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Gagal menyimpan pengaturan:", error);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan" }, { status: 500 });
  }
}
