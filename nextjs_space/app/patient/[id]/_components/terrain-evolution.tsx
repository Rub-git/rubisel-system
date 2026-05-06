"use client";

import { useI18n } from "@/lib/i18n";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";

interface TerrainAssessment {
  id: string;
  assessmentDate: string;
  intoxicationLevel: number;
  malnutritionLevel: number;
  inactivationLevel: number;
  stressLevel: number;
  vitalityLevel: string;
  isBaseline: boolean;
}

interface TerrainEvolutionProps {
  assessments: TerrainAssessment[];
}

export function TerrainEvolution({ assessments }: TerrainEvolutionProps) {
  const { t, language } = useI18n();
  const dateLocale = language === "es" ? es : enUS;

  // Sort by date ascending for the chart
  const sortedAssessments = [...assessments].sort(
    (a, b) => new Date(a.assessmentDate).getTime() - new Date(b.assessmentDate).getTime()
  );

  const data = sortedAssessments.map((assessment) => ({
    date: format(new Date(assessment.assessmentDate), "dd MMM yy", { locale: dateLocale }),
    fullDate: format(new Date(assessment.assessmentDate), "PPP", { locale: dateLocale }),
    [t("intoxication")]: assessment.intoxicationLevel,
    [t("malnutrition")]: assessment.malnutritionLevel,
    [t("inactivation")]: assessment.inactivationLevel,
    [t("stress")]: assessment.stressLevel,
    isBaseline: assessment.isBaseline,
  }));

  // Calculate improvement from baseline if exists
  const baselineAssessment = sortedAssessments.find((a) => a.isBaseline);
  const latestAssessment = sortedAssessments[sortedAssessments.length - 1];

  const calculateChange = (baseline: number, current: number) => {
    const diff = baseline - current;
    if (diff > 0) return { value: diff, direction: "improved", color: "text-green-600" };
    if (diff < 0) return { value: Math.abs(diff), direction: "worsened", color: "text-red-600" };
    return { value: 0, direction: "unchanged", color: "text-slate-600" };
  };

  return (
    <div className="space-y-6">
      {/* Evolution Chart */}
      <div className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="date"
              tick={{ fill: "#64748b", fontSize: 12 }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tick={{ fill: "#64748b", fontSize: 12 }}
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
                  return (payload[0].payload as { fullDate: string }).fullDate;
                }
                return "";
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey={t("intoxication")}
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ fill: "#ef4444", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey={t("malnutrition")}
              stroke="#f97316"
              strokeWidth={2}
              dot={{ fill: "#f97316", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey={t("inactivation")}
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: "#3b82f6", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey={t("stress")}
              stroke="#a855f7"
              strokeWidth={2}
              dot={{ fill: "#a855f7", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Improvement Summary */}
      {baselineAssessment && latestAssessment && baselineAssessment.id !== latestAssessment.id && (
        <div className="bg-slate-50 rounded-lg p-6">
          <h4 className="font-semibold text-slate-800 mb-4">
            {t("progressSinceBaseline")}
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                key: "intoxication",
                baseline: baselineAssessment.intoxicationLevel,
                current: latestAssessment.intoxicationLevel,
              },
              {
                key: "malnutrition",
                baseline: baselineAssessment.malnutritionLevel,
                current: latestAssessment.malnutritionLevel,
              },
              {
                key: "inactivation",
                baseline: baselineAssessment.inactivationLevel,
                current: latestAssessment.inactivationLevel,
              },
              {
                key: "stress",
                baseline: baselineAssessment.stressLevel,
                current: latestAssessment.stressLevel,
              },
            ].map((item) => {
              const change = calculateChange(item.baseline, item.current);
              return (
                <div key={item.key} className="text-center p-4 bg-white rounded-lg border">
                  <div className="text-sm text-slate-500 mb-2">{t(item.key)}</div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-slate-400">{item.baseline}</span>
                    <span className="text-slate-400">→</span>
                    <span className="font-bold text-slate-700">{item.current}</span>
                  </div>
                  <div className={`text-sm font-medium mt-2 ${change.color}`}>
                    {change.direction === "improved" && `↓ ${t("improved")} ${change.value}`}
                    {change.direction === "worsened" && `↑ ${t("worsened")} ${change.value}`}
                    {change.direction === "unchanged" && t("unchanged")}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Assessment count */}
      <div className="text-center text-sm text-slate-500">
        {t("totalAssessments")}: {assessments.length}
      </div>
    </div>
  );
}
