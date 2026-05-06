"use client";

import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { RubiselForm } from "./rubisel-form";
import { RubiselChart } from "./rubisel-chart";
import { RubiselGlobal } from "./rubisel-global";
import { RubiselSummary } from "./rubisel-summary";
import { Plus, History, TrendingUp, Activity, Brain, Sparkles, AlertTriangle, FileText } from "lucide-react";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";

export interface RubiselAssessment {
  id: string;
  assessmentDate: string;
  version: number;
  isBaseline: boolean;
  
  // Eje A
  toxicExposureSuggested: number | null;
  toxicExposureConfirmed: number;
  toxicExposureExplanation: string | null;
  toxicExposureModified: boolean;
  symptomManifestSuggested: number | null;
  symptomManifestConfirmed: number;
  symptomManifestExplanation: string | null;
  symptomManifestModified: boolean;
  intoxicationSuggested: number | null;
  intoxicationConfirmed: number;
  intoxicationExplanation: string | null;
  
  // Eje B
  eatingBehaviorSuggested: number | null;
  eatingBehaviorConfirmed: number;
  eatingBehaviorExplanation: string | null;
  eatingBehaviorModified: boolean;
  digestiveSymptomsSuggested: number | null;
  digestiveSymptomsConfirmed: number;
  digestiveSymptomsExplanation: string | null;
  digestiveSymptomsModified: boolean;
  systemicEvidenceSuggested: number | null;
  systemicEvidenceConfirmed: number;
  systemicEvidenceExplanation: string | null;
  systemicEvidenceModified: boolean;
  malnutritionSuggested: number | null;
  malnutritionConfirmed: number;
  malnutritionExplanation: string | null;
  
  // Eje C
  functionalEnergySuggested: number | null;
  functionalEnergyConfirmed: number;
  functionalEnergyExplanation: string | null;
  functionalEnergyModified: boolean;
  metabolicActivationSuggested: number | null;
  metabolicActivationConfirmed: number;
  metabolicActivationExplanation: string | null;
  metabolicActivationModified: boolean;
  immuneCapacitySuggested: number | null;
  immuneCapacityConfirmed: number;
  immuneCapacityExplanation: string | null;
  immuneCapacityModified: boolean;
  inactivationSuggested: number | null;
  inactivationConfirmed: number;
  inactivationExplanation: string | null;
  
  // Eje D
  emotionalStressSuggested: number | null;
  emotionalStressConfirmed: number;
  emotionalStressExplanation: string | null;
  emotionalStressModified: boolean;
  contextualStressSuggested: number | null;
  contextualStressConfirmed: number;
  contextualStressExplanation: string | null;
  contextualStressModified: boolean;
  physiologicalStressSuggested: number | null;
  physiologicalStressConfirmed: number;
  physiologicalStressExplanation: string | null;
  physiologicalStressModified: boolean;
  stressSuggested: number | null;
  stressConfirmed: number;
  stressExplanation: string | null;
  
  // Vitalidad
  vitalitySuggested: string | null;
  vitalityConfirmed: string;
  vitalityExplanation: string | null;
  vitalityModified: boolean;
  
  // Global
  globalScore: number | null;
  dominantAxis: string | null;
  stressIsCritical: boolean;
  globalStatus: string;
  globalExplanation: string | null;
  
  // Fase
  currentPhase: string;
  treatmentIntensity: string | null;
  phase1Recommendations: string | null;
  phase2Recommendations: string | null;
  phase3Recommendations: string | null;
  clinicalNotes: string | null;
  
  // Auditoría
  assessedBy: string | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  
  // Resumen Estratégico
  strategicSummary: string | null;
  patientSummary: string | null;
  summaryGeneratedAt: string | null;
}

interface RubiselTabProps {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
  };
  onUpdate: () => void;
}

