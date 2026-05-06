import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { VitalityLevel, TherapeuticPhase } from "@prisma/client";

// GET single assessment
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; assessmentId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const assessment = await prisma.cellularTerrainAssessment.findFirst({
      where: {
        id: params.assessmentId,
        patientId: params.id,
      },
    });

    if (!assessment) {
      return NextResponse.json(
        { error: "Assessment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(assessment);
  } catch (error) {
    console.error("Error fetching assessment:", error);
    return NextResponse.json(
      { error: "Error fetching assessment" },
      { status: 500 }
    );
  }
}

// PUT update assessment
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; assessmentId: string } }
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
    } = body;

    // Validate ranges if provided
    const levels = [intoxicationLevel, malnutritionLevel, inactivationLevel, stressLevel].filter(Boolean);
    if (levels.some((level) => level < 1 || level > 5)) {
      return NextResponse.json(
        { error: "All axis levels must be between 1 and 5" },
        { status: 400 }
      );
    }

    // Recalculate treatment intensity if vitality changed
    let treatmentIntensity = undefined;
    if (vitalityLevel) {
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
    }

    const assessment = await prisma.cellularTerrainAssessment.update({
      where: { id: params.assessmentId },
      data: {
        ...(intoxicationLevel && { intoxicationLevel }),
        ...(malnutritionLevel && { malnutritionLevel }),
        ...(inactivationLevel && { inactivationLevel }),
        ...(stressLevel && { stressLevel }),
        ...(vitalityLevel && { vitalityLevel: vitalityLevel as VitalityLevel }),
        ...(currentPhase && { currentPhase: currentPhase as TherapeuticPhase }),
        ...(clinicalNotes !== undefined && { clinicalNotes }),
        ...(phase1Recommendations !== undefined && { phase1Recommendations }),
        ...(phase2Recommendations !== undefined && { phase2Recommendations }),
        ...(phase3Recommendations !== undefined && { phase3Recommendations }),
        ...(treatmentIntensity && { treatmentIntensity }),
      },
    });

    return NextResponse.json(assessment);
  } catch (error) {
    console.error("Error updating assessment:", error);
    return NextResponse.json(
      { error: "Error updating assessment" },
      { status: 500 }
    );
  }
}

// DELETE assessment
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; assessmentId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.cellularTerrainAssessment.delete({
      where: { id: params.assessmentId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting assessment:", error);
    return NextResponse.json(
      { error: "Error deleting assessment" },
      { status: 500 }
    );
  }
}
