"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { RubiselAssessment } from "./rubisel-tab";
import { 
  FileText, 
  User, 
  Download, 
  ChevronDown, 
  ChevronUp,
  Heart,
  Target,
  Activity,
  Brain,
  Zap,
  Shield,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";

interface StrategicSummary {
  globalTerrainStatus: string;
  domainAnalysis: {
    carga: {
      intoxicacion: string;
      estres: string;
    };
    capacidad: {
      nutricion: string;
      activacion: string;
    };
  };
  vitality: string;
  therapeuticPriority: string;
  timestamp: string;
}

interface RubiselSummaryProps {
  assessment: RubiselAssessment;
  patientName: string;
  patientId: string;
}

export function RubiselSummary({ assessment, patientName, patientId }: RubiselSummaryProps) {
  const { t, language } = useI18n();
  const [showPatientVersion, setShowPatientVersion] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    global: true,
    carga: true,
    capacidad: true,
    vitality: true,
    priority: true,
  });

  const dateLocale = language === "es" ? es : enUS;

  const handleExportPDF = async () => {
    setExporting(true);
    try {
      const includePatient = showPatientVersion ? "true" : "false";
      const response = await fetch(
        `/api/patients/${patientId}/rubisel/${assessment.id}/export-pdf?includePatient=${includePatient}`
      );
      
      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `resumen_rubisel_${assessment.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error exporting PDF:", error);
      alert(t("exportPDFError") || "Error exporting PDF");
    } finally {
      setExporting(false);
    }
  };

  // Parse strategic summary
  let strategicSummary: StrategicSummary | null = null;
  try {
    if (assessment.strategicSummary) {
      strategicSummary = JSON.parse(assessment.strategicSummary);
    }
  } catch (e) {
    console.error("Error parsing strategic summary:", e);
  }

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // If no summary generated yet
  if (!strategicSummary && !assessment.patientSummary) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-amber-800 mb-2">
          {t("summaryNotGenerated")}
        </h3>
        <p className="text-amber-600 text-sm">
          {t("summaryNotGeneratedDesc")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with toggle */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl shadow-lg p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FileText className="w-6 h-6" />
              {t("strategicCaseSummary")}
            </h2>
            <p className="text-indigo-100 mt-1 text-sm">
              {t("summaryGeneratedAt")}: {assessment.summaryGeneratedAt 
                ? format(new Date(assessment.summaryGeneratedAt), "PPP p", { locale: dateLocale })
                : t("notAvailable")}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowPatientVersion(!showPatientVersion)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                showPatientVersion
                  ? "bg-white text-indigo-700"
                  : "bg-indigo-500 text-white hover:bg-indigo-400"
              }`}
            >
              <User className="w-4 h-4" />
              {showPatientVersion ? t("showDoctorVersion") : t("showPatientVersion")}
            </button>
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="flex items-center gap-2 px-4 py-2 bg-white text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors text-sm font-medium disabled:opacity-50"
            >
              {exporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                  {t("exporting") || "Exporting..."}
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  {t("exportPDF")}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Patient Version - Simple Summary */}
      {showPatientVersion ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800">
                {t("summaryForPatient")}
              </h3>
              <p className="text-sm text-slate-500">{patientName}</p>
            </div>
          </div>
          <div className="prose prose-slate max-w-none">
            <p className="text-slate-700 text-lg leading-relaxed">
              {assessment.patientSummary || t("noPatientSummary")}
            </p>
          </div>
        </div>
      ) : (
        /* Doctor Version - Full Strategic Summary */
        <div className="space-y-4">
          {/* 1. Estado Global del Terreno */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <button
              onClick={() => toggleSection("global")}
              className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-teal-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {t("globalTerrainStatus")}
                </h3>
              </div>
              {expandedSections.global ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>
            {expandedSections.global && (
              <div className="px-5 pb-5">
                <p className="text-slate-700 leading-relaxed">
                  {strategicSummary?.globalTerrainStatus}
                </p>
              </div>
            )}
          </div>

          {/* 2. Análisis por Dominio - Carga */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <button
              onClick={() => toggleSection("carga")}
              className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">
                    {t("domainLoad")}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {t("domainLoadSubtitle")}
                  </p>
                </div>
              </div>
              {expandedSections.carga ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>
            {expandedSections.carga && (
              <div className="px-5 pb-5 space-y-4">
                <div className="border-l-4 border-red-400 pl-4">
                  <h4 className="font-medium text-slate-700 mb-2">
                    {t("physicalIntoxication")}
                  </h4>
                  <p className="text-slate-600 text-sm">
                    {strategicSummary?.domainAnalysis.carga.intoxicacion}
                  </p>
                </div>
                <div className="border-l-4 border-purple-400 pl-4">
                  <h4 className="font-medium text-slate-700 mb-2">
                    {t("stressMentalIntox")}
                  </h4>
                  <p className="text-slate-600 text-sm">
                    {strategicSummary?.domainAnalysis.carga.estres}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 2. Análisis por Dominio - Capacidad */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <button
              onClick={() => toggleSection("capacidad")}
              className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">
                    {t("domainCapacity")}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {t("domainCapacitySubtitle")}
                  </p>
                </div>
              </div>
              {expandedSections.capacidad ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>
            {expandedSections.capacidad && (
              <div className="px-5 pb-5 space-y-4">
                <div className="border-l-4 border-orange-400 pl-4">
                  <h4 className="font-medium text-slate-700 mb-2">
                    {t("cellularNutrition")}
                  </h4>
                  <p className="text-slate-600 text-sm">
                    {strategicSummary?.domainAnalysis.capacidad.nutricion}
                  </p>
                </div>
                <div className="border-l-4 border-blue-400 pl-4">
                  <h4 className="font-medium text-slate-700 mb-2">
                    {t("cellularActivation")}
                  </h4>
                  <p className="text-slate-600 text-sm">
                    {strategicSummary?.domainAnalysis.capacidad.activacion}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 3. Vitalidad */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <button
              onClick={() => toggleSection("vitality")}
              className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Heart className="w-5 h-5 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {t("vitalityAssessment")}
                </h3>
              </div>
              {expandedSections.vitality ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>
            {expandedSections.vitality && (
              <div className="px-5 pb-5">
                <p className="text-slate-700 leading-relaxed">
                  {strategicSummary?.vitality}
                </p>
              </div>
            )}
          </div>

          {/* 4. Prioridad Terapéutica */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <button
              onClick={() => toggleSection("priority")}
              className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">
                  {t("therapeuticPriority")}
                </h3>
              </div>
              {expandedSections.priority ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>
            {expandedSections.priority && (
              <div className="px-5 pb-5">
                <p className="text-slate-700 leading-relaxed font-medium">
                  {strategicSummary?.therapeuticPriority}
                </p>
              </div>
            )}
          </div>

          {/* Metadata */}
          <div className="text-center text-sm text-slate-400 py-2">
            {t("confirmedBy")}: {assessment.confirmedBy || t("notAvailable")} | 
            {assessment.confirmedAt && format(new Date(assessment.confirmedAt), "PPP p", { locale: dateLocale })}
          </div>
        </div>
      )}
    </div>
  );
}