export function RubiselTab({ patient, onUpdate }: RubiselTabProps) {
  const { t, language } = useI18n();
  const [assessments, setAssessments] = useState<RubiselAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<RubiselAssessment | null>(null);
  const [viewMode, setViewMode] = useState<"current" | "evolution" | "history" | "summary">("current");
  const [editMode, setEditMode] = useState(false);

  const dateLocale = language === "es" ? es : enUS;

  const fetchAssessments = async () => {
    try {
      const res = await fetch(`/api/patients/${patient.id}/rubisel`);
      if (res.ok) {
        const data = await res.json();
        setAssessments(data);
        if (data.length > 0) {
          setSelectedAssessment(data[0]);
        }
      }
    } catch (error) {
      console.error("Error fetching assessments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, [patient.id]);

  const handleCreateAssessment = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch(`/api/patients/${patient.id}/rubisel`, {
        method: "POST",
      });

      if (res.ok) {
        const newAssessment = await res.json();
        setSelectedAssessment(newAssessment);
        setShowForm(true);
        setEditMode(true);
        fetchAssessments();
        onUpdate();
      }
    } catch (error) {
      console.error("Error creating assessment:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpdateAssessment = async (data: Partial<RubiselAssessment>) => {
    if (!selectedAssessment) return;
    
    try {
      const res = await fetch(`/api/patients/${patient.id}/rubisel/${selectedAssessment.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const updated = await res.json();
        setSelectedAssessment(updated);
        setShowForm(false);
        setEditMode(false);
        fetchAssessments();
        onUpdate();
      }
    } catch (error) {
      console.error("Error updating assessment:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ESTABLE":
        return "bg-green-100 text-green-800 border-green-300";
      case "COMPROMISO_LEVE":
        return "bg-blue-100 text-blue-800 border-blue-300";
      case "MODERADO":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "ALTO_COMPROMISO":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "RIESGO_BIOLOGICO":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  const latestAssessment = assessments[0];

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
        </div>
      </div>
    );
  }

  if (showForm && selectedAssessment) {
    return (
      <RubiselForm
        assessment={selectedAssessment}
        onSave={handleUpdateAssessment}
        onCancel={() => {
          setShowForm(false);
          setEditMode(false);
        }}
        isEditing={editMode}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-xl shadow-lg p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Brain className="w-6 h-6" />
              {t("rubiselModel")}
            </h2>
            <p className="text-teal-100 mt-1 text-sm">
              {t("rubiselModelDescription")}
            </p>
          </div>
          <button
            onClick={handleCreateAssessment}
            disabled={analyzing}
            className="flex items-center gap-2 px-5 py-2.5 bg-white text-teal-700 rounded-lg hover:bg-teal-50 transition-colors font-medium disabled:opacity-50"
          >
            {analyzing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-600"></div>
                {t("analyzing")}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {t("newRubiselAssessment")}
              </>
            )}
          </button>
        </div>

        {/* View mode tabs */}
        {assessments.length > 0 && (
          <div className="flex gap-2 mt-4 pt-4 border-t border-teal-500">
            <button
              onClick={() => setViewMode("current")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === "current"
                  ? "bg-white text-teal-700"
                  : "text-teal-100 hover:bg-teal-600"
              }`}
            >
              <Activity className="w-4 h-4" />
              {t("currentProfile")}
            </button>
            <button
              onClick={() => setViewMode("evolution")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === "evolution"
                  ? "bg-white text-teal-700"
                  : "text-teal-100 hover:bg-teal-600"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              {t("evolution")}
            </button>
            <button
              onClick={() => setViewMode("history")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === "history"
                  ? "bg-white text-teal-700"
                  : "text-teal-100 hover:bg-teal-600"
              }`}
            >
              <History className="w-4 h-4" />
              {t("assessmentHistory")}
            </button>
            <button
              onClick={() => setViewMode("summary")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === "summary"
                  ? "bg-white text-teal-700"
                  : "text-teal-100 hover:bg-teal-600"
              }`}
            >
              <FileText className="w-4 h-4" />
              {t("strategicSummary")}
            </button>
          </div>
        )}
      </div>

      {assessments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
          <Brain className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            {t("noRubiselAssessmentsYet")}
          </h3>
          <p className="text-slate-500 mb-6 max-w-md mx-auto">
            {t("rubiselFirstAssessmentDesc")}
          </p>
          <button
            onClick={handleCreateAssessment}
            disabled={analyzing}
            className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium disabled:opacity-50"
          >
            {analyzing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                {t("analyzingPatientData")}
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                {t("createRubiselBaseline")}
              </>
            )}
          </button>
        </div>
      ) : (
        <>
          {viewMode === "current" && latestAssessment && (
            <div className="space-y-6">
              {/* Global Classification Card */}
              <RubiselGlobal assessment={latestAssessment} />

              {/* Charts and Details */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Radar Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-800">
                      {t("terrainProfile")}
                    </h3>
                    <button
                      onClick={() => {
                        setSelectedAssessment(latestAssessment);
                        setShowForm(true);
                        setEditMode(true);
                      }}
                      className="text-sm text-teal-600 hover:text-teal-700 font-medium"
                    >
                      {t("editValues")}
                    </button>
                  </div>
                  <RubiselChart assessment={latestAssessment} />
                </div>

                {/* Axis Details */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    {t("axisDetails")}
                  </h3>
                  <div className="space-y-4">
                    {/* Eje A */}
                    <div className="border-l-4 border-red-400 pl-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-700">{t("axisAIntoxication")}</span>
                        <span className="text-lg font-bold text-red-600">
                          {latestAssessment.intoxicationConfirmed.toFixed(1)}/5
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {latestAssessment.intoxicationExplanation}
                      </p>
                    </div>

                    {/* Eje B */}
                    <div className="border-l-4 border-orange-400 pl-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-700">{t("axisBMalnutrition")}</span>
                        <span className="text-lg font-bold text-orange-600">
                          {latestAssessment.malnutritionConfirmed.toFixed(1)}/5
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {latestAssessment.malnutritionExplanation}
                      </p>
                    </div>

                    {/* Eje C */}
                    <div className="border-l-4 border-blue-400 pl-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-700">{t("axisCInactivation")}</span>
                        <span className="text-lg font-bold text-blue-600">
                          {latestAssessment.inactivationConfirmed.toFixed(1)}/5
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">
                        {latestAssessment.inactivationExplanation}
                      </p>
                    </div>

                    {/* Eje D */}
                    <div className="border-l-4 border-purple-400 pl-4">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-700">{t("axisDStress")}</span>
                        <span className="text-lg font-bold text-purple-600">
                          {latestAssessment.stressConfirmed.toFixed(1)}/5
                        </span>
                      </div>
                      {latestAssessment.stressIsCritical && (
                        <div className="flex items-center gap-1 text-red-600 text-xs mt-1">
                          <AlertTriangle className="w-3 h-3" />
                          {t("stressCriticalModulator")}
                        </div>
                      )}
                      <p className="text-sm text-slate-500 mt-1">
                        {latestAssessment.stressExplanation}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phase Recommendations */}
              {(latestAssessment.phase1Recommendations || latestAssessment.phase2Recommendations || latestAssessment.phase3Recommendations) && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    {t("phaseRecommendations")}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {latestAssessment.phase1Recommendations && (
                      <div className="border border-red-200 rounded-lg p-4 bg-red-50/50">
                        <h4 className="font-medium text-red-800 mb-2">{t("phase1Detox")}</h4>
                        <p className="text-sm text-slate-600 whitespace-pre-wrap">
                          {latestAssessment.phase1Recommendations}
                        </p>
                      </div>
                    )}
                    {latestAssessment.phase2Recommendations && (
                      <div className="border border-amber-200 rounded-lg p-4 bg-amber-50/50">
                        <h4 className="font-medium text-amber-800 mb-2">{t("phase2Restore")}</h4>
                        <p className="text-sm text-slate-600 whitespace-pre-wrap">
                          {latestAssessment.phase2Recommendations}
                        </p>
                      </div>
                    )}
                    {latestAssessment.phase3Recommendations && (
                      <div className="border border-green-200 rounded-lg p-4 bg-green-50/50">
                        <h4 className="font-medium text-green-800 mb-2">{t("phase3Optimize")}</h4>
                        <p className="text-sm text-slate-600 whitespace-pre-wrap">
                          {latestAssessment.phase3Recommendations}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {viewMode === "evolution" && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">
                {t("terrainEvolution")}
              </h3>
              <RubiselChart assessments={assessments} showEvolution />
            </div>
          )}

          {viewMode === "history" && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">
                {t("assessmentHistory")}
              </h3>
              <div className="space-y-4">
                {assessments.map((assessment, index) => (
                  <div
                    key={assessment.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                      selectedAssessment?.id === assessment.id
                        ? "border-teal-300 bg-teal-50"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                    onClick={() => {
                      setSelectedAssessment(assessment);
                      setViewMode("current");
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-sm font-medium text-slate-700">
                          v{assessment.version} - {format(new Date(assessment.assessmentDate), "PPP", { locale: dateLocale })}
                        </div>
                        {assessment.isBaseline && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                            {t("baseline")}
                          </span>
                        )}
                        {index === 0 && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                            {t("latest")}
                          </span>
                        )}
                        {assessment.strategicSummary && (
                          <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full">
                            {t("hasSummary")}
                          </span>
                        )}
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(assessment.globalStatus)}`}>
                        {t(`status_${assessment.globalStatus}`)}
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500">{t("intoxicationShort")}:</span>
                        <span className="ml-1 font-medium text-red-600">{assessment.intoxicationConfirmed.toFixed(1)}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">{t("malnutritionShort")}:</span>
                        <span className="ml-1 font-medium text-orange-600">{assessment.malnutritionConfirmed.toFixed(1)}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">{t("inactivationShort")}:</span>
                        <span className="ml-1 font-medium text-blue-600">{assessment.inactivationConfirmed.toFixed(1)}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">{t("stressShort")}:</span>
                        <span className="ml-1 font-medium text-purple-600">{assessment.stressConfirmed.toFixed(1)}</span>
                        {assessment.stressIsCritical && (
                          <AlertTriangle className="inline w-3 h-3 text-red-500 ml-1" />
                        )}
                      </div>
                    </div>
                    {assessment.confirmedBy && (
                      <div className="mt-2 text-xs text-slate-400">
                        {t("confirmedBy")}: {assessment.confirmedBy}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {viewMode === "summary" && latestAssessment && (
            <RubiselSummary 
              assessment={latestAssessment}
              patientName={`${patient.firstName} ${patient.lastName}`}
              patientId={patient.id}
            />
          )}
        </>
      )}
    </div>
  );
}
