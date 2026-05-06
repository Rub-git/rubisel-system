"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { CheckCircle2, Clock, FileSignature } from "lucide-react";

interface ConsentTabProps {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    consent: { id: string; patientName: string; signed: boolean; signedAt: string | null } | null;
  };
  onUpdate: () => void;
}

export function ConsentTab({ patient, onUpdate }: ConsentTabProps) {
  const { t, language } = useI18n();
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [signatureName, setSignatureName] = useState(
    patient?.consent?.patientName ?? `${patient?.firstName ?? ""} ${patient?.lastName ?? ""}`
  );

  const consentTextEN = `I, the undersigned, hereby authorize Dr. Rubisel Ramirez NMD and their clinical staff to provide naturopathic medical care. I understand that naturopathic medicine is a distinct system of primary care that uses natural methods and substances to support and stimulate the body's inherent self-healing processes.

I acknowledge that I have been informed about the nature of naturopathic treatments, potential benefits, and possible risks. These may include but are not limited to: dietary and nutritional recommendations, herbal medicine, homeopathic remedies, hydrotherapy, physical medicine, and lifestyle counseling.

I understand that:
• Naturopathic treatments are complementary to and not a replacement for conventional medical care
• Results vary and are not guaranteed
• I should inform my conventional healthcare providers about any naturopathic treatments I receive
• I may discontinue treatment at any time
• My health information will be kept confidential in accordance with applicable privacy laws

I consent to examination and treatment as deemed necessary by my healthcare provider. I understand that I may withdraw my consent at any time.`;

  const consentTextES = `Yo, el abajo firmante, autorizo al Dr. Rubisel Ramirez NMD y su personal clínico a proporcionar atención médica naturopática. Entiendo que la medicina naturopática es un sistema distinto de atención primaria que utiliza métodos y sustancias naturales para apoyar y estimular los procesos inherentes de autocuración del cuerpo.

Reconozco que he sido informado sobre la naturaleza de los tratamientos naturopáticos, los beneficios potenciales y los posibles riesgos. Estos pueden incluir, entre otros: recomendaciones dietéticas y nutricionales, medicina herbal, remedios homeopáticos, hidroterapia, medicina física y asesoramiento sobre estilo de vida.

Entiendo que:
• Los tratamientos naturopáticos son complementarios y no un reemplazo de la atención médica convencional
• Los resultados varían y no están garantizados
• Debo informar a mis proveedores de atención médica convencional sobre cualquier tratamiento naturopático que reciba
• Puedo suspender el tratamiento en cualquier momento
• Mi información de salud se mantendrá confidencial de acuerdo con las leyes de privacidad aplicables

Doy mi consentimiento para el examen y tratamiento según lo considere necesario mi proveedor de atención médica. Entiendo que puedo retirar mi consentimiento en cualquier momento.`;

  const handleSign = async () => {
    if (!agreed || !signatureName.trim()) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/patients/${patient?.id}/consent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientName: signatureName, signed: true }),
      });

      if (res.ok) {
        onUpdate?.();
      }
    } catch (error) {
      console.error("Error signing consent:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return "";
    }
  };

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
          <FileSignature className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-800">{t("consentTitle")}</h2>
          <div className="flex items-center gap-2 mt-1">
            {patient?.consent?.signed ? (
              <span className="flex items-center gap-1 text-sm text-green-600">
                <CheckCircle2 className="w-4 h-4" />
                {t("consentSigned")}
              </span>
            ) : (
              <span className="flex items-center gap-1 text-sm text-amber-600">
                <Clock className="w-4 h-4" />
                {t("consentPending")}
              </span>
            )}
          </div>
        </div>
      </div>

      {patient?.consent?.signed ? (
        <div className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-800 font-medium">
              {t("signedOn")}: {formatDate(patient?.consent?.signedAt)}
            </p>
            <p className="text-green-700 mt-1">
              {language === "en" ? "Signed by" : "Firmado por"}: {patient?.consent?.patientName ?? ""}
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-50 rounded-lg p-6">
              <h3 className="font-medium text-slate-800 mb-3">English</h3>
              <p className="text-slate-600 whitespace-pre-line text-sm">{consentTextEN}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-6">
              <h3 className="font-medium text-slate-800 mb-3">Español</h3>
              <p className="text-slate-600 whitespace-pre-line text-sm">{consentTextES}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-50 rounded-lg p-6">
              <h3 className="font-medium text-slate-800 mb-3">English</h3>
              <p className="text-slate-600 whitespace-pre-line text-sm">{consentTextEN}</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-6">
              <h3 className="font-medium text-slate-800 mb-3">Español</h3>
              <p className="text-slate-600 whitespace-pre-line text-sm">{consentTextES}</p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <div className="mb-4">
              <label className="label">{t("patientSignature")}</label>
              <input
                type="text"
                value={signatureName}
                onChange={(e) => setSignatureName(e.target.value)}
                className="input"
                placeholder={`${patient?.firstName ?? ""} ${patient?.lastName ?? ""}`}
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer mb-6">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-5 h-5 mt-0.5 text-teal-600 rounded focus:ring-teal-500"
              />
              <span className="text-slate-700">{t("consentCheckbox")}</span>
            </label>

            <button
              onClick={handleSign}
              disabled={!agreed || !signatureName.trim() || loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t("loading") : t("signConsent")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
