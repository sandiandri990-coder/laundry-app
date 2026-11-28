import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  // Create default admin
  const hashedPassword = await bcrypt.hash("admin123", 10);
  
  await prisma.admin.upsert({
    where: { email: "admin@laundry.com" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@laundry.com",
      password: hashedPassword,
    },
  });

  // Create or update default settings with tracking link template
  const existingSettings = await prisma.settings.findFirst();
  const defaultSettingsData = {
    laundryName: "LAUNDRY KUSUMA",
    address: "Jl. Contoh No. 1, Kota",
    whatsapp: "6281234567890",
    waTemplate:
      "Halo {{Nama}} ✅\n\nLaundry Anda telah selesai diproses dan siap diambil!\n\nNomor Invoice:\n{{Invoice}}\n\nStatus:\n✅ Siap Diambil\n\nSilakan datang ke laundry untuk mengambil cucian Anda.\n\n🔍 Cek detail di:\n{{LinkTracking}}\n\nTerima kasih!",
    waTemplateOrder:
      "Halo {{Nama}} 👋\n\nTerima kasih telah menggunakan layanan kami!\n\nDetail Laundry Anda:\n🧾 Invoice: {{Invoice}}\n👕 Barang: {{Barang}}\n🛎️ Layanan: {{Layanan}}\n💰 Total: {{Total}}\n📅 Estimasi Selesai: {{Estimasi}}\n\nStatus saat ini: ⏳ Antrian\n\n🔍 Cek & Pantau proses laundry Anda secara langsung di:\n{{LinkTracking}}\n\nKami akan segera memproses laundry Anda. Terima kasih!",
    currency: "IDR",
    timezone: "Asia/Jakarta",
  };

  if (existingSettings) {
    await prisma.settings.update({
      where: { id: existingSettings.id },
      data: {
        waTemplate: defaultSettingsData.waTemplate,
        waTemplateOrder: defaultSettingsData.waTemplateOrder,
      },
    });
  } else {
    await prisma.settings.create({ data: defaultSettingsData });
  }

  // Create default service types with exact rates per kg
  await prisma.serviceType.upsert({
    where: { name: "Cuci" },
    update: { price: 3500 },
    create: { name: "Cuci", price: 3500 },
  });
  await prisma.serviceType.upsert({
    where: { name: "Setrika" },
    update: { price: 1000 },
    create: { name: "Setrika", price: 1000 },
  });
  await prisma.serviceType.upsert({
    where: { name: "Cuci + Setrika" },
    update: { price: 5000 },
    create: { name: "Cuci + Setrika", price: 5000 },
  });
  await prisma.serviceType.upsert({
    where: { name: "Cuci Satuan" },
    update: { price: 0 },
    create: { name: "Cuci Satuan", price: 0 },
  });

  // Create default item types
  const items = [
    { name: "Pakaian", priceType: "PER_KG" as const, price: 0 },
    { name: "Helm", priceType: "PER_UNIT" as const, price: 20000 },
    { name: "Sepatu", priceType: "PER_UNIT" as const, price: 35000 },
    { name: "Jas", priceType: "PER_UNIT" as const, price: 30000 },
    { name: "Boneka", priceType: "PER_UNIT" as const, price: 25000 },
    { name: "Selimut", priceType: "PER_UNIT" as const, price: 25000 },
    { name: "Jaket", priceType: "PER_UNIT" as const, price: 30000 },
    { name: "Karpet", priceType: "PER_UNIT" as const, price: 20000 },
    { name: "Gorden", priceType: "PER_KG" as const, price: 12000 },
  ];

  for (const item of items) {
    await prisma.itemType.upsert({
      where: { name: item.name },
      update: { priceType: item.priceType, price: item.price },
      create: item,
    });
  }

  console.log("✅ Seed completed!");
  console.log("📧 Admin Email: admin@laundry.com");
  console.log("🔑 Admin Password: admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
