import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { PatientDetailClient } from "./_components/patient-detail-client";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export default async function PatientDetailPage({ params }: Props) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const patient = await prisma.patient.findUnique({
    where: { id: params.id },
    include: {
      consent: true,
      clinicalHistory: true,
      questionnaire: true,
      progressNotes: { orderBy: { date: "desc" } },
      documents: { orderBy: { uploadedAt: "desc" } },
      recommendations: true,
    },
  });

  if (!patient) {
    redirect("/dashboard");
  }

  const serializedPatient = {
    ...patient,
    dateOfBirth: patient.dateOfBirth?.toISOString() ?? null,
    lastVisit: patient.lastVisit?.toISOString() ?? null,
    createdAt: patient.createdAt.toISOString(),
    updatedAt: patient.updatedAt.toISOString(),
    consent: patient.consent ? {
      ...patient.consent,
      signedAt: patient.consent.signedAt?.toISOString() ?? null,
      createdAt: patient.consent.createdAt.toISOString(),
      updatedAt: patient.consent.updatedAt.toISOString(),
    } : null,
    clinicalHistory: patient.clinicalHistory ? {
      ...patient.clinicalHistory,
      createdAt: patient.clinicalHistory.createdAt.toISOString(),
      updatedAt: patient.clinicalHistory.updatedAt.toISOString(),
    } : null,
    questionnaire: patient.questionnaire ? {
      ...patient.questionnaire,
      createdAt: patient.questionnaire.createdAt.toISOString(),
      updatedAt: patient.questionnaire.updatedAt.toISOString(),
    } : null,
    progressNotes: patient.progressNotes.map((note) => ({
      ...note,
      date: note.date.toISOString(),
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    })),
    documents: patient.documents.map((doc) => ({
      ...doc,
      uploadedAt: doc.uploadedAt.toISOString(),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    })),
    recommendations: patient.recommendations ? {
      ...patient.recommendations,
      createdAt: patient.recommendations.createdAt.toISOString(),
      updatedAt: patient.recommendations.updatedAt.toISOString(),
    } : null,
  };

  return <PatientDetailClient initialPatient={serializedPatient} />;
}
