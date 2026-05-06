"use client";

import { useI18n } from "@/lib/i18n";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface TerrainAssessment {
  intoxicationLevel: number;
  malnutritionLevel: number;
  inactivationLevel: number;
  stressLevel: number;
}

interface TerrainChartProps {
  assessment: TerrainAssessment;
  compareWith?: TerrainAssessment | null;
}

export function TerrainChart({ assessment, compareWith }: TerrainChartProps) {
  const { t } = useI18n();

  const data = [
    {
      axis: t("intoxication"),
      current: assessment.intoxicationLevel,
      previous: compareWith?.intoxicationLevel,
      fullMark: 5,
    },
    {
      axis: t("malnutrition"),
      current: assessment.malnutritionLevel,
      previous: compareWith?.malnutritionLevel,
      fullMark: 5,
    },
    {
      axis: t("inactivation"),
      current: assessment.inactivationLevel,
      previous: compareWith?.inactivationLevel,
      fullMark: 5,
    },
    {
      axis: t("stress"),
      current: assessment.stressLevel,
      previous: compareWith?.stressLevel,
      fullMark: 5,
    },
  ];

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: "#64748b", fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 5]}
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            tickCount={6}
          />
          {compareWith && (
            <Radar
              name={t("previousAssessment")}
              dataKey="previous"
              stroke="#94a3b8"
              fill="#94a3b8"
              fillOpacity={0.2}
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          )}
          <Radar
            name={t("currentAssessment")}
            dataKey="current"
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
            formatter={(value: number, name: string) => [
              `${value}/5`,
              name,
            ]}
          />
        </RadarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-teal-600 rounded" />
          <span className="text-sm text-slate-600">{t("currentAssessment")}</span>
        </div>
        {compareWith && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-1 bg-slate-400 rounded" style={{ borderStyle: "dashed" }} />
            <span className="text-sm text-slate-600">{t("previousAssessment")}</span>
          </div>
        )}
      </div>

      {/* Axis level indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {[
          { key: "intoxication", value: assessment.intoxicationLevel, color: "red" },
          { key: "malnutrition", value: assessment.malnutritionLevel, color: "orange" },
          { key: "inactivation", value: assessment.inactivationLevel, color: "blue" },
          { key: "stress", value: assessment.stressLevel, color: "purple" },
        ].map((item) => (
          <div key={item.key} className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">{t(item.key)}</div>
            <div className="flex items-center justify-center gap-1">
              {[1, 2, 3, 4, 5].map((level) => (
                <div
                  key={level}
                  className={`w-4 h-4 rounded-full border-2 ${
                    level <= item.value
                      ? item.color === "red"
                        ? "bg-red-500 border-red-500"
                        : item.color === "orange"
                        ? "bg-orange-500 border-orange-500"
                        : item.color === "blue"
                        ? "bg-blue-500 border-blue-500"
                        : "bg-purple-500 border-purple-500"
                      : "border-slate-300"
                  }`}
                />
              ))}
            </div>
            <div className="text-lg font-bold text-slate-700 mt-1">{item.value}/5</div>
          </div>
        ))}
      </div>
    </div>
  );
}
