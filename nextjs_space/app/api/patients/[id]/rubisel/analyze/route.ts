import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { analyzePatientData } from "@/lib/rubisel-analysis";

// POST - Just analyze patient data and return suggestions (without creating assessment)
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get patient data for analysis
    const patient = await prisma.patient.findUnique({
      where: { id: params.id },
      include: {
        questionnaire: true,
        clinicalHistory: true,
      },
    });

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    // Prepare data for analysis
    const patientData = {
      questionnaire: patient.questionnaire?.responses as Record<string, string> | null,
      clinicalHistory: patient.clinicalHistory ? {
        familyHistory: patient.clinicalHistory.familyHistory,
        personalHistory: patient.clinicalHistory.personalHistory,
        currentIllness: patient.clinicalHistory.currentIllness,
        chiefComplaint: patient.clinicalHistory.chiefComplaint,
        vitalSigns: patient.clinicalHistory.vitalSigns,
        physicalInspection: patient.clinicalHistory.physicalInspection,
      } : null,
    };

    // Run analysis
    const analysis = analyzePatientData(patientData);

    // Return analysis without saving
    return NextResponse.json({
      analysis,
      hasQuestionnaireData: !!patient.questionnaire?.responses,
      hasClinicalHistoryData: !!patient.clinicalHistory,
    });
  } catch (error) {
    console.error("Error analyzing patient data:", error);
    return NextResponse.json(
      { error: "Error analyzing patient data" },
      { status: 500 }
    );
  }
}
