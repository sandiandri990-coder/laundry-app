"use client";

import { useState } from "react";
import { SessionProvider } from "next-auth/react";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/laundry": "Manajemen Laundry",
  "/harga": "Daftar Tarif & Paket",
  "/pelanggan": "Data Pelanggan",
  "/jenis-barang": "Jenis Barang",
  "/pendapatan": "Laporan Pendapatan",
  "/laporan": "Laporan",
  "/pengaturan": "Pengaturan",
};

function DashboardLayoutInner({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();

  const title =
    Object.entries(pageTitles).find(([key]) => pathname.startsWith(key))?.[1] ||
    "LAUNDRY KUSUMA";

  return (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, hsl(222,47%,5%) 0%, hsl(238,47%,8%) 50%, hsl(222,47%,5%) 100%)" }}>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main content */}
      <div className={cn("flex-1 flex flex-col min-w-0 transition-all duration-300 will-change-transform", sidebarCollapsed ? "lg:pl-20" : "lg:pl-64")}>
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          title={title}
        />
        {/* Offset for mobile bottom nav */}
        <main className="flex-1 p-3 sm:p-4 lg:p-6 pb-24 lg:pb-6 animate-fade-in min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </SessionProvider>
  );
}
