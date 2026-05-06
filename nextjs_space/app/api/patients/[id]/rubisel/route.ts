import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { analyzePatientData, calculateTreatmentIntensity, suggestTherapeuticPhase } from "@/lib/rubisel-analysis";
import { VitalityLevel, GlobalStatus, TherapeuticPhase, Prisma } from "@prisma/client";

// GET all Rubisel assessments for a patient
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const assessments = await prisma.rubiselAssessment.findMany({
      where: { patientId: params.id },
      orderBy: { assessmentDate: "desc" },
    });

    return NextResponse.json(assessments);
  } catch (error) {
    console.error("Error fetching Rubisel assessments:", error);
    return NextResponse.json(
      { error: "Error fetching assessments" },
      { status: 500 }
    );
  }
}

// POST - Analyze patient data and create new assessment with suggestions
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

    // Check if this is the first assessment (baseline)
    const existingCount = await prisma.rubiselAssessment.count({
      where: { patientId: params.id },
    });

    // Get next version number
    const latestAssessment = await prisma.rubiselAssessment.findFirst({
      where: { patientId: params.id },
      orderBy: { version: "desc" },
    });
    const nextVersion = (latestAssessment?.version || 0) + 1;

    // Suggest therapeutic phase
    const suggestedPhase = suggestTherapeuticPhase(
      analysis.intoxication.total.suggested,
      analysis.malnutrition.total.suggested,
      analysis.inactivation.total.suggested
    );

    // Calculate treatment intensity
    const treatmentIntensity = calculateTreatmentIntensity(analysis.vitality.suggested);

    // Create assessment with suggestions
    const assessment = await prisma.rubiselAssessment.create({
      data: {
        patientId: params.id,
        version: nextVersion,
        isBaseline: existingCount === 0,

        // Eje A: Intoxicación
        toxicExposureSuggested: analysis.intoxication.subcomponents.toxicExposure.suggested,
        toxicExposureConfirmed: analysis.intoxication.subcomponents.toxicExposure.suggested,
        toxicExposureExplanation: analysis.intoxication.subcomponents.toxicExposure.explanation,
        
        symptomManifestSuggested: analysis.intoxication.subcomponents.symptomManifestation.suggested,
        symptomManifestConfirmed: analysis.intoxication.subcomponents.symptomManifestation.suggested,
        symptomManifestExplanation: analysis.intoxication.subcomponents.symptomManifestation.explanation,
        
        intoxicationSuggested: analysis.intoxication.total.suggested,
        intoxicationConfirmed: analysis.intoxication.total.suggested,
        intoxicationExplanation: analysis.intoxication.total.explanation,

        // Eje B: Desnutrición
        eatingBehaviorSuggested: analysis.malnutrition.subcomponents.eatingBehavior.suggested,
        eatingBehaviorConfirmed: analysis.malnutrition.subcomponents.eatingBehavior.suggested,
        eatingBehaviorExplanation: analysis.malnutrition.subcomponents.eatingBehavior.explanation,
        
        digestiveSymptomsSuggested: analysis.malnutrition.subcomponents.digestiveSymptoms.suggested,
        digestiveSymptomsConfirmed: analysis.malnutrition.subcomponents.digestiveSymptoms.suggested,
        digestiveSymptomsExplanation: analysis.malnutrition.subcomponents.digestiveSymptoms.explanation,
        
        systemicEvidenceSuggested: analysis.malnutrition.subcomponents.systemicEvidence.suggested,
        systemicEvidenceConfirmed: analysis.malnutrition.subcomponents.systemicEvidence.suggested,
        systemicEvidenceExplanation: analysis.malnutrition.subcomponents.systemicEvidence.explanation,
        
        malnutritionSuggested: analysis.malnutrition.total.suggested,
        malnutritionConfirmed: analysis.malnutrition.total.suggested,
        malnutritionExplanation: analysis.malnutrition.total.explanation,

        // Eje C: Inactivación
        functionalEnergySuggested: analysis.inactivation.subcomponents.functionalEnergy.suggested,
        functionalEnergyConfirmed: analysis.inactivation.subcomponents.functionalEnergy.suggested,
        functionalEnergyExplanation: analysis.inactivation.subcomponents.functionalEnergy.explanation,
        
        metabolicActivationSuggested: analysis.inactivation.subcomponents.metabolicActivation.suggested,
        metabolicActivationConfirmed: analysis.inactivation.subcomponents.metabolicActivation.suggested,
        metabolicActivationExplanation: analysis.inactivation.subcomponents.metabolicActivation.explanation,
        
        immuneCapacitySuggested: analysis.inactivation.subcomponents.immuneCapacity.suggested,
        immuneCapacityConfirmed: analysis.inactivation.subcomponents.immuneCapacity.suggested,
        immuneCapacityExplanation: analysis.inactivation.subcomponents.immuneCapacity.explanation,
        
        inactivationSuggested: analysis.inactivation.total.suggested,
        inactivationConfirmed: analysis.inactivation.total.suggested,
        inactivationExplanation: analysis.inactivation.total.explanation,

        // Eje D: Estrés
        emotionalStressSuggested: analysis.stress.subcomponents.emotionalStress.suggested,
        emotionalStressConfirmed: analysis.stress.subcomponents.emotionalStress.suggested,
        emotionalStressExplanation: analysis.stress.subcomponents.emotionalStress.explanation,
        
        contextualStressSuggested: analysis.stress.subcomponents.contextualStress.suggested,
        contextualStressConfirmed: analysis.stress.subcomponents.contextualStress.suggested,
        contextualStressExplanation: analysis.stress.subcomponents.contextualStress.explanation,
        
        physiologicalStressSuggested: analysis.stress.subcomponents.physiologicalStress.suggested,
        physiologicalStressConfirmed: analysis.stress.subcomponents.physiologicalStress.suggested,
        physiologicalStressExplanation: analysis.stress.subcomponents.physiologicalStress.explanation,
        
        stressSuggested: analysis.stress.total.suggested,
        stressConfirmed: analysis.stress.total.suggested,
        stressExplanation: analysis.stress.total.explanation,

        // Vitalidad
        vitalitySuggested: analysis.vitality.suggested,
        vitalityConfirmed: analysis.vitality.suggested,
        vitalityExplanation: analysis.vitality.explanation,

        // Clasificación Global
        globalScore: analysis.global.score,
        dominantAxis: analysis.global.dominantAxis,
        stressIsCritical: analysis.global.stressIsCritical,
        globalStatus: analysis.global.status,
        globalExplanation: analysis.global.explanation,

        // Fase terapéutica
        currentPhase: suggestedPhase,
        treatmentIntensity,

        // Auditoría
        assessedBy: session.user?.email || undefined,
        analysisData: analysis.rawData as Prisma.InputJsonValue,
      },
    });

    // Update patient's lastVisit
    await prisma.patient.update({
      where: { id: params.id },
      data: { lastVisit: new Date() },
    });

    return NextResponse.json(assessment, { status: 201 });
  } catch (error) {
    console.error("Error creating Rubisel assessment:", error);
    return NextResponse.json(
      { error: "Error creating assessment" },
      { status: 500 }
    );
  }
}
