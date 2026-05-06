"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { ClipboardList, Save, User, Phone, MapPin, AlertCircle } from "lucide-react";

interface ClinicalHistoryTabProps {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string | null;
    gender: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    zipCode: string | null;
    emergencyName: string | null;
    emergencyPhone: string | null;
    emergencyRelation: string | null;
    clinicalHistory: {
      id: string;
      familyHistory: string | null;
      personalHistory: string | null;
      currentIllness: string | null;
      chiefComplaint: string | null;
      vitalSigns: string | null;
      physicalInspection: string | null;
    } | null;
  };
  onUpdate: () => void;
}

export function ClinicalHistoryTab({ patient, onUpdate }: ClinicalHistoryTabProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  const formatDateForInput = (dateStr: string | null) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toISOString().split("T")[0];
    } catch {
      return "";
    }
  };

  const [demographics, setDemographics] = useState({
    firstName: patient?.firstName ?? "",
    lastName: patient?.lastName ?? "",
    dateOfBirth: formatDateForInput(patient?.dateOfBirth),
    gender: patient?.gender ?? "",
    email: patient?.email ?? "",
    phone: patient?.phone ?? "",
    address: patient?.address ?? "",
    city: patient?.city ?? "",
    state: patient?.state ?? "",
    zipCode: patient?.zipCode ?? "",
    emergencyName: patient?.emergencyName ?? "",
    emergencyPhone: patient?.emergencyPhone ?? "",
    emergencyRelation: patient?.emergencyRelation ?? "",
  });

  const [history, setHistory] = useState({
    familyHistory: patient?.clinicalHistory?.familyHistory ?? "",
    personalHistory: patient?.clinicalHistory?.personalHistory ?? "",
    currentIllness: patient?.clinicalHistory?.currentIllness ?? "",
    chiefComplaint: patient?.clinicalHistory?.chiefComplaint ?? "",
    vitalSigns: patient?.clinicalHistory?.vitalSigns ?? "",
    physicalInspection: patient?.clinicalHistory?.physicalInspection ?? "",
  });

  const handleSave = async () => {
    setLoading(true);
    setSaved(false);

    try {
      const res = await fetch(`/api/patients/${patient?.id}/clinical-history`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ demographics, history }),
      });

      if (res.ok) {
        setSaved(true);
        onUpdate?.();
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      console.error("Error saving clinical history:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Demographics */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">{t("demographics")}</h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label">{t("firstName")}</label>
            <input
              type="text"
              value={demographics.firstName}
              onChange={(e) => setDemographics({ ...demographics, firstName: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("lastName")}</label>
            <input
              type="text"
              value={demographics.lastName}
              onChange={(e) => setDemographics({ ...demographics, lastName: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("dateOfBirth")}</label>
            <input
              type="date"
              value={demographics.dateOfBirth}
              onChange={(e) => setDemographics({ ...demographics, dateOfBirth: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("gender")}</label>
            <select
              value={demographics.gender}
              onChange={(e) => setDemographics({ ...demographics, gender: e.target.value })}
              className="input"
            >
              <option value="">--</option>
              <option value="male">{t("male")}</option>
              <option value="female">{t("female")}</option>
              <option value="other">{t("other")}</option>
            </select>
          </div>
          <div>
            <label className="label">{t("email")}</label>
            <input
              type="email"
              value={demographics.email}
              onChange={(e) => setDemographics({ ...demographics, email: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("phone")}</label>
            <input
              type="tel"
              value={demographics.phone}
              onChange={(e) => setDemographics({ ...demographics, phone: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6 mb-4">
          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
            <MapPin className="w-4 h-4 text-slate-600" />
          </div>
          <h3 className="font-medium text-slate-700">{t("address")}</h3>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="label">{t("address")}</label>
            <input
              type="text"
              value={demographics.address}
              onChange={(e) => setDemographics({ ...demographics, address: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("city")}</label>
            <input
              type="text"
              value={demographics.city}
              onChange={(e) => setDemographics({ ...demographics, city: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("state")}</label>
            <input
              type="text"
              value={demographics.state}
              onChange={(e) => setDemographics({ ...demographics, state: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("zipCode")}</label>
            <input
              type="text"
              value={demographics.zipCode}
              onChange={(e) => setDemographics({ ...demographics, zipCode: e.target.value })}
              className="input"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 mt-6 mb-4">
          <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
            <AlertCircle className="w-4 h-4 text-red-600" />
          </div>
          <h3 className="font-medium text-slate-700">{t("emergencyContact")}</h3>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="label">{t("emergencyName")}</label>
            <input
              type="text"
              value={demographics.emergencyName}
              onChange={(e) => setDemographics({ ...demographics, emergencyName: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("emergencyPhone")}</label>
            <input
              type="tel"
              value={demographics.emergencyPhone}
              onChange={(e) => setDemographics({ ...demographics, emergencyPhone: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">{t("emergencyRelation")}</label>
            <input
              type="text"
              value={demographics.emergencyRelation}
              onChange={(e) => setDemographics({ ...demographics, emergencyRelation: e.target.value })}
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Clinical History */}
      <div className="card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-teal-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-800">{t("clinicalHistory")}</h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="label">{t("chiefComplaint")}</label>
            <textarea
              value={history.chiefComplaint}
              onChange={(e) => setHistory({ ...history, chiefComplaint: e.target.value })}
              className="input min-h-[80px]"
              rows={3}
            />
          </div>
          <div>
            <label className="label">{t("currentIllness")}</label>
            <textarea
              value={history.currentIllness}
              onChange={(e) => setHistory({ ...history, currentIllness: e.target.value })}
              className="input min-h-[100px]"
              rows={4}
            />
          </div>
          <div>
            <label className="label">{t("personalHistory")}</label>
            <textarea
              value={history.personalHistory}
              onChange={(e) => setHistory({ ...history, personalHistory: e.target.value })}
              className="input min-h-[100px]"
              rows={4}
            />
          </div>
          <div>
            <label className="label">{t("familyHistory")}</label>
            <textarea
              value={history.familyHistory}
              onChange={(e) => setHistory({ ...history, familyHistory: e.target.value })}
              className="input min-h-[100px]"
              rows={4}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">{t("vitalSigns")}</label>
              <textarea
                value={history.vitalSigns}
                onChange={(e) => setHistory({ ...history, vitalSigns: e.target.value })}
                className="input min-h-[80px]"
                rows={3}
                placeholder="BP: / mmHg, HR: bpm, Temp: °F, SpO2: %"
              />
            </div>
            <div>
              <label className="label">{t("physicalInspection")}</label>
              <textarea
                value={history.physicalInspection}
                onChange={(e) => setHistory({ ...history, physicalInspection: e.target.value })}
                className="input min-h-[80px]"
                rows={3}
              />
            </div>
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
