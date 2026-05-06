"use client";

import { useI18n } from "@/lib/i18n";
import { RubiselAssessment } from "./rubisel-tab";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";

interface RubiselChartProps {
  assessment?: RubiselAssessment;
  assessments?: RubiselAssessment[];
  showEvolution?: boolean;
}

export function RubiselChart({ assessment, assessments, showEvolution }: RubiselChartProps) {
  const { t, language } = useI18n();
  const dateLocale = language === "es" ? es : enUS;

  // Single assessment radar chart
  if (assessment && !showEvolution) {
    const radarData = [
      {
        axis: t("intoxicationShort"),
        value: assessment.intoxicationConfirmed,
        fullMark: 5,
      },
      {
        axis: t("malnutritionShort"),
        value: assessment.malnutritionConfirmed,
        fullMark: 5,
      },
      {
        axis: t("inactivationShort"),
        value: assessment.inactivationConfirmed,
        fullMark: 5,
      },
      {
        axis: t("stressShort"),
        value: assessment.stressConfirmed,
        fullMark: 5,
      },
    ];

    return (
      <div className="space-y-4">
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis
                dataKey="axis"
                tick={{ fill: "#64748b", fontSize: 11 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 5]}
                tick={{ fill: "#94a3b8", fontSize: 10 }}
                tickCount={6}
              />
              <Radar
                name={t("terrainProfile")}
                dataKey="value"
                stroke="#0d9488"
                fill="#0d9488"
                fillOpacity={0.3}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
                formatter={(value: number) => [`${value.toFixed(1)}/5`, t("value")]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Axis indicators */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: "intoxication", value: assessment.intoxicationConfirmed, color: "bg-red-500", bgColor: "bg-red-50" },
            { key: "malnutrition", value: assessment.malnutritionConfirmed, color: "bg-orange-500", bgColor: "bg-orange-50" },
            { key: "inactivation", value: assessment.inactivationConfirmed, color: "bg-blue-500", bgColor: "bg-blue-50" },
            { key: "stress", value: assessment.stressConfirmed, color: "bg-purple-500", bgColor: "bg-purple-50" },
          ].map((item) => (
            <div key={item.key} className={`p-3 rounded-lg ${item.bgColor}`}>
              <div className="text-xs text-slate-600 mb-1">{t(`${item.key}Short`)}</div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full transition-all`}
                    style={{ width: `${(item.value / 5) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-slate-700">{item.value.toFixed(1)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Dominant axis indicator */}
        {assessment.dominantAxis && (
          <div className="text-center text-sm">
            <span className="text-slate-500">{t("dominantAxis")}: </span>
            <span className="font-semibold text-slate-700">
              {t(`${assessment.dominantAxis}Short`)}
            </span>
          </div>
        )}
      </div>
    );
  }

  // Evolution chart
  if (assessments && showEvolution) {
    // Sort by date ascending
    const sortedAssessments = [...assessments].sort(
      (a, b) => new Date(a.assessmentDate).getTime() - new Date(b.assessmentDate).getTime()
    );

    const evolutionData = sortedAssessments.map((a) => ({
      date: format(new Date(a.assessmentDate), "dd MMM", { locale: dateLocale }),
      fullDate: format(new Date(a.assessmentDate), "PPP", { locale: dateLocale }),
      version: `v${a.version}`,
      [t("intoxicationShort")]: a.intoxicationConfirmed,
      [t("malnutritionShort")]: a.malnutritionConfirmed,
      [t("inactivationShort")]: a.inactivationConfirmed,
      [t("stressShort")]: a.stressConfirmed,
      globalScore: a.globalScore,
    }));

    // Calculate changes from baseline
    const baseline = sortedAssessments.find((a) => a.isBaseline);
    const latest = sortedAssessments[sortedAssessments.length - 1];

    return (
      <div className="space-y-6">
        {/* Evolution Line Chart */}
        <div className="h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={evolutionData}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="date"
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 5]}
                ticks={[0, 1, 2, 3, 4, 5]}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
                labelFormatter={(_, payload) => {
                  if (payload && payload[0]) {
                    const data = payload[0].payload as { fullDate: string; version: string };
                    return `${data.fullDate} (${data.version})`;
                  }
                  return "";
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey={t("intoxicationShort")}
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ fill: "#ef4444", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey={t("malnutritionShort")}
                stroke="#f97316"
                strokeWidth={2}
                dot={{ fill: "#f97316", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey={t("inactivationShort")}
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: "#3b82f6", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey={t("stressShort")}
                stroke="#a855f7"
                strokeWidth={2}
                dot={{ fill: "#a855f7", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Progress Summary */}
        {baseline && latest && baseline.id !== latest.id && (
          <div className="bg-slate-50 rounded-lg p-4">
            <h4 className="font-semibold text-slate-800 mb-3">
              {t("progressSinceBaseline")}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: "intoxication", baseline: baseline.intoxicationConfirmed, current: latest.intoxicationConfirmed, color: "text-red-600" },
                { key: "malnutrition", baseline: baseline.malnutritionConfirmed, current: latest.malnutritionConfirmed, color: "text-orange-600" },
                { key: "inactivation", baseline: baseline.inactivationConfirmed, current: latest.inactivationConfirmed, color: "text-blue-600" },
                { key: "stress", baseline: baseline.stressConfirmed, current: latest.stressConfirmed, color: "text-purple-600" },
              ].map((item) => {
                const diff = item.baseline - item.current;
                const improved = diff > 0;
                const unchanged = Math.abs(diff) < 0.1;
                return (
                  <div key={item.key} className="bg-white rounded-lg p-3 border">
                    <div className="text-xs text-slate-500 mb-1">{t(`${item.key}Short`)}</div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-400 text-sm">{item.baseline.toFixed(1)}</span>
                        <span className="text-slate-400">→</span>
                        <span className={`font-bold ${item.color}`}>{item.current.toFixed(1)}</span>
                      </div>
                    </div>
                    <div className={`text-xs mt-1 font-medium ${
                      unchanged ? "text-slate-500" : improved ? "text-green-600" : "text-red-600"
                    }`}>
                      {unchanged
                        ? t("unchanged")
                        : improved
                        ? `↓ ${t("improved")} ${diff.toFixed(1)}`
                        : `↑ ${t("worsened")} ${Math.abs(diff).toFixed(1)}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="text-center text-sm text-slate-500">
          {t("totalAssessments")}: {assessments.length}
        </div>
      </div>
    );
  }

  return null;
}
