"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Activity, Plus, Edit2, Trash2, Save, X, Calendar } from "lucide-react";

interface ProgressNote {
  id: string;
  date: string;
  title: string;
  content: string;
}

interface FollowUpTabProps {
  patient: {
    id: string;
    progressNotes: ProgressNote[];
  };
  onUpdate: () => void;
}

export function FollowUpTab({ patient, onUpdate }: FollowUpTabProps) {
  const { t } = useI18n();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "" });

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.content.trim()) return;

    setLoading(true);
    try {
      const url = editingId
        ? `/api/patients/${patient?.id}/progress-notes/${editingId}`
        : `/api/patients/${patient?.id}/progress-notes`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowForm(false);
        setEditingId(null);
        setFormData({ title: "", content: "" });
        onUpdate?.();
      }
    } catch (error) {
      console.error("Error saving note:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (note: ProgressNote) => {
    setEditingId(note.id);
    setFormData({ title: note.title, content: note.content });
    setShowForm(true);
  };

  const handleDelete = async (noteId: string) => {
    if (!confirm(t("confirmDelete"))) return;

    try {
      const res = await fetch(`/api/patients/${patient?.id}/progress-notes/${noteId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        onUpdate?.();
      }
    } catch (error) {
      console.error("Error deleting note:", error);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ title: "", content: "" });
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const notes = patient?.progressNotes ?? [];

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{t("progressNotes")}</h2>
              <p className="text-sm text-slate-500">{notes.length} notes</p>
            </div>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              {t("addNote")}
            </button>
          )}
        </div>

        {/* Note Form */}
        {showForm && (
          <div className="bg-slate-50 rounded-lg p-4 mb-6 animate-fadeIn">
            <div className="space-y-4">
              <div>
                <label className="label">{t("noteTitle")}</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input"
                  placeholder="..."
                />
              </div>
              <div>
                <label className="label">{t("noteContent")}</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="input min-h-[150px]"
                  rows={6}
                  placeholder="..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={handleCancel} className="btn-secondary flex items-center gap-2">
                  <X className="w-4 h-4" />
                  {t("cancelNote")}
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading || !formData.title.trim() || !formData.content.trim()}
                  className="btn-primary flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {loading ? t("saving") : t("saveNote")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notes Timeline */}
        {notes.length === 0 ? (
          <div className="text-center py-12">
            <Activity className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">{t("noNotes")}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notes.map((note) => (
              <div
                key={note.id}
                className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow animate-fadeIn"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-slate-800">{note.title}</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(note.date)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleEdit(note)}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                      title={t("editNote")}
                    >
                      <Edit2 className="w-4 h-4 text-slate-500" />
                    </button>
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      title={t("deleteNote")}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>
                <p className="text-slate-600 whitespace-pre-line">{note.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
