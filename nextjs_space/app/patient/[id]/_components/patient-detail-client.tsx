"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Header } from "@/components/header";
import { ArrowLeft, FileSignature, ClipboardList, FileQuestion, Activity, FolderOpen, Lightbulb, User, Brain } from "lucide-react";
import Link from "next/link";
import { ConsentTab } from "./consent-tab";
import { ClinicalHistoryTab } from "./clinical-history-tab";
import { QuestionnaireTab } from "./questionnaire-tab";
import { FollowUpTab } from "./follow-up-tab";
import { DocumentsTab } from "./documents-tab";
import { RecommendationsTab } from "./recommendations-tab";
import { RubiselTab } from "./rubisel-tab";

type TabType = "rubisel" | "consent" | "history" | "questionnaire" | "followup" | "documents" | "recommendations";

interface PatientDetailClientProps {
  initialPatient: {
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
    status: string;
    consent: { id: string; patientName: string; signed: boolean; signedAt: string | null } | null;
    clinicalHistory: {
      id: string;
      familyHistory: string | null;
      personalHistory: string | null;
      currentIllness: string | null;
      chiefComplaint: string | null;
      vitalSigns: string | null;
      physicalInspection: string | null;
    } | null;
    questionnaire: { id: string; responses: unknown; completed: boolean } | null;
    progressNotes: { id: string; date: string; title: string; content: string }[];
    documents: { id: string; fileName: string; fileType: string; fileSize: number; cloudStoragePath: string; isPublic: boolean; description: string | null; uploadedAt: string }[];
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
}

export function PatientDetailClient({ initialPatient }: PatientDetailClientProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>("rubisel");
  const [patient, setPatient] = useState(initialPatient);

  const tabs = [
    { id: "rubisel" as TabType, label: t("rubiselModel").split(" - ")[0], icon: Brain },
    { id: "consent" as TabType, label: t("consent"), icon: FileSignature },
    { id: "history" as TabType, label: t("clinicalHistory"), icon: ClipboardList },
    { id: "questionnaire" as TabType, label: t("questionnaire"), icon: FileQuestion },
    { id: "followup" as TabType, label: t("followUp"), icon: Activity },
    { id: "documents" as TabType, label: t("documents"), icon: FolderOpen },
    { id: "recommendations" as TabType, label: t("recommendations"), icon: Lightbulb },
  ];

  const refreshPatient = async () => {
    try {
      const res = await fetch(`/api/patients/${patient?.id}`);
      if (res.ok) {
        const data = await res.json();
        setPatient(data);
      }
    } catch (error) {
      console.error("Error refreshing patient:", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Back Button and Patient Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="p-2 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">
                  {patient?.firstName ?? ""} {patient?.lastName ?? ""}
                </h1>
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                    patient?.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {patient?.status === "active" ? t("active") : t("inactive")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 mb-6 overflow-x-auto">
          <div className="flex p-2 gap-1 min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                    activeTab === tab.id
                      ? "bg-teal-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="animate-fadeIn">
          {activeTab === "rubisel" && (
            <RubiselTab patient={patient} onUpdate={refreshPatient} />
          )}
          {activeTab === "consent" && (
            <ConsentTab patient={patient} onUpdate={refreshPatient} />
          )}
          {activeTab === "history" && (
            <ClinicalHistoryTab patient={patient} onUpdate={refreshPatient} />
          )}
          {activeTab === "questionnaire" && (
            <QuestionnaireTab patient={patient} onUpdate={refreshPatient} />
          )}
          {activeTab === "followup" && (
            <FollowUpTab patient={patient} onUpdate={refreshPatient} />
          )}
          {activeTab === "documents" && (
            <DocumentsTab patient={patient} onUpdate={refreshPatient} />
          )}
          {activeTab === "recommendations" && (
            <RecommendationsTab patient={patient} onUpdate={refreshPatient} />
          )}
        </div>
      </main>
    </div>
  );
}
