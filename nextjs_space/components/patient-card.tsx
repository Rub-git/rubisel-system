"use client";

import { useI18n } from "@/lib/i18n";
import { User, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";

interface PatientCardProps {
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    status: string;
    lastVisit: string | null;
    dateOfBirth: string | null;
  };
}

export function PatientCard({ patient }: PatientCardProps) {
  const { t } = useI18n();

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return t("noVisits");
    try {
      return new Date(dateStr).toLocaleDateString();
    } catch {
      return t("noVisits");
    }
  };

  return (
    <div className="card hover:shadow-md transition-all duration-200 group animate-fadeIn">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-teal-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">
              {patient?.firstName ?? ""} {patient?.lastName ?? ""}
            </h3>
            <div className="flex items-center gap-2 mt-1">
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

      <div className="mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Calendar className="w-4 h-4" />
          <span>{t("lastVisit")}: {formatDate(patient?.lastVisit)}</span>
        </div>
      </div>

      <Link
        href={`/patient/${patient?.id}`}
        className="mt-4 btn-primary flex items-center justify-center gap-2 w-full group-hover:bg-teal-700"
      >
        {t("viewRecord")}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
