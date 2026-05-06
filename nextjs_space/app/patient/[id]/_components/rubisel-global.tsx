"use client";

import { useI18n } from "@/lib/i18n";
import { RubiselAssessment } from "./rubisel-tab";
import { AlertTriangle, TrendingUp, Shield, Heart, Zap, Activity } from "lucide-react";

interface RubiselGlobalProps {
  assessment: RubiselAssessment;
}

export function RubiselGlobal({ assessment }: RubiselGlobalProps) {
  const { t } = useI18n();

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "ESTABLE":
        return {
          icon: Shield,
          color: "from-green-500 to-green-600",
          bgColor: "bg-green-50",
          textColor: "text-green-800",
          borderColor: "border-green-200",
        };
      case "COMPROMISO_LEVE":
        return {
          icon: Activity,
          color: "from-blue-500 to-blue-600",
          bgColor: "bg-blue-50",
          textColor: "text-blue-800",
          borderColor: "border-blue-200",
        };
      case "MODERADO":
        return {
          icon: TrendingUp,
          color: "from-yellow-500 to-yellow-600",
          bgColor: "bg-yellow-50",
          textColor: "text-yellow-800",
          borderColor: "border-yellow-200",
        };
      case "ALTO_COMPROMISO":
        return {
          icon: AlertTriangle,
          color: "from-orange-500 to-orange-600",
          bgColor: "bg-orange-50",
          textColor: "text-orange-800",
          borderColor: "border-orange-200",
        };
      case "RIESGO_BIOLOGICO":
        return {
          icon: AlertTriangle,
          color: "from-red-500 to-red-600",
          bgColor: "bg-red-50",
          textColor: "text-red-800",
          borderColor: "border-red-200",
        };
      default:
        return {
          icon: Activity,
          color: "from-slate-500 to-slate-600",
          bgColor: "bg-slate-50",
          textColor: "text-slate-800",
          borderColor: "border-slate-200",
        };
    }
  };

  const getVitalityConfig = (vitality: string) => {
    switch (vitality) {
      case "ALTA":
        return { color: "text-green-600", bgColor: "bg-green-100" };
      case "MEDIA":
        return { color: "text-yellow-600", bgColor: "bg-yellow-100" };
      case "BAJA":
        return { color: "text-orange-600", bgColor: "bg-orange-100" };
      case "COMPROMETIDA":
        return { color: "text-red-600", bgColor: "bg-red-100" };
      default:
        return { color: "text-slate-600", bgColor: "bg-slate-100" };
    }
  };

  const getPhaseConfig = (phase: string) => {
    switch (phase) {
      case "PHASE_1_DETOX":
        return { icon: AlertTriangle, color: "text-red-600", bgColor: "bg-red-100" };
      case "PHASE_2_RESTORE":
        return { icon: Heart, color: "text-amber-600", bgColor: "bg-amber-100" };
      case "PHASE_3_OPTIMIZE":
        return { icon: Zap, color: "text-green-600", bgColor: "bg-green-100" };
      default:
        return { icon: Activity, color: "text-slate-600", bgColor: "bg-slate-100" };
    }
  };

  const statusConfig = getStatusConfig(assessment.globalStatus);
  const vitalityConfig = getVitalityConfig(assessment.vitalityConfirmed);
  const phaseConfig = getPhaseConfig(assessment.currentPhase);
  const StatusIcon = statusConfig.icon;
  const PhaseIcon = phaseConfig.icon;

  return (
    <div className={`rounded-xl shadow-sm border ${statusConfig.borderColor} overflow-hidden`}>
      {/* Header with global status */}
      <div className={`bg-gradient-to-r ${statusConfig.color} p-6 text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <StatusIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{t("globalClassification")}</h3>
              <p className="text-white/80 text-sm">{t(`status_${assessment.globalStatus}`)}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">
              {assessment.globalScore?.toFixed(1) || "0.0"}
              <span className="text-lg font-normal text-white/70">/5</span>
            </div>
            <div className="text-xs text-white/70">{t("weightedScore")}</div>
          </div>
        </div>

        {/* Global explanation */}
        {assessment.globalExplanation && (
          <div className="mt-4 p-3 bg-white/10 rounded-lg text-sm">
            {assessment.globalExplanation}
          </div>
        )}
      </div>

      {/* Details */}
      <div className={`${statusConfig.bgColor} p-6`}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Dominant Axis */}
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-xs text-slate-500 mb-1">{t("dominantAxis")}</div>
            <div className="font-semibold text-slate-800">
              {assessment.dominantAxis ? t(`${assessment.dominantAxis}Short`) : "-"}
            </div>
            {assessment.stressIsCritical && (
              <div className="flex items-center gap-1 text-red-600 text-xs mt-2">
                <AlertTriangle className="w-3 h-3" />
                {t("stressCriticalModulator")}
              </div>
            )}
          </div>

          {/* Vitality */}
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-xs text-slate-500 mb-1">{t("vitality")}</div>
            <div className={`inline-flex items-center gap-2 px-2 py-1 rounded ${vitalityConfig.bgColor}`}>
              <Heart className={`w-4 h-4 ${vitalityConfig.color}`} />
              <span className={`font-semibold ${vitalityConfig.color}`}>
                {t(`vitality${assessment.vitalityConfirmed}`)}
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-2">
              {t("intensity")}: {t(`intensity_${assessment.treatmentIntensity || "moderado"}`)}
            </div>
          </div>

          {/* Current Phase */}
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <div className="text-xs text-slate-500 mb-1">{t("currentPhase")}</div>
            <div className={`inline-flex items-center gap-2 px-2 py-1 rounded ${phaseConfig.bgColor}`}>
              <PhaseIcon className={`w-4 h-4 ${phaseConfig.color}`} />
              <span className={`font-semibold ${phaseConfig.color} text-sm`}>
                {t(`phase${assessment.currentPhase.split("_")[1]}${assessment.currentPhase.split("_")[2]}`)}
              </span>
            </div>
          </div>
        </div>

        {/* Vitality explanation */}
        {assessment.vitalityExplanation && (
          <div className="mt-4 p-3 bg-white rounded-lg border border-slate-200 text-sm text-slate-600">
            <span className="font-medium text-slate-700">{t("vitalityNote")}: </span>
            {assessment.vitalityExplanation}
          </div>
        )}
      </div>
    </div>
  );
}
