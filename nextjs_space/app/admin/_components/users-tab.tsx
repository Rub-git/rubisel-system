"use client";

import { useState, useEffect, useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { UserPlus, Edit, Trash2, Shield, Clock, AlertCircle, Check, X, Unlock } from "lucide-react";
import { useSession } from "next-auth/react";
import { ROLE_LABELS, hasPermission, PERMISSIONS } from "@/lib/permissions";
import { UserRole } from "@prisma/client";

interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
  organization?: { name: string } | null;
}

export function UsersTab() {
  const { t, language } = useI18n();
  const { data: session } = useSession() || {};
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    role: "ASSISTANT" as UserRole,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const canCreate = session?.user?.role ? hasPermission(session.user.role as UserRole, PERMISSIONS.USERS_CREATE) : false;
  const canUpdate = session?.user?.role ? hasPermission(session.user.role as UserRole, PERMISSIONS.USERS_UPDATE) : false;
  const canDelete = session?.user?.role ? hasPermission(session.user.role as UserRole, PERMISSIONS.USERS_DELETE) : false;

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = editingUser ? `/api/admin/users/${editingUser.id}` : "/api/admin/users";
      const method = editingUser ? "PATCH" : "POST";

      const body = editingUser
        ? { name: formData.name, role: formData.role, ...(formData.password && { password: formData.password }) }
        : formData;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save user");
      }

      await fetchUsers();
      setShowModal(false);
      setEditingUser(null);
      setFormData({ email: "", password: "", name: "", role: "ASSISTANT" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving user");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      email: user.email,
      password: "",
      name: user.name || "",
      role: user.role,
    });
    setShowModal(true);
  };

  const handleDelete = async (user: User) => {
    if (!confirm(t("confirmDeleteUser"))) return;

    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchUsers();
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleUnlock = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unlockAccount: true }),
      });
      if (res.ok) {
        await fetchUsers();
      }
    } catch (error) {
      console.error("Error unlocking user:", error);
    }
  };

  const handleToggleActive = async (user: User) => {
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      if (res.ok) {
        await fetchUsers();
      }
    } catch (error) {
      console.error("Error toggling user status:", error);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString();
  };

  const getRoleLabel = (role: UserRole) => {
    return ROLE_LABELS[role]?.[language as "en" | "es"] || role;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-slate-800">{t("registeredUsers")}</h2>
        {canCreate && (
          <button
            onClick={() => {
              setEditingUser(null);
              setFormData({ email: "", password: "", name: "", role: "ASSISTANT" });
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            {t("newUser")}
          </button>
        )}
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("name")}</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("email")}</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("role")}</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("status")}</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-slate-600">{t("lastLogin")}</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-slate-600">{t("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <Shield className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="font-medium text-slate-800">{user.name || "-"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      user.role === "ADMIN" ? "bg-purple-100 text-purple-700" :
                      user.role === "DOCTOR" ? "bg-blue-100 text-blue-700" :
                      "bg-slate-100 text-slate-700"
                    }`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1 text-sm ${
                      user.isActive ? "text-green-600" : "text-red-600"
                    }`}>
                      {user.isActive ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      {user.isActive ? t("active") : t("inactive")}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatDate(user.lastLogin)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {canUpdate && (
                        <>
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title={t("edit")}
                          >
                            <Edit className="w-4 h-4 text-slate-600" />
                          </button>
                          <button
                            onClick={() => handleToggleActive(user)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title={user.isActive ? t("deactivate") : t("activate")}
                          >
                            {user.isActive ? (
                              <X className="w-4 h-4 text-orange-600" />
                            ) : (
                              <Check className="w-4 h-4 text-green-600" />
                            )}
                          </button>
                          <button
                            onClick={() => handleUnlock(user.id)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title={t("unlockAccount")}
                          >
                            <Unlock className="w-4 h-4 text-blue-600" />
                          </button>
                        </>
                      )}
                      {canDelete && user.id !== session?.user?.id && (
                        <button
                          onClick={() => handleDelete(user)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title={t("delete")}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h2 className="text-lg font-semibold text-slate-800">
                {editingUser ? t("editUser") : t("newUser")}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <div>
                <label className="label">{t("name")}</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="label">{t("email")}</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input"
                  required
                  disabled={!!editingUser}
                />
              </div>

              <div>
                <label className="label">
                  {t("password")} {editingUser && `(${t("leaveBlankToKeep")})`}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input"
                  required={!editingUser}
                  minLength={8}
                />
              </div>

              <div>
                <label className="label">{t("role")}</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="input"
                >
                  <option value="ASSISTANT">{getRoleLabel("ASSISTANT")}</option>
                  <option value="DOCTOR">{getRoleLabel("DOCTOR")}</option>
                  <option value="ADMIN">{getRoleLabel("ADMIN")}</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  {t("cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {saving ? t("loading") : t("save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
