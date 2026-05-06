"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Header } from "@/components/header";
import { UsersTab } from "./users-tab";
import { AuditTab } from "./audit-tab";
import { Users, Shield, Settings } from "lucide-react";

interface AdminClientProps {
  canViewUsers: boolean;
  canViewAudit: boolean;
}

export function AdminClient({ canViewUsers, canViewAudit }: AdminClientProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<"users" | "audit">(canViewUsers ? "users" : "audit");

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Settings className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{t("adminPanel")}</h1>
              <p className="text-slate-500">{t("adminPanelSubtitle")}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 mb-6">
          <nav className="flex gap-4">
            {canViewUsers && (
              <button
                onClick={() => setActiveTab("users")}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === "users"
                    ? "border-purple-600 text-purple-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <Users className="w-4 h-4" />
                {t("usersManagement")}
              </button>
            )}
            {canViewAudit && (
              <button
                onClick={() => setActiveTab("audit")}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === "audit"
                    ? "border-purple-600 text-purple-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <Shield className="w-4 h-4" />
                {t("auditLogs")}
              </button>
            )}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === "users" && canViewUsers && <UsersTab />}
        {activeTab === "audit" && canViewAudit && <AuditTab />}
      </main>
    </div>
  );
}
