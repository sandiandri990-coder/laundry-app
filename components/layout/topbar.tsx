"use client";

import { Menu, WashingMachine } from "lucide-react";
import { useSession } from "next-auth/react";

interface TopbarProps {
  onMenuClick: () => void;
  title: string;
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
  const { data: session } = useSession();

  const initials = session?.user?.name
    ? session.user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "A";

  return (
    <header
      className="h-14 lg:h-16 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-10"
      style={{
        background: "rgba(10, 10, 25, 0.85)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
      }}
    >
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl transition-all shrink-0"
          style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", color: "hsl(213,31%,70%)" }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.15)";
            (e.currentTarget as HTMLButtonElement).style.color = "white";
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
            (e.currentTarget as HTMLButtonElement).style.color = "hsl(213,31%,70%)";
          }}
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Brand icon - mobile only, when no title or to left of title */}
        <div className="lg:hidden flex items-center gap-2 shrink-0">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            <WashingMachine className="w-3.5 h-3.5 text-white" />
          </div>
        </div>

        {/* Page Title */}
        <h1
          className="text-sm font-bold tracking-tight truncate"
          style={{ color: "hsl(213,31%,91%)" }}
        >
          {title}
        </h1>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3 shrink-0">
        {/* User Pill */}
        <div
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.09)",
          }}
        >
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 2px 8px rgba(99,102,241,0.4)" }}
          >
            {initials}
          </div>
          <span
            className="text-xs font-medium hidden sm:block max-w-[120px] truncate"
            style={{ color: "hsl(213,31%,80%)" }}
          >
            {session?.user?.name || "Admin"}
          </span>
        </div>
      </div>
    </header>
  );
}
