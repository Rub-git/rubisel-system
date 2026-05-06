import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const serialized = {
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

    return NextResponse.json(serialized);
  } catch (error) {
    console.error("Error fetching patient:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
