"use client";

import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { TerrainChart } from "./terrain-chart";
import { TerrainEvolution } from "./terrain-evolution";
import { TerrainForm } from "./terrain-form";
import { Plus, History, TrendingUp, Activity, AlertTriangle, Heart, Zap, Brain } from "lucide-react";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";

interface TerrainAssessment {
  id: string;
  assessmentDate: string;
  intoxicationLevel: number;
  malnutritionLevel: number;
  inactivationLevel: number;
  stressLevel: number;
  vitalityLevel: "ALTA" | "MEDIA" | "BAJA" | "COMPROMETIDA";
  currentPhase: "PHASE_1_DETOX" | "PHASE_2_RESTORE" | "PHASE_3_OPTIMIZE";
  clinicalNotes: string | null;
  phase1Recommendations: string | null;
  phase2Recommendations: string | null;
  phase3Recommendations: string | null;
  treatmentIntensity: string | null;
  isBaseline: boolean;
}

interface TerrainTabProps {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
  };
  onUpdate: () => void;
}

export function TerrainTab({ patient, onUpdate }: TerrainTabProps) {
  const { t, language } = useI18n();
  const [assessments, setAssessments] = useState<TerrainAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<TerrainAssessment | null>(null);
  const [viewMode, setViewMode] = useState<"current" | "evolution" | "history">("current");

  const dateLocale = language === "es" ? es : enUS;

  const fetchAssessments = async () => {
    try {
      const res = await fetch(`/api/patients/${patient.id}/terrain`);
      if (res.ok) {
        const data = await res.json();
        setAssessments(data);
        if (data.length > 0 && !selectedAssessment) {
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

  const handleSaveAssessment = async (data: Partial<TerrainAssessment>) => {
    try {
      const res = await fetch(`/api/patients/${patient.id}/terrain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setShowForm(false);
        fetchAssessments();
        onUpdate();
      }
    } catch (error) {
      console.error("Error saving assessment:", error);
    }
  };

  const getVitalityColor = (level: string) => {
    switch (level) {
      case "ALTA":
        return "bg-green-100 text-green-800 border-green-300";
      case "MEDIA":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "BAJA":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "COMPROMETIDA":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  const getPhaseInfo = (phase: string) => {
    switch (phase) {
      case "PHASE_1_DETOX":
        return {
          label: t("phase1Detox"),
          icon: AlertTriangle,
          color: "text-red-600 bg-red-50",
        };
      case "PHASE_2_RESTORE":
        return {
          label: t("phase2Restore"),
          icon: Heart,
          color: "text-amber-600 bg-amber-50",
        };
      case "PHASE_3_OPTIMIZE":
        return {
          label: t("phase3Optimize"),
          icon: Zap,
          color: "text-green-600 bg-green-50",
        };
      default:
        return { label: phase, icon: Activity, color: "text-slate-600 bg-slate-50" };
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

  if (showForm) {
    return (
      <TerrainForm
        onSave={handleSaveAssessment}
        onCancel={() => setShowForm(false)}
        isFirstAssessment={assessments.length === 0}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with actions */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Brain className="w-6 h-6 text-teal-600" />
              {t("cellularTerrainAssessment")}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {t("cellularTerrainDescription")}
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            {t("newAssessment")}
          </button>
        </div>

        {/* View mode tabs */}
        {assessments.length > 0 && (
          <div className="flex gap-2 mt-4 border-t pt-4">
            <button
              onClick={() => setViewMode("current")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === "current"
                  ? "bg-teal-100 text-teal-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Activity className="w-4 h-4" />
              {t("currentProfile")}
            </button>
            <button
              onClick={() => setViewMode("evolution")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === "evolution"
                  ? "bg-teal-100 text-teal-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              {t("evolution")}
            </button>
            <button
              onClick={() => setViewMode("history")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === "history"
                  ? "bg-teal-100 text-teal-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <History className="w-4 h-4" />
              {t("assessmentHistory")}
            </button>
          </div>
        )}
      </div>

      {assessments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-12 text-center">
          <Brain className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700 mb-2">
            {t("noAssessmentsYet")}
          </h3>
          <p className="text-slate-500 mb-6">{t("createFirstAssessment")}</p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            {t("createBaselineAssessment")}
          </button>
        </div>
      ) : (
        <>
          {viewMode === "current" && latestAssessment && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Terrain Profile Chart */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">
                  {t("terrainProfile")}
                </h3>
                <TerrainChart assessment={latestAssessment} />
              </div>

              {/* Current Status */}
              <div className="space-y-4">
                {/* Vitality Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    {t("vitalityStatus")}
                  </h3>
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border font-semibold ${getVitalityColor(
                      latestAssessment.vitalityLevel
                    )}`}
                  >
                    <Heart className="w-5 h-5" />
                    {t(`vitality${latestAssessment.vitalityLevel}`)}
                  </div>
                  <p className="text-sm text-slate-500 mt-3">
                    {t(`vitalityDesc${latestAssessment.vitalityLevel}`)}
                  </p>
                </div>

                {/* Current Phase Card */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    {t("therapeuticPhase")}
                  </h3>
                  {(() => {
                    const phaseInfo = getPhaseInfo(latestAssessment.currentPhase);
                    const PhaseIcon = phaseInfo.icon;
                    return (
                      <div
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${phaseInfo.color}`}
                      >
                        <PhaseIcon className="w-5 h-5" />
                        <span className="font-semibold">{phaseInfo.label}</span>
                      </div>
                    );
                  })()}
                  <p className="text-sm text-slate-500 mt-3">
                    {t(`${latestAssessment.currentPhase.toLowerCase()}Desc`)}
                  </p>
                </div>

                {/* Treatment Intensity */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    {t("treatmentIntensity")}
                  </h3>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`w-8 h-2 rounded-full ${
                            (latestAssessment.treatmentIntensity === "very_gentle" && level <= 1) ||
                            (latestAssessment.treatmentIntensity === "gentle" && level <= 2) ||
                            (latestAssessment.treatmentIntensity === "moderate" && level <= 3) ||
                            (latestAssessment.treatmentIntensity === "intensive" && level <= 4)
                              ? "bg-teal-500"
                              : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-medium text-slate-700 capitalize">
                      {t(`intensity_${latestAssessment.treatmentIntensity || "moderate"}`)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Phase Recommendations */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">
                  {t("phaseRecommendations")}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Phase 1 */}
                  <div className="border border-red-200 rounded-lg p-4 bg-red-50/50">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <span className="font-semibold text-red-800">{t("phase1Detox")}</span>
                    </div>
                    <p className="text-sm text-slate-600 whitespace-pre-wrap">
                      {latestAssessment.phase1Recommendations || t("noRecommendationsYet")}
                    </p>
                  </div>

                  {/* Phase 2 */}
                  <div className="border border-amber-200 rounded-lg p-4 bg-amber-50/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Heart className="w-5 h-5 text-amber-600" />
                      <span className="font-semibold text-amber-800">{t("phase2Restore")}</span>
                    </div>
                    <p className="text-sm text-slate-600 whitespace-pre-wrap">
                      {latestAssessment.phase2Recommendations || t("noRecommendationsYet")}
                    </p>
                  </div>

                  {/* Phase 3 */}
                  <div className="border border-green-200 rounded-lg p-4 bg-green-50/50">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-5 h-5 text-green-600" />
                      <span className="font-semibold text-green-800">{t("phase3Optimize")}</span>
                    </div>
                    <p className="text-sm text-slate-600 whitespace-pre-wrap">
                      {latestAssessment.phase3Recommendations || t("noRecommendationsYet")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Clinical Notes */}
              {latestAssessment.clinicalNotes && (
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                  <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    {t("clinicalNotes")}
                  </h3>
                  <p className="text-slate-600 whitespace-pre-wrap">
                    {latestAssessment.clinicalNotes}
                  </p>
                </div>
              )}
            </div>
          )}

          {viewMode === "evolution" && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="text-lg font-semibold text-slate-800 mb-4">
                {t("terrainEvolution")}
              </h3>
              <TerrainEvolution assessments={assessments} />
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
                        <div className="text-sm text-slate-500">
                          {format(new Date(assessment.assessmentDate), "PPP", {
                            locale: dateLocale,
                          })}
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
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getVitalityColor(
                          assessment.vitalityLevel
                        )}`}
                      >
                        {t(`vitality${assessment.vitalityLevel}`)}
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500">{t("intoxication")}:</span>
                        <span className="ml-1 font-medium">{assessment.intoxicationLevel}/5</span>
                      </div>
                      <div>
                        <span className="text-slate-500">{t("malnutrition")}:</span>
                        <span className="ml-1 font-medium">{assessment.malnutritionLevel}/5</span>
                      </div>
                      <div>
                        <span className="text-slate-500">{t("inactivation")}:</span>
                        <span className="ml-1 font-medium">{assessment.inactivationLevel}/5</span>
                      </div>
                      <div>
                        <span className="text-slate-500">{t("stress")}:</span>
                        <span className="ml-1 font-medium">{assessment.stressLevel}/5</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
