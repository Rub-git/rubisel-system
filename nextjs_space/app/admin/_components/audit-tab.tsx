"use client";

import { useState, useEffect, useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { Download, Filter, RefreshCw, AlertTriangle, Check, X, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { AuditAction } from "@prisma/client";

interface AuditLog {
  id: string;
  timestamp: string;
  action: AuditAction;
  module: string;
  resourceId: string | null;
  resourceType: string | null;
  description: string | null;
  success: boolean;
  ipAddress: string | null;
  userAgent: string | null;
  user: { id: string; email: string; name: string | null } | null;
  patient: { id: string; firstName: string; lastName: string } | null;
}

interface AuditStats {
  totalLogs: number;
  todayLogs: number;
  weekLogs: number;
  failedLogins: number;
  moduleBreakdown: { module: string; count: number }[];
}

export function AuditTab() {
  const { t } = useI18n();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [filters, setFilters] = useState({
    action: "",
    module: "",
    startDate: "",
    endDate: "",
    success: "",
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "25" });
      if (filters.action) params.set("action", filters.action);
      if (filters.module) params.set("module", filters.module);
      if (filters.startDate) params.set("startDate", filters.startDate);
      if (filters.endDate) params.set("endDate", filters.endDate);
      if (filters.success) params.set("success", filters.success);

      const res = await fetch(`/api/admin/audit?${params}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error("Error fetching audit logs:", error);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/audit/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching audit stats:", error);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    fetchStats();
  }, [fetchLogs, fetchStats]);

  const handleExport = async () => {
    const params = new URLSearchParams();
    if (filters.action) params.set("action", filters.action);
    if (filters.module) params.set("module", filters.module);
    if (filters.startDate) params.set("startDate", filters.startDate);
    if (filters.endDate) params.set("endDate", filters.endDate);

    window.location.href = `/api/admin/audit/export?${params}`;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString();
  };

  const getActionColor = (action: AuditAction) => {
    const colors: Record<string, string> = {
      CREATE: "bg-green-100 text-green-700",
      READ: "bg-blue-100 text-blue-700",
      UPDATE: "bg-yellow-100 text-yellow-700",
      DELETE: "bg-red-100 text-red-700",
      LOGIN: "bg-purple-100 text-purple-700",
      LOGOUT: "bg-slate-100 text-slate-700",
      LOGIN_FAILED: "bg-red-100 text-red-700",
      EXPORT: "bg-cyan-100 text-cyan-700",
      PRINT: "bg-orange-100 text-orange-700",
      DOWNLOAD: "bg-indigo-100 text-indigo-700",
    };
    return colors[action] || "bg-slate-100 text-slate-700";
  };

  const modules = ["auth", "patient", "consent", "clinical_history", "questionnaire", "progress_notes", "documents", "recommendations", "users", "audit"];
  const actions: AuditAction[] = ["CREATE", "READ", "UPDATE", "DELETE", "LOGIN", "LOGOUT", "LOGIN_FAILED", "EXPORT", "PRINT", "DOWNLOAD"];

  return (
    <div>
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          <div className="card">
            <p className="text-sm text-slate-500">{t("totalEvents")}</p>
            <p className="text-2xl font-bold text-slate-800">{stats.totalLogs.toLocaleString()}</p>
          </div>
          <div className="card">
            <p className="text-sm text-slate-500">{t("todayEvents")}</p>
            <p className="text-2xl font-bold text-blue-600">{stats.todayLogs.toLocaleString()}</p>
          </div>
          <div className="card">
            <p className="text-sm text-slate-500">{t("weekEvents")}</p>
            <p className="text-2xl font-bold text-green-600">{stats.weekLogs.toLocaleString()}</p>
          </div>
          <div className="card">
            <p className="text-sm text-slate-500">{t("failedLogins")}</p>
            <p className="text-2xl font-bold text-red-600">{stats.failedLogins}</p>
          </div>
        </div>
      )}

      {/* Actions Bar */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary flex items-center gap-2 ${showFilters ? "bg-purple-100" : ""}`}
        >
          <Filter className="w-4 h-4" />
          {t("filters")}
        </button>
        <button
          onClick={() => { fetchLogs(); fetchStats(); }}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          {t("refresh")}
        </button>
        <button
          onClick={handleExport}
          className="btn-primary flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {t("exportCSV")}
        </button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div>
              <label className="label">{t("action")}</label>
              <select
                value={filters.action}
                onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                className="input"
              >
                <option value="">{t("all")}</option>
                {actions.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t("module")}</label>
              <select
                value={filters.module}
                onChange={(e) => setFilters({ ...filters, module: e.target.value })}
                className="input"
              >
                <option value="">{t("all")}</option>
                {modules.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">{t("startDate")}</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">{t("endDate")}</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">{t("status")}</label>
              <select
                value={filters.success}
                onChange={(e) => setFilters({ ...filters, success: e.target.value })}
                className="input"
              >
                <option value="">{t("all")}</option>
                <option value="true">{t("success")}</option>
                <option value="false">{t("failed")}</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={() => {
                setFilters({ action: "", module: "", startDate: "", endDate: "", success: "" });
                setPage(1);
              }}
              className="btn-secondary"
            >
              {t("clearFilters")}
            </button>
          </div>
        </div>
      )}

      {/* Logs Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("timestamp")}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("action")}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("module")}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("user")}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("patient")}</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("status")}</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-slate-600">{t("details")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {formatDate(log.timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {log.module}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {log.user?.email || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {log.patient ? `${log.patient.firstName} ${log.patient.lastName}` : "-"}
                    </td>
                    <td className="px-4 py-3">
                      {log.success ? (
                        <Check className="w-5 h-5 text-green-600" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4 text-slate-600" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200">
          <p className="text-sm text-slate-500">
            {t("page")} {page} {t("of")} {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="p-2 hover:bg-slate-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="p-2 hover:bg-slate-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Log Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white">
              <h2 className="text-lg font-semibold text-slate-800">{t("auditLogDetail")}</h2>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">{t("timestamp")}</p>
                  <p className="font-medium">{formatDate(selectedLog.timestamp)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{t("action")}</p>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getActionColor(selectedLog.action)}`}>
                    {selectedLog.action}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{t("module")}</p>
                  <p className="font-medium">{selectedLog.module}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{t("status")}</p>
                  <p className={`font-medium ${selectedLog.success ? "text-green-600" : "text-red-600"}`}>
                    {selectedLog.success ? t("success") : t("failed")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{t("user")}</p>
                  <p className="font-medium">{selectedLog.user?.email || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{t("patient")}</p>
                  <p className="font-medium">
                    {selectedLog.patient ? `${selectedLog.patient.firstName} ${selectedLog.patient.lastName}` : "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{t("resourceType")}</p>
                  <p className="font-medium">{selectedLog.resourceType || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">{t("resourceId")}</p>
                  <p className="font-medium font-mono text-sm">{selectedLog.resourceId || "-"}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-500">{t("description")}</p>
                <p className="font-medium">{selectedLog.description || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">{t("ipAddress")}</p>
                <p className="font-medium font-mono">{selectedLog.ipAddress || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">{t("userAgent")}</p>
                <p className="font-medium text-sm break-all">{selectedLog.userAgent || "-"}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
