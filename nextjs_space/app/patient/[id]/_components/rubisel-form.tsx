"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { RubiselAssessment } from "./rubisel-tab";
import { Save, X, ChevronDown, ChevronUp, Lightbulb, Edit3, AlertTriangle, Heart, Zap } from "lucide-react";

interface RubiselFormProps {
  assessment: RubiselAssessment;
  onSave: (data: Partial<RubiselAssessment>) => void;
  onCancel: () => void;
  isEditing: boolean;
}

interface SubcomponentInputProps {
  label: string;
  suggested: number | null;
  confirmed: number;
  explanation: string | null;
  wasModified: boolean;
  onChange: (value: number) => void;
  color: string;
}

function SubcomponentInput({
  label,
  suggested,
  confirmed,
  explanation,
  wasModified,
  onChange,
  color,
}: SubcomponentInputProps) {
  const { t } = useI18n();
  const [showExplanation, setShowExplanation] = useState(false);
  const isModified = suggested !== null && Math.abs(suggested - confirmed) > 0.1;

  return (
    <div className="border border-slate-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <label className="font-medium text-slate-700 text-sm">{label}</label>
        {suggested !== null && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">{t("suggested")}:</span>
            <span className={`text-sm font-medium ${color}`}>{suggested.toFixed(1)}</span>
            {isModified && (
              <span className="px-1.5 py-0.5 text-xs bg-amber-100 text-amber-700 rounded">
                {t("modified")}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Explanation toggle */}
      {explanation && (
        <button
          type="button"
          onClick={() => setShowExplanation(!showExplanation)}
          className="flex items-center gap-1 text-xs text-teal-600 hover:text-teal-700 mb-3"
        >
          <Lightbulb className="w-3 h-3" />
          {showExplanation ? t("hideExplanation") : t("showExplanation")}
          {showExplanation ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      )}
      {showExplanation && explanation && (
        <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded mb-3">
          {explanation}
        </div>
      )}

      {/* Slider */}
      <div className="flex items-center gap-3">
        <input
          type="range"
          min="0"
          max="5"
          step="0.5"
          value={confirmed}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
        />
        <div className="flex items-center gap-1">
          <input
            type="number"
            min="0"
            max="5"
            step="0.5"
            value={confirmed}
            onChange={(e) => onChange(Math.min(5, Math.max(0, parseFloat(e.target.value) || 0)))}
            className="w-16 px-2 py-1 text-center border border-slate-300 rounded text-sm font-medium"
          />
          <span className="text-sm text-slate-500">/5</span>
        </div>
      </div>
    </div>
  );
}

export function RubiselForm({ assessment, onSave, onCancel, isEditing }: RubiselFormProps) {
  const { t } = useI18n();
  const [formData, setFormData] = useState({
    // Eje A
    toxicExposureConfirmed: assessment.toxicExposureConfirmed,
    symptomManifestConfirmed: assessment.symptomManifestConfirmed,
    intoxicationConfirmed: assessment.intoxicationConfirmed,
    // Eje B
    eatingBehaviorConfirmed: assessment.eatingBehaviorConfirmed,
    digestiveSymptomsConfirmed: assessment.digestiveSymptomsConfirmed,
    systemicEvidenceConfirmed: assessment.systemicEvidenceConfirmed,
    malnutritionConfirmed: assessment.malnutritionConfirmed,
    // Eje C
    functionalEnergyConfirmed: assessment.functionalEnergyConfirmed,
    metabolicActivationConfirmed: assessment.metabolicActivationConfirmed,
    immuneCapacityConfirmed: assessment.immuneCapacityConfirmed,
    inactivationConfirmed: assessment.inactivationConfirmed,
    // Eje D
    emotionalStressConfirmed: assessment.emotionalStressConfirmed,
    contextualStressConfirmed: assessment.contextualStressConfirmed,
    physiologicalStressConfirmed: assessment.physiologicalStressConfirmed,
    stressConfirmed: assessment.stressConfirmed,
    // Vitalidad
    vitalityConfirmed: assessment.vitalityConfirmed,
    // Fase
    currentPhase: assessment.currentPhase,
    phase1Recommendations: assessment.phase1Recommendations || "",
    phase2Recommendations: assessment.phase2Recommendations || "",
    phase3Recommendations: assessment.phase3Recommendations || "",
    clinicalNotes: assessment.clinicalNotes || "",
  });
  const [saving, setSaving] = useState(false);
  const [expandedAxes, setExpandedAxes] = useState<Record<string, boolean>>({
    a: true,
    b: true,
    c: true,
    d: true,
  });

  const toggleAxis = (axis: string) => {
    setExpandedAxes((prev) => ({ ...prev, [axis]: !prev[axis] }));
  };

  // Auto-calculate axis totals
  const calculateAxisTotal = (values: number[]) => {
    const sum = values.reduce((a, b) => a + b, 0);
    return Math.round((sum / values.length) * 10) / 10;
  };

  // Update axis total when subcomponents change
  const updateSubcomponent = (axis: string, field: string, value: number) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      
      // Recalculate axis total
      if (axis === "a") {
        updated.intoxicationConfirmed = calculateAxisTotal([
          field === "toxicExposureConfirmed" ? value : updated.toxicExposureConfirmed,
          field === "symptomManifestConfirmed" ? value : updated.symptomManifestConfirmed,
        ]);
      } else if (axis === "b") {
        updated.malnutritionConfirmed = calculateAxisTotal([
          field === "eatingBehaviorConfirmed" ? value : updated.eatingBehaviorConfirmed,
          field === "digestiveSymptomsConfirmed" ? value : updated.digestiveSymptomsConfirmed,
          field === "systemicEvidenceConfirmed" ? value : updated.systemicEvidenceConfirmed,
        ]);
      } else if (axis === "c") {
        updated.inactivationConfirmed = calculateAxisTotal([
          field === "functionalEnergyConfirmed" ? value : updated.functionalEnergyConfirmed,
          field === "metabolicActivationConfirmed" ? value : updated.metabolicActivationConfirmed,
          field === "immuneCapacityConfirmed" ? value : updated.immuneCapacityConfirmed,
        ]);
      } else if (axis === "d") {
        updated.stressConfirmed = calculateAxisTotal([
          field === "emotionalStressConfirmed" ? value : updated.emotionalStressConfirmed,
          field === "contextualStressConfirmed" ? value : updated.contextualStressConfirmed,
          field === "physiologicalStressConfirmed" ? value : updated.physiologicalStressConfirmed,
        ]);
      }
      
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-teal-600" />
              {isEditing ? t("confirmAssessment") : t("viewAssessment")}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              v{assessment.version} - {assessment.isBaseline ? t("baselineAssessment") : t("followUpAssessment")}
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

      {/* EJE A: INTOXICACIÓN FÍSICA */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => toggleAxis("a")}
          className="w-full flex items-center justify-between p-4 bg-red-50 border-b border-red-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center text-white font-bold">
              A
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-red-800">{t("axisAIntoxication")}</h3>
              <p className="text-xs text-red-600">{t("axisADescription")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-red-700">
              {formData.intoxicationConfirmed.toFixed(1)}/5
            </span>
            {expandedAxes.a ? <ChevronUp className="w-5 h-5 text-red-600" /> : <ChevronDown className="w-5 h-5 text-red-600" />}
          </div>
        </button>
        {expandedAxes.a && (
          <div className="p-4 space-y-4">
            <SubcomponentInput
              label={t("toxicExposure")}
              suggested={assessment.toxicExposureSuggested}
              confirmed={formData.toxicExposureConfirmed}
              explanation={assessment.toxicExposureExplanation}
              wasModified={assessment.toxicExposureModified}
              onChange={(v) => updateSubcomponent("a", "toxicExposureConfirmed", v)}
              color="text-red-600"
            />
            <SubcomponentInput
              label={t("symptomManifestation")}
              suggested={assessment.symptomManifestSuggested}
              confirmed={formData.symptomManifestConfirmed}
              explanation={assessment.symptomManifestExplanation}
              wasModified={assessment.symptomManifestModified}
              onChange={(v) => updateSubcomponent("a", "symptomManifestConfirmed", v)}
              color="text-red-600"
            />
          </div>
        )}
      </div>

      {/* EJE B: DESNUTRICIÓN CELULAR */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => toggleAxis("b")}
          className="w-full flex items-center justify-between p-4 bg-orange-50 border-b border-orange-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold">
              B
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-orange-800">{t("axisBMalnutrition")}</h3>
              <p className="text-xs text-orange-600">{t("axisBDescription")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-orange-700">
              {formData.malnutritionConfirmed.toFixed(1)}/5
            </span>
            {expandedAxes.b ? <ChevronUp className="w-5 h-5 text-orange-600" /> : <ChevronDown className="w-5 h-5 text-orange-600" />}
          </div>
        </button>
        {expandedAxes.b && (
          <div className="p-4 space-y-4">
            <SubcomponentInput
              label={t("eatingBehavior")}
              suggested={assessment.eatingBehaviorSuggested}
              confirmed={formData.eatingBehaviorConfirmed}
              explanation={assessment.eatingBehaviorExplanation}
              wasModified={assessment.eatingBehaviorModified}
              onChange={(v) => updateSubcomponent("b", "eatingBehaviorConfirmed", v)}
              color="text-orange-600"
            />
            <SubcomponentInput
              label={t("digestiveSymptoms")}
              suggested={assessment.digestiveSymptomsSuggested}
              confirmed={formData.digestiveSymptomsConfirmed}
              explanation={assessment.digestiveSymptomsExplanation}
              wasModified={assessment.digestiveSymptomsModified}
              onChange={(v) => updateSubcomponent("b", "digestiveSymptomsConfirmed", v)}
              color="text-orange-600"
            />
            <SubcomponentInput
              label={t("systemicEvidence")}
              suggested={assessment.systemicEvidenceSuggested}
              confirmed={formData.systemicEvidenceConfirmed}
              explanation={assessment.systemicEvidenceExplanation}
              wasModified={assessment.systemicEvidenceModified}
              onChange={(v) => updateSubcomponent("b", "systemicEvidenceConfirmed", v)}
              color="text-orange-600"
            />
          </div>
        )}
      </div>

      {/* EJE C: INACTIVACIÓN CELULAR */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => toggleAxis("c")}
          className="w-full flex items-center justify-between p-4 bg-blue-50 border-b border-blue-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold">
              C
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-blue-800">{t("axisCInactivation")}</h3>
              <p className="text-xs text-blue-600">{t("axisCDescription")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-blue-700">
              {formData.inactivationConfirmed.toFixed(1)}/5
            </span>
            {expandedAxes.c ? <ChevronUp className="w-5 h-5 text-blue-600" /> : <ChevronDown className="w-5 h-5 text-blue-600" />}
          </div>
        </button>
        {expandedAxes.c && (
          <div className="p-4 space-y-4">
            <SubcomponentInput
              label={t("functionalEnergy")}
              suggested={assessment.functionalEnergySuggested}
              confirmed={formData.functionalEnergyConfirmed}
              explanation={assessment.functionalEnergyExplanation}
              wasModified={assessment.functionalEnergyModified}
              onChange={(v) => updateSubcomponent("c", "functionalEnergyConfirmed", v)}
              color="text-blue-600"
            />
            <SubcomponentInput
              label={t("metabolicActivation")}
              suggested={assessment.metabolicActivationSuggested}
              confirmed={formData.metabolicActivationConfirmed}
              explanation={assessment.metabolicActivationExplanation}
              wasModified={assessment.metabolicActivationModified}
              onChange={(v) => updateSubcomponent("c", "metabolicActivationConfirmed", v)}
              color="text-blue-600"
            />
            <SubcomponentInput
              label={t("immuneCapacity")}
              suggested={assessment.immuneCapacitySuggested}
              confirmed={formData.immuneCapacityConfirmed}
              explanation={assessment.immuneCapacityExplanation}
              wasModified={assessment.immuneCapacityModified}
              onChange={(v) => updateSubcomponent("c", "immuneCapacityConfirmed", v)}
              color="text-blue-600"
            />
          </div>
        )}
      </div>

      {/* EJE D: ESTRÉS */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => toggleAxis("d")}
          className="w-full flex items-center justify-between p-4 bg-purple-50 border-b border-purple-100"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center text-white font-bold">
              D
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-purple-800">{t("axisDStress")}</h3>
              <p className="text-xs text-purple-600">{t("axisDDescription")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {formData.stressConfirmed >= 4 && (
              <div className="flex items-center gap-1 text-red-600 text-xs">
                <AlertTriangle className="w-3 h-3" />
                {t("criticalModulator")}
              </div>
            )}
            <span className="text-lg font-bold text-purple-700">
              {formData.stressConfirmed.toFixed(1)}/5
            </span>
            {expandedAxes.d ? <ChevronUp className="w-5 h-5 text-purple-600" /> : <ChevronDown className="w-5 h-5 text-purple-600" />}
          </div>
        </button>
        {expandedAxes.d && (
          <div className="p-4 space-y-4">
            <SubcomponentInput
              label={t("emotionalStress")}
              suggested={assessment.emotionalStressSuggested}
              confirmed={formData.emotionalStressConfirmed}
              explanation={assessment.emotionalStressExplanation}
              wasModified={assessment.emotionalStressModified}
              onChange={(v) => updateSubcomponent("d", "emotionalStressConfirmed", v)}
              color="text-purple-600"
            />
            <SubcomponentInput
              label={t("contextualStress")}
              suggested={assessment.contextualStressSuggested}
              confirmed={formData.contextualStressConfirmed}
              explanation={assessment.contextualStressExplanation}
              wasModified={assessment.contextualStressModified}
              onChange={(v) => updateSubcomponent("d", "contextualStressConfirmed", v)}
              color="text-purple-600"
            />
            <SubcomponentInput
              label={t("physiologicalStress")}
              suggested={assessment.physiologicalStressSuggested}
              confirmed={formData.physiologicalStressConfirmed}
              explanation={assessment.physiologicalStressExplanation}
              wasModified={assessment.physiologicalStressModified}
              onChange={(v) => updateSubcomponent("d", "physiologicalStressConfirmed", v)}
              color="text-purple-600"
            />
          </div>
        )}
      </div>

      {/* VITALIDAD */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5 text-pink-500" />
          {t("vitalityAssessment")}
        </h3>
        {assessment.vitalityExplanation && (
          <div className="text-sm text-slate-500 bg-slate-50 p-3 rounded-lg mb-4">
            {assessment.vitalityExplanation}
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(["ALTA", "MEDIA", "BAJA", "COMPROMETIDA"] as const).map((level) => {
            const colors = {
              ALTA: "border-green-300 bg-green-50 text-green-700",
              MEDIA: "border-yellow-300 bg-yellow-50 text-yellow-700",
              BAJA: "border-orange-300 bg-orange-50 text-orange-700",
              COMPROMETIDA: "border-red-300 bg-red-50 text-red-700",
            };
            return (
              <button
                key={level}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, vitalityConfirmed: level }))}
                className={`p-3 rounded-lg border-2 transition-all text-center ${
                  formData.vitalityConfirmed === level
                    ? `${colors[level]} ring-2 ring-offset-2 ring-teal-500`
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="font-semibold text-sm">{t(`vitality${level}`)}</div>
                {assessment.vitalitySuggested === level && (
                  <div className="text-xs text-teal-600 mt-1">{t("suggested")}</div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* FASE TERAPÉUTICA */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">{t("therapeuticPhase")}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { value: "PHASE_1_DETOX", icon: AlertTriangle, color: "border-red-300 bg-red-50 text-red-700" },
            { value: "PHASE_2_RESTORE", icon: Heart, color: "border-amber-300 bg-amber-50 text-amber-700" },
            { value: "PHASE_3_OPTIMIZE", icon: Zap, color: "border-green-300 bg-green-50 text-green-700" },
          ].map((phase) => {
            const Icon = phase.icon;
            return (
              <button
                key={phase.value}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, currentPhase: phase.value }))}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  formData.currentPhase === phase.value
                    ? `${phase.color} ring-2 ring-offset-2 ring-teal-500`
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Icon className="w-5 h-5 mb-2" />
                <div className="font-semibold text-sm">{t(`phase${phase.value.split("_")[1]}${phase.value.split("_")[2]}`)}</div>
              </button>
            );
          })}
        </div>

        {/* Phase Recommendations */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-red-700 mb-2 block">
              {t("phase1Recommendations")}
            </label>
            <textarea
              value={formData.phase1Recommendations}
              onChange={(e) => setFormData((prev) => ({ ...prev, phase1Recommendations: e.target.value }))}
              placeholder={t("phase1Placeholder")}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none text-sm"
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-amber-700 mb-2 block">
              {t("phase2Recommendations")}
            </label>
            <textarea
              value={formData.phase2Recommendations}
              onChange={(e) => setFormData((prev) => ({ ...prev, phase2Recommendations: e.target.value }))}
              placeholder={t("phase2Placeholder")}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none text-sm"
              rows={3}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-green-700 mb-2 block">
              {t("phase3Recommendations")}
            </label>
            <textarea
              value={formData.phase3Recommendations}
              onChange={(e) => setFormData((prev) => ({ ...prev, phase3Recommendations: e.target.value }))}
              placeholder={t("phase3Placeholder")}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none text-sm"
              rows={3}
            />
          </div>
        </div>
      </div>

      {/* NOTAS CLÍNICAS */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 className="font-semibold text-slate-800 mb-4">{t("clinicalNotes")}</h3>
        <textarea
          value={formData.clinicalNotes}
          onChange={(e) => setFormData((prev) => ({ ...prev, clinicalNotes: e.target.value }))}
          placeholder={t("clinicalNotesPlaceholder")}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 resize-none"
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
          {saving ? t("saving") : t("confirmAndSave")}
        </button>
      </div>
    </form>
  );
}
