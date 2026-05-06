"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { questions } from "@/lib/questionnaire";
import { FileQuestion, Save, CheckCircle2 } from "lucide-react";

interface QuestionnaireTabProps {
  patient: {
    id: string;
    questionnaire: { id: string; responses: unknown; completed: boolean } | null;
  };
  onUpdate: () => void;
}

export function QuestionnaireTab({ patient, onUpdate }: QuestionnaireTabProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const initialResponses: Record<string, string> = {};
  questions.forEach((q) => {
    initialResponses[String(q.id)] = "";
  });

  const existingResponses = patient?.questionnaire?.responses;
  const parsedResponses: Record<string, string> = typeof existingResponses === "string" 
    ? JSON.parse(existingResponses || "{}") 
    : (existingResponses as Record<string, string>) ?? {};

  const [responses, setResponses] = useState<Record<string, string>>({
    ...initialResponses,
    ...(parsedResponses ?? {}),
  });

  const handleSave = async () => {
    setLoading(true);
    setSaved(false);

    try {
      const res = await fetch(`/api/patients/${patient?.id}/questionnaire`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses }),
      });

      if (res.ok) {
        setSaved(true);
        onUpdate?.();
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      console.error("Error saving questionnaire:", error);
    } finally {
      setLoading(false);
    }
  };

  const answeredCount = Object.values(responses ?? {}).filter((v) => (v ?? "").trim() !== "").length;
  const progress = Math.round((answeredCount / questions.length) * 100);

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileQuestion className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{t("questionnaireTitle")}</h2>
              <p className="text-sm text-slate-500">
                {answeredCount} / {questions.length} {t("questionnaire")}
              </p>
            </div>
          </div>
          {patient?.questionnaire?.completed && (
            <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              {t("saved")}
            </span>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 mt-1 text-right">{progress}%</p>
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {questions.map((question, index) => (
            <div key={question.id} className="bg-slate-50 rounded-lg p-4">
              <div className="mb-3">
                <span className="inline-flex items-center justify-center w-6 h-6 bg-teal-600 text-white text-xs font-bold rounded-full mr-2">
                  {index + 1}
                </span>
              </div>
              <div className="grid md:grid-cols-2 gap-4 mb-3">
                <p className="text-slate-700 font-medium">{question.en}</p>
                <p className="text-slate-600 italic">{question.es}</p>
              </div>
              <textarea
                value={responses?.[String(question.id)] ?? ""}
                onChange={(e) =>
                  setResponses({ ...(responses ?? {}), [String(question.id)]: e.target.value })
                }
                className="input min-h-[80px]"
                rows={3}
                placeholder="..."
              />
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3 sticky bottom-4">
        <div className="bg-white rounded-lg shadow-lg px-4 py-3 flex items-center gap-3">
          {saved && (
            <span className="flex items-center gap-2 text-green-600 font-medium">
              {t("saved")} ✓
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={loading}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? t("saving") : t("saveProgress")}
          </button>
        </div>
      </div>
    </div>
  );
}
