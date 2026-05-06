"use client";

import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { Header } from "@/components/header";
import { PatientCard } from "@/components/patient-card";
import { NewPatientModal } from "@/components/new-patient-modal";
import { UserPlus, Users, UserCheck, UserX } from "lucide-react";

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  status: string;
  lastVisit: string | null;
  dateOfBirth: string | null;
}

export function DashboardClient() {
  const { t } = useI18n();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "inactive">("all");
  const [showModal, setShowModal] = useState(false);

  const fetchPatients = async () => {
    try {
      const res = await fetch("/api/patients");
      if (res.ok) {
        const data = await res.json();
        setPatients(data ?? []);
      }
    } catch (error) {
      console.error("Error fetching patients:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = (patients ?? []).filter((patient) => {
    const matchesSearch =
      (patient?.firstName ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (patient?.lastName ?? "").toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && patient?.status === "active") ||
      (filter === "inactive" && patient?.status === "inactive");
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: (patients ?? []).length,
    active: (patients ?? []).filter((p) => p?.status === "active").length,
    inactive: (patients ?? []).filter((p) => p?.status === "inactive").length,
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{t("patients")}</h1>
            <p className="text-slate-500 mt-1">{t("patientsSubtitle")}</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <UserPlus className="w-5 h-5" />
            {t("newPatient")}
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
              <p className="text-sm text-slate-500">{t("allPatients")}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <UserCheck className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{stats.active}</p>
              <p className="text-sm text-slate-500">{t("activePatients")}</p>
            </div>
          </div>
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
              <UserX className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{stats.inactive}</p>
              <p className="text-sm text-slate-500">{t("inactivePatients")}</p>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              placeholder={t("search")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input bg-white"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`tab ${filter === "all" ? "tab-active" : "tab-inactive"}`}
            >
              {t("allPatients")}
            </button>
            <button
              onClick={() => setFilter("active")}
              className={`tab ${filter === "active" ? "tab-active" : "tab-inactive"}`}
            >
              {t("activePatients")}
            </button>
            <button
              onClick={() => setFilter("inactive")}
              className={`tab ${filter === "inactive" ? "tab-active" : "tab-inactive"}`}
            >
              {t("inactivePatients")}
            </button>
          </div>
        </div>

        {/* Patient Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-slate-500">{t("loading")}</p>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">{t("noResults")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPatients.map((patient) => (
              <PatientCard key={patient?.id} patient={patient} />
            ))}
          </div>
        )}
      </main>

      <NewPatientModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={fetchPatients}
      />
    </div>
  );
}
