"use client";

import { useI18n } from "@/lib/i18n";
import { signOut, useSession } from "next-auth/react";
import { Globe, LogOut, LayoutDashboard, Settings } from "lucide-react";
import Link from "next/link";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { UserRole } from "@prisma/client";
import { useState, useEffect } from "react";

export function Header() {
  const { t, language, setLanguage } = useI18n();
  const [mounted, setMounted] = useState(false);
  const { data: session } = useSession();
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  const canAccessAdmin = mounted && session?.user?.role 
    ? hasPermission(session.user.role as UserRole, PERMISSIONS.USERS_READ) || 
      hasPermission(session.user.role as UserRole, PERMISSIONS.AUDIT_READ)
    : false;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpg"
              alt="System Rubisel"
              className="h-14 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">{t("dashboard")}</span>
            </Link>

            {canAccessAdmin && (
              <Link
                href="/admin"
                className="flex items-center gap-2 px-3 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span className="hidden sm:inline">{t("admin")}</span>
              </Link>
            )}

            <button
              onClick={() => setLanguage(language === "en" ? "es" : "en")}
              className="flex items-center gap-1.5 px-3 py-2 text-sm bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <Globe className="w-4 h-4" />
              {language === "en" ? "ES" : "EN"}
            </button>

            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{t("logout")}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
