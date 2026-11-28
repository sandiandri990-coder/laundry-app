interface ApiTestResult {
  endpoint: string;
  test: string;
  passed: boolean;
  details?: unknown;
}

const results: ApiTestResult[] = [];

function assert(condition: boolean, endpoint: string, test: string, details?: unknown) {
  if (condition) {
    results.push({ endpoint, test, passed: true, details });
    console.log(`  ✅ [PASS] ${test}`);
  } else {
    results.push({ endpoint, test, passed: false, details });
    console.error(`  ❌ [FAIL] ${test}`, details ?? "");
  }
}

async function runLiveHttpBacktest() {
  console.log("\n==================================================");
  console.log("   LIVE HTTP API BACKTEST (http://localhost:3000)   ");
  console.log("==================================================\n");

  const baseUrl = "http://localhost:3000";

  // 1. Root redirect check
  console.log("▶ 1. Root Route (/)");
  try {
    const res = await fetch(baseUrl, { redirect: "manual" });
    assert(
      res.status === 307 || res.status === 302 || res.status === 200,
      "Root",
      `GET / responded with HTTP ${res.status} (handles redirect to /login or /dashboard)`
    );
  } catch (err: unknown) {
    assert(false, "Root", "GET / connection failed", (err as Error).message);
  }

  // 2. Login Page
  console.log("\n▶ 2. Login Page (/login)");
  try {
    const res = await fetch(`${baseUrl}/login`);
    assert(res.status === 200, "Login", "GET /login returns HTTP 200");
    const html = await res.text();
    assert(html.includes("LAUNDRY KUSUMA") || html.includes("login"), "Login", "Login page HTML contains branding");
  } catch (err: unknown) {
    assert(false, "Login", "GET /login failed", (err as Error).message);
  }

  // 3. Public Tracking Page & API
  console.log("\n▶ 3. Public Tracking Page & API (/tracking & /api/tracking)");
  try {
    const pageRes = await fetch(`${baseUrl}/tracking`);
    assert(pageRes.status === 200, "Tracking", "GET /tracking returns HTTP 200");

    const apiRes = await fetch(`${baseUrl}/api/tracking`);
    assert(apiRes.status === 200, "Tracking", "GET /api/tracking returns HTTP 200");
    const data = await apiRes.json();
    assert(Array.isArray(data.orders), "Tracking", "Returns 'orders' array");

    // Masking check
    let maskingOk = true;
    for (const ord of data.orders) {
      if (ord.customer?.whatsapp && ord.customer.whatsapp.length > 7) {
        if (!ord.customer.whatsapp.includes("****")) {
          maskingOk = false;
        }
      }
    }
    assert(maskingOk, "Tracking", "WhatsApp masking prevents PII leakage");
  } catch (err: unknown) {
    assert(false, "Tracking", "Tracking check failed", (err as Error).message);
  }

  // 4. Auth Guard: Protected Endpoints reject without session
  console.log("\n▶ 4. Security Check: Unauthenticated access to protected APIs");
  const protectedEndpoints = [
    { url: "/api/dashboard", method: "GET" },
    { url: "/api/laundry", method: "GET" },
    { url: "/api/laporan", method: "GET" },
    { url: "/api/pendapatan", method: "GET" },
    { url: "/api/pelanggan", method: "GET" },
    { url: "/api/jenis-barang", method: "GET" },
    { url: "/api/jenis-layanan", method: "GET" },
    { url: "/api/pengaturan", method: "POST" },
  ];

  for (const ep of protectedEndpoints) {
    try {
      const res = await fetch(`${baseUrl}${ep.url}`, {
        method: ep.method,
        headers: { "Content-Type": "application/json" },
        body: ep.method === "POST" ? JSON.stringify({}) : undefined,
      });
      assert(
        res.status === 401,
        "Security",
        `${ep.method} ${ep.url} is protected (returns HTTP 401 Unauthorized)`
      );
    } catch (err: unknown) {
      assert(false, "Security", `${ep.method} ${ep.url} check failed`, (err as Error).message);
    }
  }

  // 5. Excel & PDF Generation Integrity
  console.log("\n▶ 5. Excel & PDF Export Libraries");
  try {
    const xlsxModule = await import("xlsx");
    const XLSX = xlsxModule.default || xlsxModule;
    const ws = XLSX.utils.json_to_sheet([{ "Invoice": "INV-001", "Total": 50000 }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Laporan");
    const excelBuffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
    assert(Buffer.isBuffer(excelBuffer) && excelBuffer.length > 0, "Export", "XLSX generates valid spreadsheet buffer");

    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "landscape" });
    doc.text("Laporan Laundry Kusuma", 10, 10);
    const pdfOutput = doc.output("arraybuffer");
    assert(pdfOutput.byteLength > 0, "Export", "jsPDF generates valid PDF buffer");
  } catch (err: unknown) {
    assert(false, "Export", "Export module verification failed", (err as Error).message);
  }

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log("\n==================================================");
  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const failed = results.filter((r) => !r.passed).length;

  console.log(`TOTAL LIVE TESTS : ${total}`);
  console.log(`PASSED           : ${passed}`);
  console.log(`FAILED           : ${failed}`);
  console.log("==================================================\n");

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runLiveHttpBacktest();
