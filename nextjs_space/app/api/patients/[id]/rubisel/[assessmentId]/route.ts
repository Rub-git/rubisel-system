import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { VitalityLevel, GlobalStatus, TherapeuticPhase, Prisma } from "@prisma/client";
import { 
  calculateTreatmentIntensity, 
  generateStrategicSummary, 
  generatePatientSummary,
  AssessmentValues 
} from "@/lib/rubisel-analysis";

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

    const assessment = await prisma.rubiselAssessment.findFirst({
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

// PUT - Confirm/update assessment values (doctor adjustments)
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

    // Get current assessment to compare changes
    const currentAssessment = await prisma.rubiselAssessment.findFirst({
      where: {
        id: params.assessmentId,
        patientId: params.id,
      },
    });

    if (!currentAssessment) {
      return NextResponse.json(
        { error: "Assessment not found" },
        { status: 404 }
      );
    }

    // Check which fields were modified from suggestions
    const checkModified = (suggested: number | null, confirmed: number): boolean => {
      return suggested !== null && Math.abs(suggested - confirmed) > 0.1;
    };

    // Calculate global score from confirmed values
    const intoxicationConfirmed = body.intoxicationConfirmed ?? currentAssessment.intoxicationConfirmed;
    const malnutritionConfirmed = body.malnutritionConfirmed ?? currentAssessment.malnutritionConfirmed;
    const inactivationConfirmed = body.inactivationConfirmed ?? currentAssessment.inactivationConfirmed;
    const stressConfirmed = body.stressConfirmed ?? currentAssessment.stressConfirmed;
    const vitalityConfirmed = body.vitalityConfirmed ?? currentAssessment.vitalityConfirmed;

    // Recalculate global score
    const weightedScore = (
      intoxicationConfirmed * 1.0 +
      malnutritionConfirmed * 1.0 +
      inactivationConfirmed * 1.0 +
      stressConfirmed * 1.2
    ) / 4.2;

    // Find dominant axis
    const scores = { intoxication: intoxicationConfirmed, malnutrition: malnutritionConfirmed, inactivation: inactivationConfirmed, stress: stressConfirmed };
    const dominantAxis = Object.entries(scores).sort(([, a], [, b]) => b - a)[0][0];

    // Determine global status
    let globalStatus: GlobalStatus;
    if (weightedScore >= 4.5) globalStatus = 'RIESGO_BIOLOGICO';
    else if (weightedScore >= 3.5) globalStatus = 'ALTO_COMPROMISO';
    else if (weightedScore >= 2.5) globalStatus = 'MODERADO';
    else if (weightedScore >= 1.5) globalStatus = 'COMPROMISO_LEVE';
    else globalStatus = 'ESTABLE';

    // Calculate treatment intensity
    const treatmentIntensity = calculateTreatmentIntensity(vitalityConfirmed as VitalityLevel);

    // Build update object
    const updateData: Prisma.RubiselAssessmentUpdateInput = {
      // Eje A: Intoxicación
      ...(body.toxicExposureConfirmed !== undefined && {
        toxicExposureConfirmed: body.toxicExposureConfirmed,
        toxicExposureModified: checkModified(currentAssessment.toxicExposureSuggested, body.toxicExposureConfirmed),
      }),
      ...(body.symptomManifestConfirmed !== undefined && {
        symptomManifestConfirmed: body.symptomManifestConfirmed,
        symptomManifestModified: checkModified(currentAssessment.symptomManifestSuggested, body.symptomManifestConfirmed),
      }),
      ...(body.intoxicationConfirmed !== undefined && {
        intoxicationConfirmed: body.intoxicationConfirmed,
      }),

      // Eje B: Desnutrición
      ...(body.eatingBehaviorConfirmed !== undefined && {
        eatingBehaviorConfirmed: body.eatingBehaviorConfirmed,
        eatingBehaviorModified: checkModified(currentAssessment.eatingBehaviorSuggested, body.eatingBehaviorConfirmed),
      }),
      ...(body.digestiveSymptomsConfirmed !== undefined && {
        digestiveSymptomsConfirmed: body.digestiveSymptomsConfirmed,
        digestiveSymptomsModified: checkModified(currentAssessment.digestiveSymptomsSuggested, body.digestiveSymptomsConfirmed),
      }),
      ...(body.systemicEvidenceConfirmed !== undefined && {
        systemicEvidenceConfirmed: body.systemicEvidenceConfirmed,
        systemicEvidenceModified: checkModified(currentAssessment.systemicEvidenceSuggested, body.systemicEvidenceConfirmed),
      }),
      ...(body.malnutritionConfirmed !== undefined && {
        malnutritionConfirmed: body.malnutritionConfirmed,
      }),

      // Eje C: Inactivación
      ...(body.functionalEnergyConfirmed !== undefined && {
        functionalEnergyConfirmed: body.functionalEnergyConfirmed,
        functionalEnergyModified: checkModified(currentAssessment.functionalEnergySuggested, body.functionalEnergyConfirmed),
      }),
      ...(body.metabolicActivationConfirmed !== undefined && {
        metabolicActivationConfirmed: body.metabolicActivationConfirmed,
        metabolicActivationModified: checkModified(currentAssessment.metabolicActivationSuggested, body.metabolicActivationConfirmed),
      }),
      ...(body.immuneCapacityConfirmed !== undefined && {
        immuneCapacityConfirmed: body.immuneCapacityConfirmed,
        immuneCapacityModified: checkModified(currentAssessment.immuneCapacitySuggested, body.immuneCapacityConfirmed),
      }),
      ...(body.inactivationConfirmed !== undefined && {
        inactivationConfirmed: body.inactivationConfirmed,
      }),

      // Eje D: Estrés
      ...(body.emotionalStressConfirmed !== undefined && {
        emotionalStressConfirmed: body.emotionalStressConfirmed,
        emotionalStressModified: checkModified(currentAssessment.emotionalStressSuggested, body.emotionalStressConfirmed),
      }),
      ...(body.contextualStressConfirmed !== undefined && {
        contextualStressConfirmed: body.contextualStressConfirmed,
        contextualStressModified: checkModified(currentAssessment.contextualStressSuggested, body.contextualStressConfirmed),
      }),
      ...(body.physiologicalStressConfirmed !== undefined && {
        physiologicalStressConfirmed: body.physiologicalStressConfirmed,
        physiologicalStressModified: checkModified(currentAssessment.physiologicalStressSuggested, body.physiologicalStressConfirmed),
      }),
      ...(body.stressConfirmed !== undefined && {
        stressConfirmed: body.stressConfirmed,
      }),

      // Vitalidad
      ...(body.vitalityConfirmed !== undefined && {
        vitalityConfirmed: body.vitalityConfirmed as VitalityLevel,
        vitalityModified: currentAssessment.vitalitySuggested !== body.vitalityConfirmed,
      }),

      // Recalculated global values
      globalScore: Math.round(weightedScore * 10) / 10,
      dominantAxis,
      stressIsCritical: stressConfirmed >= 4,
      globalStatus,
      treatmentIntensity,

      // Phase and recommendations
      ...(body.currentPhase && { currentPhase: body.currentPhase as TherapeuticPhase }),
      ...(body.phase1Recommendations !== undefined && { phase1Recommendations: body.phase1Recommendations }),
      ...(body.phase2Recommendations !== undefined && { phase2Recommendations: body.phase2Recommendations }),
      ...(body.phase3Recommendations !== undefined && { phase3Recommendations: body.phase3Recommendations }),
      ...(body.clinicalNotes !== undefined && { clinicalNotes: body.clinicalNotes }),

      // Audit
      confirmedBy: session.user?.email || undefined,
      confirmedAt: new Date(),
    };

    // Generate Strategic Summary and Patient Summary when confirming
    const assessmentValues: AssessmentValues = {
      intoxicationConfirmed,
      malnutritionConfirmed,
      inactivationConfirmed,
      stressConfirmed,
      vitalityConfirmed: vitalityConfirmed as VitalityLevel,
      globalStatus,
      dominantAxis,
      stressIsCritical: stressConfirmed >= 4,
      currentPhase: body.currentPhase || currentAssessment.currentPhase,
      treatmentIntensity,
    };

    const strategicSummary = generateStrategicSummary(assessmentValues);
    const patientSummary = generatePatientSummary(assessmentValues);

    // Add summaries to update data
    updateData.strategicSummary = JSON.stringify(strategicSummary);
    updateData.patientSummary = patientSummary;
    updateData.summaryGeneratedAt = new Date();

    const assessment = await prisma.rubiselAssessment.update({
      where: { id: params.assessmentId },
      data: updateData,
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

    await prisma.rubiselAssessment.delete({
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
