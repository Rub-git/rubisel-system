import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { VitalityLevel, TherapeuticPhase } from "@prisma/client";

// GET all terrain assessments for a patient
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const assessments = await prisma.cellularTerrainAssessment.findMany({
      where: { patientId: params.id },
      orderBy: { assessmentDate: "desc" },
    });

    return NextResponse.json(assessments);
  } catch (error) {
    console.error("Error fetching terrain assessments:", error);
    return NextResponse.json(
      { error: "Error fetching terrain assessments" },
      { status: 500 }
    );
  }
}

// POST create new terrain assessment
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      intoxicationLevel,
      malnutritionLevel,
      inactivationLevel,
      stressLevel,
      vitalityLevel,
      currentPhase,
      clinicalNotes,
      phase1Recommendations,
      phase2Recommendations,
      phase3Recommendations,
      isBaseline,
    } = body;

    // Validate required fields
    if (
      !intoxicationLevel ||
      !malnutritionLevel ||
      !inactivationLevel ||
      !stressLevel ||
      !vitalityLevel
    ) {
      return NextResponse.json(
        { error: "All four axes and vitality level are required" },
        { status: 400 }
      );
    }

    // Validate ranges (1-5)
    const levels = [intoxicationLevel, malnutritionLevel, inactivationLevel, stressLevel];
    if (levels.some((level) => level < 1 || level > 5)) {
      return NextResponse.json(
        { error: "All axis levels must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Determine treatment intensity based on vitality
    let treatmentIntensity = "moderate";
    switch (vitalityLevel) {
      case "ALTA":
        treatmentIntensity = "intensive";
        break;
      case "MEDIA":
        treatmentIntensity = "moderate";
        break;
      case "BAJA":
        treatmentIntensity = "gentle";
        break;
      case "COMPROMETIDA":
        treatmentIntensity = "very_gentle";
        break;
    }

    // Check if this is the first assessment (baseline)
    const existingCount = await prisma.cellularTerrainAssessment.count({
      where: { patientId: params.id },
    });

    const assessment = await prisma.cellularTerrainAssessment.create({
      data: {
        patientId: params.id,
        intoxicationLevel,
        malnutritionLevel,
        inactivationLevel,
        stressLevel,
        vitalityLevel: vitalityLevel as VitalityLevel,
        currentPhase: (currentPhase as TherapeuticPhase) || "PHASE_1_DETOX",
        clinicalNotes,
        phase1Recommendations,
        phase2Recommendations,
        phase3Recommendations,
        treatmentIntensity,
        assessedBy: session.user?.email || undefined,
        isBaseline: existingCount === 0 || isBaseline === true,
      },
    });

    // Update patient's lastVisit
    await prisma.patient.update({
      where: { id: params.id },
      data: { lastVisit: new Date() },
    });

    return NextResponse.json(assessment, { status: 201 });
  } catch (error) {
    console.error("Error creating terrain assessment:", error);
    return NextResponse.json(
      { error: "Error creating terrain assessment" },
      { status: 500 }
    );
  }
}
