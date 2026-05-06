"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Save, X, AlertTriangle, Heart, Zap, HelpCircle } from "lucide-react";

interface TerrainFormProps {
  onSave: (data: TerrainFormData) => void;
  onCancel: () => void;
  isFirstAssessment: boolean;
  initialData?: Partial<TerrainFormData>;
}

interface TerrainFormData {
  intoxicationLevel: number;
  malnutritionLevel: number;
  inactivationLevel: number;
  stressLevel: number;
  vitalityLevel: "ALTA" | "MEDIA" | "BAJA" | "COMPROMETIDA";
  currentPhase: "PHASE_1_DETOX" | "PHASE_2_RESTORE" | "PHASE_3_OPTIMIZE";
  clinicalNotes: string;
  phase1Recommendations: string;
  phase2Recommendations: string;
  phase3Recommendations: string;
}

const defaultData: TerrainFormData = {
  intoxicationLevel: 3,
  malnutritionLevel: 3,
  inactivationLevel: 3,
  stressLevel: 3,
  vitalityLevel: "MEDIA",
  currentPhase: "PHASE_1_DETOX",
  clinicalNotes: "",
  phase1Recommendations: "",
  phase2Recommendations: "",
  phase3Recommendations: "",
};

export function TerrainForm({ onSave, onCancel, isFirstAssessment, initialData }: TerrainFormProps) {
  const { t } = useI18n();
  const [formData, setFormData] = useState<TerrainFormData>({
    ...defaultData,
    ...initialData,
  });
  const [saving, setSaving] = useState(false);
  const [showHelp, setShowHelp] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  const updateLevel = (field: keyof TerrainFormData, value: number) => {
    setFormData((prev) => ({ ...prev, [field]: Math.max(1, Math.min(5, value)) }));
  };

  const axisDescriptions: Record<string, { low: string; high: string }> = {
    intoxication: {
      low: t("intoxicationLowDesc"),
      high: t("intoxicationHighDesc"),
    },
    malnutrition: {
      low: t("malnutritionLowDesc"),
      high: t("malnutritionHighDesc"),
    },
    inactivation: {
      low: t("inactivationLowDesc"),
      high: t("inactivationHighDesc"),
    },
    stress: {
      low: t("stressLowDesc"),
      high: t("stressHighDesc"),
    },
  };

  const LevelSlider = ({
    label,
    field,
    value,
    color,
  }: {
    label: string;
    field: keyof TerrainFormData;
    value: number;
    color: string;
  }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="font-medium text-slate-700 flex items-center gap-2">
          {label}
          <button
            type="button"
            onClick={() => setShowHelp(showHelp === field ? null : (field as string))}
            className="text-slate-400 hover:text-slate-600"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </label>
        <span className="text-lg font-bold text-slate-800">{value}/5</span>
      </div>
      
      {showHelp === field && (
        <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
          <div className="flex justify-between gap-4">
            <div>
              <span className="font-semibold text-green-600">1 - </span>
              {axisDescriptions[field as string]?.low}
            </div>
            <div>
              <span className="font-semibold text-red-600">5 - </span>
              {axisDescriptions[field as string]?.high}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => updateLevel(field, value - 1)}
          className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-100 transition-colors"
          disabled={value <= 1}
        >
          -
        </button>
        <div className="flex-1 flex gap-2">
          {[1, 2, 3, 4, 5].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, [field]: level }))}
              className={`flex-1 h-10 rounded-lg transition-all ${
                level <= value
                  ? `${color} text-white shadow-sm`
                  : "bg-slate-100 hover:bg-slate-200 text-slate-500"
              }`}
            >
              {level}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => updateLevel(field, value + 1)}
          className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center hover:bg-slate-100 transition-colors"
          disabled={value >= 5}
        >
          +
        </button>
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {isFirstAssessment ? t("baselineAssessment") : t("newAssessment")}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {isFirstAssessment ? t("baselineAssessmentDesc") : t("followUpAssessmentDesc")}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
      </div>

      {/* Four Axes Assessment */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-6">
          {t("fourAxesAssessment")}
        </h3>
        <div className="space-y-6">
          <LevelSlider
            label={t("intoxication")}
            field="intoxicationLevel"
            value={formData.intoxicationLevel}
            color="bg-red-500"
          />
          <LevelSlider
            label={t("malnutrition")}
            field="malnutritionLevel"
            value={formData.malnutritionLevel}
            color="bg-orange-500"
          />
          <LevelSlider
            label={t("inactivation")}
            field="inactivationLevel"
            value={formData.inactivationLevel}
            color="bg-blue-500"
          />
          <LevelSlider
            label={t("stress")}
            field="stressLevel"
            value={formData.stressLevel}
            color="bg-purple-500"
          />
        </div>
      </div>

      {/* Vitality Assessment */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {t("vitalityAssessment")}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {([
            { value: "ALTA", color: "border-green-300 bg-green-50 text-green-700 hover:bg-green-100" },
            { value: "MEDIA", color: "border-yellow-300 bg-yellow-50 text-yellow-700 hover:bg-yellow-100" },
            { value: "BAJA", color: "border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100" },
            { value: "COMPROMETIDA", color: "border-red-300 bg-red-50 text-red-700 hover:bg-red-100" },
          ] as const).map((level) => (
            <button
              key={level.value}
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, vitalityLevel: level.value }))}
              className={`p-4 rounded-lg border-2 transition-all text-center ${
                formData.vitalityLevel === level.value
                  ? `${level.color} ring-2 ring-offset-2 ring-teal-500`
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="font-semibold">{t(`vitality${level.value}`)}</div>
              <div className="text-xs mt-1 opacity-75">
                {t(`vitalityShort${level.value}`)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Therapeutic Phase */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {t("currentTherapeuticPhase")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              value: "PHASE_1_DETOX" as const,
              icon: AlertTriangle,
              color: "border-red-300 bg-red-50 text-red-700",
              activeColor: "border-red-500 ring-red-500",
            },
            {
              value: "PHASE_2_RESTORE" as const,
              icon: Heart,
              color: "border-amber-300 bg-amber-50 text-amber-700",
              activeColor: "border-amber-500 ring-amber-500",
            },
            {
              value: "PHASE_3_OPTIMIZE" as const,
              icon: Zap,
              color: "border-green-300 bg-green-50 text-green-700",
              activeColor: "border-green-500 ring-green-500",
            },
          ].map((phase) => {
            const Icon = phase.icon;
            const isActive = formData.currentPhase === phase.value;
            return (
              <button
                key={phase.value}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, currentPhase: phase.value }))}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  isActive
                    ? `${phase.color} ${phase.activeColor} ring-2 ring-offset-2`
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Icon className="w-6 h-6 mb-2" />
                <div className="font-semibold">{t(`phase${phase.value.split("_")[1]}${phase.value.split("_")[2]}`)}</div>
                <div className="text-xs mt-1 opacity-75">
                  {t(`${phase.value.toLowerCase()}Desc`)}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Phase Recommendations */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {t("phaseRecommendations")}
        </h3>
        <div className="space-y-4">
          {/* Phase 1 */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-red-700 mb-2">
              <AlertTriangle className="w-4 h-4" />
              {t("phase1Detox")}
            </label>
            <textarea
              value={formData.phase1Recommendations}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, phase1Recommendations: e.target.value }))
              }
              placeholder={t("phase1Placeholder")}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none"
              rows={3}
            />
          </div>

          {/* Phase 2 */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-amber-700 mb-2">
              <Heart className="w-4 h-4" />
              {t("phase2Restore")}
            </label>
            <textarea
              value={formData.phase2Recommendations}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, phase2Recommendations: e.target.value }))
              }
              placeholder={t("phase2Placeholder")}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none"
              rows={3}
            />
          </div>

          {/* Phase 3 */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-green-700 mb-2">
              <Zap className="w-4 h-4" />
              {t("phase3Optimize")}
            </label>
            <textarea
              value={formData.phase3Recommendations}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, phase3Recommendations: e.target.value }))
              }
              placeholder={t("phase3Placeholder")}
              className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none"
              rows={3}
            />
          </div>
        </div>
      </div>

      {/* Clinical Notes */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {t("clinicalNotes")}
        </h3>
        <textarea
          value={formData.clinicalNotes}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, clinicalNotes: e.target.value }))
          }
          placeholder={t("clinicalNotesPlaceholder")}
          className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none"
          rows={4}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-medium"
        >
          {t("cancel")}
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? t("saving") : t("saveAssessment")}
        </button>
      </div>
    </form>
  );
}
