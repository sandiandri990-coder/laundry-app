import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// Lookup customer by WhatsApp for auto-fill
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const whatsapp = searchParams.get("whatsapp");

    if (!whatsapp) return NextResponse.json({ customer: null });

    const rawPhone = whatsapp.replace(/\D/g, "");
    if (!rawPhone) return NextResponse.json({ customer: null });

    // Format 08/8 -> 628 agar lookup tetap jalan meski user ngetik 08 atau tanpa awalan 0
    let formattedWhatsapp = rawPhone;
    if (formattedWhatsapp.startsWith("08")) {
      formattedWhatsapp = "628" + formattedWhatsapp.slice(2);
    } else if (formattedWhatsapp.startsWith("8")) {
      formattedWhatsapp = "62" + formattedWhatsapp;
    }

    const customer = await prisma.customer.findUnique({
      where: { whatsapp: formattedWhatsapp },
    });

    return NextResponse.json({ customer });
  } catch (error) {
    console.error("Gagal lookup customer:", error);
    return NextResponse.json({ customer: null });
  }
}
