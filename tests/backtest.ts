import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";
import {
  calculateEffectiveUnitPrice,
  calculateTotalPrice,
  getPackageSurcharge,
  getClothesServiceBasePrice,
  generateInvoiceNumber,
  formatCurrency,
  formatDate,
  formatFinishDate,
  generateWhatsAppLink,
  buildWhatsAppMessage,
  getStatusLabel,
  LAUNDRY_PACKAGES,
} from "../lib/utils";
import { setCached, getCached, invalidateCache } from "../lib/cache";
import { laundryOrderSchema, itemTypeSchema, serviceTypeSchema } from "../lib/validations";

interface TestResult {
  suite: string;
  test: string;
  passed: boolean;
  error?: string;
  details?: unknown;
}

const results: TestResult[] = [];

function assert(condition: boolean, suite: string, test: string, details?: unknown) {
  if (condition) {
    results.push({ suite, test, passed: true, details });
    console.log(`  ✅ [PASS] ${test}`);
  } else {
    results.push({ suite, test, passed: false, details });
    console.error(`  ❌ [FAIL] ${test}`, details ?? "");
  }
}

async function runBacktest() {
  console.log("\n==================================================");
  console.log("   LAUNDRY APP - COMPREHENSIVE BACKTEST SUITE   ");
  console.log("==================================================\n");

  // ---------------------------------------------------------------------------
  // SUITE 1: Database & Admin Authentication
  // ---------------------------------------------------------------------------
  console.log("▶ SUITE 1: Database & Admin Authentication");
  try {
    const admin = await prisma.admin.findUnique({
      where: { email: "admin@laundry.com" },
    });
    assert(admin !== null, "Auth", "Admin user exists in database");

    if (admin) {
      const isPasswordValid = await bcrypt.compare("admin123", admin.password);
      assert(isPasswordValid, "Auth", "Admin password 'admin123' validates correctly");
    }

    const settings = await prisma.settings.findFirst();
    assert(settings !== null, "Auth", "Settings exist in database");
    assert(typeof settings?.laundryName === "string" && settings.laundryName.length > 0, "Auth", `Laundry name is configured: ${settings?.laundryName}`);
  } catch (e: unknown) {
    assert(false, "Auth", "Database connection and authentication check", (e as Error).message);
  }

  // ---------------------------------------------------------------------------
  // SUITE 2: Pricing Logic & Formulas (Crucial Business Rule)
  // ---------------------------------------------------------------------------
  console.log("\n▶ SUITE 2: Pricing Logic & Pakaian Special Rules");

  // A. Pakaian + Cuci (3500)
  const cuciReguler = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Cuci",
    servicePrice: 3500,
    packageName: "Reguler (3 Hari)",
    isPakaian: true,
  });
  assert(cuciReguler === 3500, "Pricing", "Pakaian Cuci Reguler = Rp 3.500/Kg", { got: cuciReguler });

  const cuciExpress = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Cuci",
    servicePrice: 3500,
    packageName: "Express (24 Jam)",
    isPakaian: true,
  });
  assert(cuciExpress === 4500, "Pricing", "Pakaian Cuci Express (+1000) = Rp 4.500/Kg", { got: cuciExpress });

  const cuciInstan = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Cuci",
    servicePrice: 3500,
    packageName: "Instan (6 Jam)",
    isPakaian: true,
  });
  assert(cuciInstan === 6500, "Pricing", "Pakaian Cuci Instan (+3000) = Rp 6.500/Kg", { got: cuciInstan });

  // B. Pakaian + Setrika (1000)
  const setrikaReguler = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Setrika",
    servicePrice: 1000,
    packageName: "Reguler (3 Hari)",
    isPakaian: true,
  });
  assert(setrikaReguler === 1000, "Pricing", "Pakaian Setrika Reguler = Rp 1.000/Kg", { got: setrikaReguler });

  const setrikaExpress = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Setrika",
    servicePrice: 1000,
    packageName: "Express (24 Jam)",
    isPakaian: true,
  });
  assert(setrikaExpress === 2000, "Pricing", "Pakaian Setrika Express (+1000) = Rp 2.000/Kg", { got: setrikaExpress });

  // C. Pakaian + Cuci + Setrika (5000)
  const cuciSetrikaReguler = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Cuci + Setrika",
    servicePrice: 5000,
    packageName: "Reguler (3 Hari)",
    isPakaian: true,
  });
  assert(cuciSetrikaReguler === 5000, "Pricing", "Pakaian Cuci+Setrika Reguler = Rp 5.000/Kg", { got: cuciSetrikaReguler });

  const cuciSetrikaExpress = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Cuci + Setrika",
    servicePrice: 5000,
    packageName: "Express (24 Jam)",
    isPakaian: true,
  });
  assert(cuciSetrikaExpress === 6000, "Pricing", "Pakaian Cuci+Setrika Express (+1000) = Rp 6.000/Kg", { got: cuciSetrikaExpress });

  const cuciSetrikaInstan = calculateEffectiveUnitPrice({
    priceType: "PER_KG",
    itemPrice: 0,
    serviceName: "Cuci + Setrika",
    servicePrice: 5000,
    packageName: "Instan (6 Jam)",
    isPakaian: true,
  });
  assert(cuciSetrikaInstan === 8000, "Pricing", "Pakaian Cuci+Setrika Instan (+3000) = Rp 8.000/Kg", { got: cuciSetrikaInstan });

  // D. Satuan Items (Fixed unit prices, NO package surcharge)
  const helmUnitPrice = calculateEffectiveUnitPrice({
    priceType: "PER_UNIT",
    itemPrice: 15000,
    packageName: "Instan (6 Jam)", // Even if instant is selected, satuan has no duration surcharge
    isPakaian: false,
  });
  assert(helmUnitPrice === 15000, "Pricing", "Satuan (Helm Rp 15.000) has no duration surcharge", { got: helmUnitPrice });

  // E. Multi-item Total Calculation
  // 3.5 Kg Pakaian Cuci+Setrika Express (6000) + 2 Helm (15000)
  const pakaianTotal = calculateTotalPrice("PER_KG", cuciSetrikaExpress, 3.5, null);
  const helmTotal = calculateTotalPrice("PER_UNIT", helmUnitPrice, null, 2);
  const combinedTotal = pakaianTotal + helmTotal;
  assert(pakaianTotal === 21000, "Pricing", "3.5 Kg Pakaian @ 6000 = Rp 21.000", { got: pakaianTotal });
  assert(helmTotal === 30000, "Pricing", "2 pcs Helm @ 15000 = Rp 30.000", { got: helmTotal });
  assert(combinedTotal === 51000, "Pricing", "Combined Order Total = Rp 51.000", { got: combinedTotal });

  // ---------------------------------------------------------------------------
  // SUITE 3: In-Memory Cache
  // ---------------------------------------------------------------------------
  console.log("\n▶ SUITE 3: In-Memory Cache Performance & Invalidation");
  setCached("test_key", { test: 123 }, 5000);
  const cachedVal = getCached<{ test: number }>("test_key");
  assert(cachedVal?.test === 123, "Cache", "setCached and getCached work properly");

  invalidateCache("test_key");
  const invalidatedVal = getCached("test_key");
  assert(invalidatedVal === null, "Cache", "invalidateCache removes entry correctly");

  // ---------------------------------------------------------------------------
  // SUITE 4: Zod Validations & Phone Normalization
  // ---------------------------------------------------------------------------
  console.log("\n▶ SUITE 4: Validations & Phone Formatting");

  // Valid order input
  const validOrder = laundryOrderSchema.safeParse({
    customerName: "Budi Kusuma",
    customerWhatsapp: "0812-3456-7890",
    packageName: "Express (24 Jam)",
    items: [
      { itemTypeId: "item-1", serviceTypeId: "svc-1", weight: 2.5 },
      { itemTypeId: "item-2", serviceTypeId: null, quantity: 2 },
    ],
  });
  assert(validOrder.success, "Validation", "Order with dashed WhatsApp and multi-items passes validation");

  // With plus sign and spaces
  const plusPhoneOrder = laundryOrderSchema.safeParse({
    customerName: "Dewi Lestari",
    customerWhatsapp: "+62 812 9876 5432",
    items: [{ itemTypeId: "item-1", serviceTypeId: "svc-1", weight: 3.0 }],
  });
  assert(plusPhoneOrder.success, "Validation", "Order with '+62 ...' and spaces passes validation");

  // Invalid: missing customer name
  const invalidNameOrder = laundryOrderSchema.safeParse({
    customerName: "",
    customerWhatsapp: "081234567890",
    items: [{ itemTypeId: "item-1", weight: 1 }],
  });
  assert(!invalidNameOrder.success, "Validation", "Empty customer name is correctly rejected");

  // ---------------------------------------------------------------------------
  // SUITE 5: WhatsApp Template Message Builder
  // ---------------------------------------------------------------------------
  console.log("\n▶ SUITE 5: WhatsApp Message Formatter");

  const waTemplate = "Halo {{Nama}} 👋\nInvoice: {{Invoice}}\nBarang: {{Barang}}\nTotal: {{Total}}\nTracking: {{LinkTracking}}";
  const builtMessage = buildWhatsAppMessage(waTemplate, {
    nama: "Andi",
    invoice: "INV-20261108-0001",
    barang: "Pakaian Kiloan",
    total: 25000,
    linkTracking: "http://localhost:3000/tracking",
  });
  assert(builtMessage.includes("Halo Andi 👋"), "WA", "Placeholder {{Nama}} replaced correctly");
  assert(builtMessage.includes("INV-20261108-0001"), "WA", "Placeholder {{Invoice}} replaced correctly");
  assert(builtMessage.includes("Rp"), "WA", "Placeholder {{Total}} formatted as currency");
  assert(builtMessage.includes("http://localhost:3000/tracking"), "WA", "Placeholder {{LinkTracking}} replaced correctly");

  const waLink = generateWhatsAppLink("081234567890", "Halo test");
  assert(waLink.startsWith("https://wa.me/6281234567890?text="), "WA", "generateWhatsAppLink formats 08... to 628... correctly");

  // ---------------------------------------------------------------------------
  // SUITE 6: Database CRUD & Transactions (End-to-End Simulation)
  // ---------------------------------------------------------------------------
  console.log("\n▶ SUITE 6: Database End-to-End Order Lifecycle");

  let testCustomerId = "";
  let testOrderId = "";
  let testItemTypeId = "";
  let testServiceTypeId = "";

  try {
    // 1. Create temporary Item Type & Service Type
    const testItem = await prisma.itemType.create({
      data: {
        name: `Test Item ${Date.now()}`,
        priceType: "PER_UNIT",
        price: 20000,
      },
    });
    testItemTypeId = testItem.id;
    assert(Boolean(testItem.id), "CRUD", `Created test item type: ${testItem.name}`);

    const testService = await prisma.serviceType.create({
      data: {
        name: `Test Layanan ${Date.now()}`,
        price: 4000,
      },
    });
    testServiceTypeId = testService.id;
    assert(Boolean(testService.id), "CRUD", `Created test service type: ${testService.name}`);

    // 2. Duplicate prevention (P2002 check)
    let duplicateCaught = false;
    try {
      await prisma.itemType.create({
        data: { name: testItem.name, priceType: "PER_UNIT", price: 20000 },
      });
    } catch (err: unknown) {
      if ((err as { code?: string })?.code === "P2002") {
        duplicateCaught = true;
      }
    }
    assert(duplicateCaught, "CRUD", "Unique constraint properly catches duplicate ItemType name");

    // 3. Upsert Customer with 08 phone -> stored as 628
    const rawPhone = "0899" + Math.floor(10000000 + Math.random() * 90000000);
    const normalizedPhone = "62899" + rawPhone.slice(4);

    const customer = await prisma.customer.upsert({
      where: { whatsapp: normalizedPhone },
      update: { name: "Tester Automated" },
      create: { name: "Tester Automated", whatsapp: normalizedPhone },
    });
    testCustomerId = customer.id;
    assert(customer.whatsapp === normalizedPhone, "CRUD", `Customer created with normalized phone: ${customer.whatsapp}`);

    // 4. Create Multi-Item Laundry Order
    const testInvoice = `TEST-${Date.now()}`;
    const order = await prisma.laundryOrder.create({
      data: {
        invoiceNumber: testInvoice,
        customerId: customer.id,
        serviceTypeId: testService.id,
        itemTypeId: testItem.id,
        packageName: "Express (24 Jam)",
        totalPrice: 40000,
        estimationDays: 1,
        finishDate: new Date(Date.now() + 24 * 3600 * 1000),
        status: "ANTRIAN",
        items: {
          create: [
            {
              itemTypeId: testItem.id,
              serviceTypeId: testService.id,
              quantity: 2,
              price: 20000,
              totalPrice: 40000,
            },
          ],
        },
      },
      include: {
        customer: true,
        items: { include: { itemType: true, serviceType: true } },
      },
    });
    testOrderId = order.id;
    assert(order.items.length === 1, "CRUD", `Order created with 1 OrderItem subtotal: ${order.totalPrice}`);

    // 5. Status Transition: ANTRIAN -> SEDANG_DICUCI -> SIAP_DIAMBIL -> SUDAH_DIAMBIL
    const updatedStatus1 = await prisma.laundryOrder.update({
      where: { id: order.id },
      data: { status: "SEDANG_DICUCI" },
    });
    assert(updatedStatus1.status === "SEDANG_DICUCI", "CRUD", "Order status transitioned to SEDANG_DICUCI");

    const updatedStatus2 = await prisma.laundryOrder.update({
      where: { id: order.id },
      data: { status: "SIAP_DIAMBIL" },
    });
    assert(updatedStatus2.status === "SIAP_DIAMBIL", "CRUD", "Order status transitioned to SIAP_DIAMBIL");

    const updatedStatus3 = await prisma.laundryOrder.update({
      where: { id: order.id },
      data: { status: "SUDAH_DIAMBIL" },
    });
    assert(updatedStatus3.status === "SUDAH_DIAMBIL", "CRUD", "Order status transitioned to SUDAH_DIAMBIL");

    // 6. Test Cascade Delete: Deleting LaundryOrder removes OrderItem records
    await prisma.laundryOrder.delete({ where: { id: order.id } });
    const remainingItems = await prisma.orderItem.count({ where: { orderId: order.id } });
    assert(remainingItems === 0, "CRUD", "Cascade delete removed associated OrderItems completely");
    testOrderId = ""; // cleared

    // 7. Clean up test customer & types
    await prisma.customer.delete({ where: { id: customer.id } });
    testCustomerId = "";
    await prisma.itemType.delete({ where: { id: testItem.id } });
    testItemTypeId = "";
    await prisma.serviceType.delete({ where: { id: testService.id } });
    testServiceTypeId = "";
    assert(true, "CRUD", "Cleaned up all temporary test records safely");
  } catch (err: unknown) {
    assert(false, "CRUD", "Error during Database Lifecycle Test", (err as Error).message);
    // Cleanup if failed
    if (testOrderId) await prisma.laundryOrder.delete({ where: { id: testOrderId } }).catch(() => {});
    if (testCustomerId) await prisma.customer.delete({ where: { id: testCustomerId } }).catch(() => {});
    if (testItemTypeId) await prisma.itemType.delete({ where: { id: testItemTypeId } }).catch(() => {});
    if (testServiceTypeId) await prisma.serviceType.delete({ where: { id: testServiceTypeId } }).catch(() => {});
  }

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log("\n==================================================");
  const totalTests = results.length;
  const passedTests = results.filter((r) => r.passed).length;
  const failedTests = results.filter((r) => !r.passed).length;

  console.log(`TOTAL TESTS : ${totalTests}`);
  console.log(`PASSED      : ${passedTests}`);
  console.log(`FAILED      : ${failedTests}`);
  console.log("==================================================\n");

  if (failedTests > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runBacktest();

