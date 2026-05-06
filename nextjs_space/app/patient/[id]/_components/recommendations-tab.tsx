"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Lightbulb, Save, Printer, Apple, Leaf, Droplets, Pill, Sparkles, FileText } from "lucide-react";

interface RecommendationsTabProps {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    recommendations: {
      id: string;
      nutrition: string | null;
      herbs: string | null;
      homeopathy: string | null;
      supplements: string | null;
      alternativeTherapies: string | null;
      additionalRecs: string | null;
    } | null;
  };
  onUpdate: () => void;
}

export function RecommendationsTab({ patient, onUpdate }: RecommendationsTabProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const [formData, setFormData] = useState({
    nutrition: patient?.recommendations?.nutrition ?? "",
    herbs: patient?.recommendations?.herbs ?? "",
    homeopathy: patient?.recommendations?.homeopathy ?? "",
    supplements: patient?.recommendations?.supplements ?? "",
    alternativeTherapies: patient?.recommendations?.alternativeTherapies ?? "",
    additionalRecs: patient?.recommendations?.additionalRecs ?? "",
  });

  const handleSave = async () => {
    setLoading(true);
    setSaved(false);

    try {
      const res = await fetch(`/api/patients/${patient?.id}/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSaved(true);
        onUpdate?.();
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      console.error("Error saving recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = `
      <html>
        <head>
          <title>Suggested Program - ${patient?.firstName ?? ""} ${patient?.lastName ?? ""}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            h1 { color: #0d9488; border-bottom: 2px solid #0d9488; padding-bottom: 10px; text-align: center; }
            h2 { color: #1e3a5f; margin-top: 25px; font-size: 16px; }
            p { white-space: pre-line; line-height: 1.6; }
            .section { margin-bottom: 20px; padding: 10px; background: #f8fafc; border-radius: 8px; }
            .header { text-align: center; margin-bottom: 30px; }
            .clinic-name { font-size: 24px; font-weight: bold; color: #0d9488; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="clinic-name">The Lamb Centro Naturista</div>
            <h1>Suggested Program / Programa Sugerente</h1>
            <p><strong>Patient / Paciente:</strong> ${patient?.firstName ?? ""} ${patient?.lastName ?? ""}</p>
            <p><strong>Date / Fecha:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="section">
            <h2>Nutrition / Nutrición:</h2>
            <p>${formData.nutrition || ""}</p>
          </div>
          
          <div class="section">
            <h2>Herbs / Hierbas:</h2>
            <p>${formData.herbs || ""}</p>
          </div>
          
          <div class="section">
            <h2>Homeopathy / Homeopatía:</h2>
            <p>${formData.homeopathy || ""}</p>
          </div>
          
          <div class="section">
            <h2>Supplements / Suplementos:</h2>
            <p>${formData.supplements || ""}</p>
          </div>
          
          <div class="section">
            <h2>Alternative Therapies / Terapias Alternativas:</h2>
            <p>${formData.alternativeTherapies || ""}</p>
          </div>
          
          <div class="section">
            <h2>Additional Recommendations / Recomendaciones Adicionales:</h2>
            <p>${formData.additionalRecs || ""}</p>
          </div>
          
          <hr style="margin-top: 40px;" />
          <p style="text-align: center; color: #666;">Dr. Rubisel Ramirez NMD • (909) 709-1281 • thelambcentronaturista.com</p>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">{t("suggestedProgram")}</h2>
              <p className="text-sm text-slate-500">The Lamb Centro Naturista</p>
            </div>
          </div>
          <button
            onClick={handlePrint}
            className="btn-secondary flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            {t("print")}
          </button>
        </div>

        <div className="space-y-6">
          {/* Nutrition */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Apple className="w-5 h-5 text-green-600" />
              <label className="font-medium text-slate-700">{t("nutrition")}</label>
            </div>
            <textarea
              value={formData.nutrition}
              onChange={(e) => setFormData({ ...formData, nutrition: e.target.value })}
              className="input min-h-[100px] bg-white"
              rows={4}
              placeholder={t("nutritionPlaceholder")}
            />
          </div>

          {/* Herbs */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Leaf className="w-5 h-5 text-emerald-600" />
              <label className="font-medium text-slate-700">{t("herbs")}</label>
            </div>
            <textarea
              value={formData.herbs}
              onChange={(e) => setFormData({ ...formData, herbs: e.target.value })}
              className="input min-h-[100px] bg-white"
              rows={4}
              placeholder={t("herbsPlaceholder")}
            />
          </div>

          {/* Homeopathy */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Droplets className="w-5 h-5 text-blue-500" />
              <label className="font-medium text-slate-700">{t("homeopathy")}</label>
            </div>
            <textarea
              value={formData.homeopathy}
              onChange={(e) => setFormData({ ...formData, homeopathy: e.target.value })}
              className="input min-h-[100px] bg-white"
              rows={4}
              placeholder={t("homeopathyPlaceholder")}
            />
          </div>

          {/* Supplements */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Pill className="w-5 h-5 text-purple-600" />
              <label className="font-medium text-slate-700">{t("supplements")}</label>
            </div>
            <textarea
              value={formData.supplements}
              onChange={(e) => setFormData({ ...formData, supplements: e.target.value })}
              className="input min-h-[100px] bg-white"
              rows={4}
              placeholder={t("supplementsPlaceholder")}
            />
          </div>

          {/* Alternative Therapies */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <label className="font-medium text-slate-700">{t("alternativeTherapies")}</label>
            </div>
            <textarea
              value={formData.alternativeTherapies}
              onChange={(e) => setFormData({ ...formData, alternativeTherapies: e.target.value })}
              className="input min-h-[100px] bg-white"
              rows={4}
              placeholder={t("alternativeTherapiesPlaceholder")}
            />
          </div>

          {/* Additional Recommendations */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-slate-600" />
              <label className="font-medium text-slate-700">{t("additionalRecs")}</label>
            </div>
            <textarea
              value={formData.additionalRecs}
              onChange={(e) => setFormData({ ...formData, additionalRecs: e.target.value })}
              className="input min-h-[100px] bg-white"
              rows={4}
              placeholder={t("additionalRecsPlaceholder")}
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end gap-3">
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
          {loading ? t("saving") : t("save")}
        </button>
      </div>
    </div>
  );
}
