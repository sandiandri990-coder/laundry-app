"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  WashingMachine,
  Users,
  Package,
  TrendingUp,
  FileText,
  Settings,
  LogOut,
  ChevronLeft,
  X,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/laundry", label: "Laundry", icon: WashingMachine },
  { href: "/harga", label: "Daftar Tarif & Paket", icon: Tag },
  { href: "/jenis-barang", label: "Jenis Barang", icon: Package },
  { href: "/pelanggan", label: "Pelanggan", icon: Users },
  { href: "/pendapatan", label: "Pendapatan", icon: TrendingUp },
  { href: "/laporan", label: "Laporan", icon: FileText },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

// Bottom nav hanya tampilkan 5 menu utama
const bottomNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/laundry", label: "Laundry", icon: WashingMachine },
  { href: "/pelanggan", label: "Pelanggan", icon: Users },
  { href: "/laporan", label: "Laporan", icon: FileText },
  { href: "/pengaturan", label: "Pengaturan", icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({ isOpen, onClose, collapsed = false, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
          onClick={onClose}
        />
      )}

      {/* ===== DESKTOP SIDEBAR ===== */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex flex-col transition-all duration-300 hidden lg:flex",
          collapsed ? "w-20" : "w-64"
        )}
        style={{
          background: "linear-gradient(180deg, hsl(222,47%,7%) 0%, hsl(238,47%,9%) 100%)",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          boxShadow: "4px 0 24px rgba(0,0,0,0.4)",
        }}
      >
        {/* Logo */}
        <div className={cn("flex items-center p-4 h-[73px]", collapsed ? "justify-center" : "")} style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center min-w-0 w-full">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mx-auto transition-all duration-300" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 4px 14px rgba(99,102,241,0.45)" }}>
              <WashingMachine className="w-5 h-5 text-white" />
            </div>
            <div className={cn("min-w-0 transition-all duration-300 overflow-hidden flex flex-col justify-center whitespace-nowrap", collapsed ? "max-w-0 opacity-0 ml-0" : "max-w-[150px] opacity-100 ml-3")}>
              <span className="font-bold text-sm text-white tracking-tight">LAUNDRY KUSUMA</span>
              <span className="text-[11px]" style={{ color: "hsl(215,20%,48%)" }}>Manajemen Laundry</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "sidebar-link flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300",
                  isActive ? "active" : "text-slate-400",
                  collapsed ? "justify-center" : ""
                )}
              >
                <Icon className={cn("w-5 h-5 shrink-0 transition-colors", isActive ? "text-indigo-300" : "text-slate-500")} />
                <span className={cn("whitespace-nowrap transition-all duration-300 overflow-hidden", collapsed ? "max-w-0 opacity-0 ml-0" : "max-w-[150px] opacity-100 ml-3", isActive ? "text-white" : "text-slate-400")}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 space-y-1" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <button
            onClick={onToggleCollapse}
            className={cn("flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full", collapsed ? "justify-center" : "")}
            style={{ color: "hsl(215,20%,48%)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)"; (e.currentTarget as HTMLButtonElement).style.color = "white"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = ""; (e.currentTarget as HTMLButtonElement).style.color = "hsl(215,20%,48%)"; }}
            title={collapsed ? "Perlebar sidebar" : "Kecilkan sidebar"}
          >
            <ChevronLeft className={cn("w-5 h-5 shrink-0 transition-transform duration-300", collapsed && "rotate-180")} />
            <span className={cn("whitespace-nowrap transition-all duration-300 overflow-hidden", collapsed ? "max-w-0 opacity-0 ml-0" : "max-w-[150px] opacity-100 ml-3")}>
              Kecilkan
            </span>
          </button>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className={cn(
              "flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all w-full",
              "text-rose-400 hover:text-rose-300",
              collapsed ? "justify-center" : ""
            )}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,63,94,0.12)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = ""; }}
            title={collapsed ? "Keluar" : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span className={cn("whitespace-nowrap transition-all duration-300 overflow-hidden", collapsed ? "max-w-0 opacity-0 ml-0" : "max-w-[150px] opacity-100 ml-3")}>
              Keluar
            </span>
          </button>
        </div>
      </aside>

      {/* ===== MOBILE SIDEBAR (slide-over) ===== */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-72 flex flex-col transition-transform duration-300 lg:hidden",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{
          background: "linear-gradient(180deg, hsl(222,47%,7%) 0%, hsl(238,47%,9%) 100%)",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          boxShadow: "8px 0 32px rgba(0,0,0,0.5)",
        }}
      >
        {/* Mobile Header */}
        <div
          className="flex items-center justify-between p-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 4px 14px rgba(99,102,241,0.45)" }}
            >
              <WashingMachine className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-sm text-white">LAUNDRY KUSUMA</span>
              <p className="text-xs" style={{ color: "hsl(215,20%,48%)" }}>Manajemen Laundry</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all"
            style={{ color: "hsl(215,20%,48%)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.08)"; (e.currentTarget as HTMLButtonElement).style.color = "white"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = ""; (e.currentTarget as HTMLButtonElement).style.color = "hsl(215,20%,48%)"; }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium",
                  isActive ? "active" : "text-slate-400"
                )}
              >
                <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-indigo-300" : "text-slate-500")} />
                <span className={isActive ? "text-white" : "text-slate-400"}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile Footer */}
        <div className="p-2" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:text-rose-300 transition-all"
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(244,63,94,0.12)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = ""; }}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* ===== MOBILE BOTTOM NAVIGATION ===== */}
      <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-20 lg:hidden flex items-center justify-around px-2 py-2 safe-area-bottom">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all min-w-0"
              style={{
                color: isActive ? "#a5b4fc" : "hsl(215,20%,48%)",
                background: isActive ? "rgba(99,102,241,0.12)" : "transparent",
              }}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] font-medium truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
