"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Shield,
  CheckSquare,
  FileBox,
  FileText,
  AlertTriangle,
  ClipboardCheck,
  Cloud,
  Settings,
  LogOut,
  ShieldCheck,
  BarChart3,
  ScrollText,
  FileBarChart,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Frameworks", href: "/frameworks", icon: Shield },
  { name: "Controls", href: "/frameworks", icon: CheckSquare, hidden: true },
  { name: "Evidence", href: "/evidence", icon: FileBox },
  { name: "Policies", href: "/policies", icon: FileText },
  { name: "Risks", href: "/risks", icon: AlertTriangle },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Audit Readiness", href: "/audit", icon: ClipboardCheck },
  { name: "Audit Log", href: "/audit-log", icon: ScrollText },
  { name: "Reports", href: "/reports", icon: FileBarChart },
  { name: "Integrations", href: "/integrations", icon: Cloud },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <div className="flex h-screen w-64 flex-col bg-slate-900 text-white">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-700">
        <ShieldCheck className="h-8 w-8 text-emerald-400" />
        <div>
          <h1 className="text-lg font-bold">CompliMate</h1>
          <p className="text-xs text-slate-400">Compliance & Audit</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navigation
          .filter((item) => !item.hidden)
          .map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
      </nav>

      <div className="border-t border-slate-700 p-4">
        {session?.user && (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold">
              {(session.user.name || "U")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {session.user.name}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {session.user.orgName}
              </p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-slate-400 hover:text-white transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
