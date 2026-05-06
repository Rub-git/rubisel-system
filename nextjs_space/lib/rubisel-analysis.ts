/**
 * Modelo Rubisel - Motor de Análisis Semi-Automático
 * Dr. Rubisel Ramírez Clinical Model
 * 
 * Este motor analiza los datos del paciente (cuestionario, historia clínica)
 * y genera sugerencias explicativas para cada eje y subcomponente.
 */

import { VitalityLevel, GlobalStatus } from "@prisma/client";

// =============================================
// TIPOS E INTERFACES
// =============================================

export interface PatientData {
  questionnaire: Record<string, string> | null;
  clinicalHistory: {
    familyHistory?: string | null;
    personalHistory?: string | null;
    currentIllness?: string | null;
    chiefComplaint?: string | null;
    vitalSigns?: string | null;
    physicalInspection?: string | null;
  } | null;
}

export interface SubcomponentAnalysis {
  suggested: number;
  explanation: string;
  factors: string[];
}

export interface AxisAnalysis {
  subcomponents: Record<string, SubcomponentAnalysis>;
  total: {
    suggested: number;
    explanation: string;
  };
}

export interface VitalityAnalysis {
  suggested: VitalityLevel;
  explanation: string;
  factors: string[];
}

export interface GlobalAnalysis {
  score: number;
  dominantAxis: string;
  stressIsCritical: boolean;
  status: GlobalStatus;
  explanation: string;
}

export interface RubiselAnalysisResult {
  intoxication: AxisAnalysis;
  malnutrition: AxisAnalysis;
  inactivation: AxisAnalysis;
  stress: AxisAnalysis;
  vitality: VitalityAnalysis;
  global: GlobalAnalysis;
  rawData: Record<string, unknown>;
}

// =============================================
// PALABRAS CLAVE PARA ANÁLISIS
// =============================================

const KEYWORDS = {
  // Intoxicación - Exposición Tóxica
  toxicExposure: {
    medications: ['medicamento', 'medicina', 'pastilla', 'droga', 'fármaco', 'medication', 'drug', 'pill', 'prescription'],
    substances: ['alcohol', 'tabaco', 'cigarro', 'fumar', 'smoke', 'tobacco', 'marijuana', 'cannabis', 'cocaína', 'cocaine'],
    environmental: ['químico', 'chemical', 'pesticida', 'pesticide', 'solvente', 'solvent', 'pintura', 'paint', 'plomo', 'lead', 'mercurio', 'mercury', 'trabajo', 'laboral', 'fábrica', 'factory'],
  },
  // Intoxicación - Manifestación Sintomática
  toxicSymptoms: {
    fatigue: ['fatiga', 'cansancio', 'agotamiento', 'fatigue', 'tired', 'exhausted'],
    headache: ['migraña', 'dolor de cabeza', 'cefalea', 'migraine', 'headache'],
    digestive: ['constipación', 'estreñimiento', 'constipation', 'náusea', 'nausea'],
    allergies: ['alergia', 'allergy', 'reacción', 'reaction', 'urticaria', 'rash'],
    infections: ['infección', 'infection', 'frecuente', 'frequent', 'recurrente', 'recurrent'],
  },
  // Desnutrición - Conducta Alimentaria
  eatingBehavior: {
    processed: ['procesado', 'processed', 'comida rápida', 'fast food', 'chatarra', 'junk'],
    sodas: ['refresco', 'soda', 'gaseosa', 'soft drink', 'azucarado', 'sugary'],
    irregular: ['irregular', 'saltarse comida', 'skip meal', 'no desayuno', 'no breakfast'],
    poor: ['malo', 'poor', 'deficiente', 'inadequate'],
  },
  // Desnutrición - Síntomas Digestivos
  digestiveSymptoms: {
    reflux: ['reflujo', 'reflux', 'acidez', 'heartburn', 'agruras'],
    bloating: ['distensión', 'bloating', 'inflamación', 'hinchazón', 'gas'],
    pain: ['dolor abdominal', 'abdominal pain', 'cólico', 'cramp'],
    bowel: ['diarrea', 'diarrhea', 'estreñimiento', 'constipation', 'irregular'],
  },
  // Desnutrición - Evidencia Sistémica
  systemicEvidence: {
    weight: ['pérdida de peso', 'weight loss', 'aumento de peso', 'weight gain', 'cambio peso', 'weight change'],
    fatigue: ['fatiga crónica', 'chronic fatigue', 'debilidad', 'weakness'],
    skin: ['piel seca', 'dry skin', 'caída cabello', 'hair loss', 'uñas quebradizas', 'brittle nails'],
  },
  // Inactivación - Energía Funcional
  functionalEnergy: {
    low: ['sin energía', 'no energy', 'agotado', 'exhausted', 'débil', 'weak'],
    sedentary: ['sedentario', 'sedentary', 'no ejercicio', 'no exercise', 'inactivo', 'inactive'],
  },
  // Inactivación - Activación Metabólica
  metabolicActivation: {
    slow: ['metabolismo lento', 'slow metabolism', 'tiroides', 'thyroid'],
    circulation: ['mala circulación', 'poor circulation', 'frío', 'cold extremities'],
  },
  // Inactivación - Capacidad Inmunológica
  immuneCapacity: {
    infections: ['infecciones frecuentes', 'frequent infections', 'enfermo seguido', 'often sick'],
    recovery: ['recuperación lenta', 'slow recovery', 'tarda en sanar', 'slow healing'],
    autoimmune: ['autoinmune', 'autoimmune', 'lupus', 'artritis', 'arthritis'],
  },
  // Estrés - Emocional
  emotionalStress: {
    anxiety: ['ansiedad', 'anxiety', 'nervioso', 'nervous', 'preocupación', 'worry'],
    depression: ['depresión', 'depression', 'tristeza', 'sadness', 'desesperanza', 'hopelessness'],
    irritability: ['irritabilidad', 'irritability', 'enojo', 'anger', 'frustración', 'frustration'],
  },
  // Estrés - Contextual
  contextualStress: {
    work: ['estrés laboral', 'work stress', 'trabajo', 'job', 'presión', 'pressure'],
    family: ['conflicto familiar', 'family conflict', 'divorcio', 'divorce', 'pérdida', 'loss'],
    financial: ['problemas económicos', 'financial problems', 'deudas', 'debts', 'dinero', 'money'],
  },
  // Estrés - Fisiológico
  physiologicalStress: {
    sleep: ['insomnio', 'insomnia', 'mal dormir', 'poor sleep', 'no duerme', "can't sleep"],
    tension: ['tensión muscular', 'muscle tension', 'dolor espalda', 'back pain'],
    cardiovascular: ['palpitaciones', 'palpitations', 'presión alta', 'high blood pressure'],
  },
};

// =============================================
// FUNCIONES DE ANÁLISIS
// =============================================

function containsKeywords(text: string, keywords: string[]): string[] {
  const lowerText = text.toLowerCase();
  return keywords.filter(kw => lowerText.includes(kw.toLowerCase()));
}

function analyzeTextForKeywords(
  texts: (string | null | undefined)[],
  keywordGroups: Record<string, string[]>
): { score: number; factors: string[]; matches: Record<string, string[]> } {
  const combinedText = texts.filter(Boolean).join(' ');
  const matches: Record<string, string[]> = {};
  const factors: string[] = [];
  let totalMatches = 0;

  for (const [group, keywords] of Object.entries(keywordGroups)) {
    const found = containsKeywords(combinedText, keywords);
    if (found.length > 0) {
      matches[group] = found;
      factors.push(...found);
      totalMatches += found.length;
    }
  }

  // Score: 0-5 based on number of matches
  const score = Math.min(5, Math.round(totalMatches * 0.8));
  return { score, factors: [...new Set(factors)], matches };
}

function getQuestionResponse(questionnaire: Record<string, string> | null, questionId: number): string {
  if (!questionnaire) return '';
  return questionnaire[questionId.toString()] || questionnaire[`q${questionId}`] || '';
}

// =============================================
// ANÁLISIS DE EJE A: INTOXICACIÓN FÍSICA
// =============================================

function analyzeIntoxication(data: PatientData): AxisAnalysis {
  const responses = [
    getQuestionResponse(data.questionnaire, 5),  // Alergias a medicamentos
    getQuestionResponse(data.questionnaire, 7),  // Lista de medicamentos
    getQuestionResponse(data.questionnaire, 9),  // Exposición tóxica
    data.clinicalHistory?.personalHistory,
    data.clinicalHistory?.currentIllness,
  ];

  // Subcomponent 1: Exposición Tóxica
  const toxicExposure = analyzeTextForKeywords(responses, KEYWORDS.toxicExposure);
  const toxicExposureExplanation = toxicExposure.factors.length > 0
    ? `Se detecta exposición a: ${toxicExposure.factors.slice(0, 5).join(', ')}.`
    : 'No se detecta exposición tóxica significativa en los datos proporcionados.';

  // Subcomponent 2: Manifestación Sintomática
  const symptoms = analyzeTextForKeywords(responses, KEYWORDS.toxicSymptoms);
  const symptomsExplanation = symptoms.factors.length > 0
    ? `Síntomas detectados: ${symptoms.factors.slice(0, 5).join(', ')}.`
    : 'No se detectan síntomas de intoxicación significativos.';

  // Total del eje
  const totalScore = Math.round((toxicExposure.score + symptoms.score) / 2 * 10) / 10;
  const allFactors = [...toxicExposure.factors, ...symptoms.factors];
  
  let totalExplanation = '';
  if (totalScore >= 4) {
    totalExplanation = `Se sugiere nivel ${totalScore} debido a: ${allFactors.slice(0, 6).join(' + ')}.`;
  } else if (totalScore >= 2) {
    totalExplanation = `Nivel moderado de intoxicación detectado. Factores: ${allFactors.slice(0, 4).join(', ')}.`;
  } else {
    totalExplanation = 'Bajo nivel de intoxicación física detectado.';
  }

  return {
    subcomponents: {
      toxicExposure: {
        suggested: toxicExposure.score,
        explanation: toxicExposureExplanation,
        factors: toxicExposure.factors,
      },
      symptomManifestation: {
        suggested: symptoms.score,
        explanation: symptomsExplanation,
        factors: symptoms.factors,
      },
    },
    total: {
      suggested: totalScore,
      explanation: totalExplanation,
    },
  };
}

// =============================================
// ANÁLISIS DE EJE B: DESNUTRICIÓN CELULAR
// =============================================

function analyzeMalnutrition(data: PatientData): AxisAnalysis {
  const responses = [
    getQuestionResponse(data.questionnaire, 6),  // Alergias/restricciones alimentarias
    getQuestionResponse(data.questionnaire, 11), // Cambio de peso
    getQuestionResponse(data.questionnaire, 12), // Agua
    getQuestionResponse(data.questionnaire, 17), // Hábitos alimenticios
    getQuestionResponse(data.questionnaire, 18), // Digestión
    getQuestionResponse(data.questionnaire, 19), // Hábitos intestinales
    data.clinicalHistory?.personalHistory,
    data.clinicalHistory?.currentIllness,
  ];

  // Subcomponent 1: Conducta Alimentaria
  const eating = analyzeTextForKeywords(responses, KEYWORDS.eatingBehavior);
  const eatingExplanation = eating.factors.length > 0
    ? `Patrones alimentarios detectados: ${eating.factors.slice(0, 4).join(', ')}.`
    : 'No se detectan patrones alimentarios problemáticos significativos.';

  // Subcomponent 2: Síntomas Digestivos
  const digestive = analyzeTextForKeywords(responses, KEYWORDS.digestiveSymptoms);
  const digestiveExplanation = digestive.factors.length > 0
    ? `Síntomas digestivos: ${digestive.factors.slice(0, 4).join(', ')}.`
    : 'Función digestiva aparentemente normal.';

  // Subcomponent 3: Evidencia Sistémica
  const systemic = analyzeTextForKeywords(responses, KEYWORDS.systemicEvidence);
  const systemicExplanation = systemic.factors.length > 0
    ? `Evidencia sistémica: ${systemic.factors.slice(0, 4).join(', ')}.`
    : 'Sin evidencia sistémica de desnutrición.';

  // Total del eje
  const totalScore = Math.round((eating.score + digestive.score + systemic.score) / 3 * 10) / 10;
  const allFactors = [...eating.factors, ...digestive.factors, ...systemic.factors];
  
  let totalExplanation = '';
  if (totalScore >= 4) {
    totalExplanation = `Nivel sugerido ${totalScore} por: ${allFactors.slice(0, 6).join(' + ')}.`;
  } else if (totalScore >= 2) {
    totalExplanation = `Desnutrición celular moderada. Factores: ${allFactors.slice(0, 4).join(', ')}.`;
  } else {
    totalExplanation = 'Estado nutricional celular aparentemente adecuado.';
  }

  return {
    subcomponents: {
      eatingBehavior: {
        suggested: eating.score,
        explanation: eatingExplanation,
        factors: eating.factors,
      },
      digestiveSymptoms: {
        suggested: digestive.score,
        explanation: digestiveExplanation,
        factors: digestive.factors,
      },
      systemicEvidence: {
        suggested: systemic.score,
        explanation: systemicExplanation,
        factors: systemic.factors,
      },
    },
    total: {
      suggested: totalScore,
      explanation: totalExplanation,
    },
  };
}

// =============================================
// ANÁLISIS DE EJE C: INACTIVACIÓN CELULAR
// =============================================

function analyzeInactivation(data: PatientData): AxisAnalysis {
  const responses = [
    getQuestionResponse(data.questionnaire, 13), // Ejercicio
    getQuestionResponse(data.questionnaire, 14), // Horario de trabajo
    getQuestionResponse(data.questionnaire, 15), // Calidad de vida
    data.clinicalHistory?.personalHistory,
    data.clinicalHistory?.currentIllness,
    data.clinicalHistory?.chiefComplaint,
  ];

  // Subcomponent 1: Energía Funcional
  const energy = analyzeTextForKeywords(responses, KEYWORDS.functionalEnergy);
  const energyExplanation = energy.factors.length > 0
    ? `Déficit de energía: ${energy.factors.slice(0, 4).join(', ')}.`
    : 'Niveles de energía funcional aparentemente normales.';

  // Subcomponent 2: Activación Metabólica
  const metabolic = analyzeTextForKeywords(responses, KEYWORDS.metabolicActivation);
  const metabolicExplanation = metabolic.factors.length > 0
    ? `Alteración metabólica: ${metabolic.factors.slice(0, 4).join(', ')}.`
    : 'Activación metabólica sin alteraciones detectadas.';

  // Subcomponent 3: Capacidad Inmunológica
  const immune = analyzeTextForKeywords(responses, KEYWORDS.immuneCapacity);
  const immuneExplanation = immune.factors.length > 0
    ? `Compromiso inmunológico: ${immune.factors.slice(0, 4).join(', ')}.`
    : 'Capacidad inmunológica aparentemente normal.';

  // Total del eje
  const totalScore = Math.round((energy.score + metabolic.score + immune.score) / 3 * 10) / 10;
  const allFactors = [...energy.factors, ...metabolic.factors, ...immune.factors];
  
  let totalExplanation = '';
  if (totalScore >= 4) {
    totalExplanation = `Nivel sugerido ${totalScore} por: ${allFactors.slice(0, 6).join(' + ')}.`;
  } else if (totalScore >= 2) {
    totalExplanation = `Inactivación celular moderada. Factores: ${allFactors.slice(0, 4).join(', ')}.`;
  } else {
    totalExplanation = 'Activación celular aparentemente adecuada.';
  }

  return {
    subcomponents: {
      functionalEnergy: {
        suggested: energy.score,
        explanation: energyExplanation,
        factors: energy.factors,
      },
      metabolicActivation: {
        suggested: metabolic.score,
        explanation: metabolicExplanation,
        factors: metabolic.factors,
      },
      immuneCapacity: {
        suggested: immune.score,
        explanation: immuneExplanation,
        factors: immune.factors,
      },
    },
    total: {
      suggested: totalScore,
      explanation: totalExplanation,
    },
  };
}

// =============================================
// ANÁLISIS DE EJE D: ESTRÉS (INTOXICACIÓN MENTAL)
// =============================================

function analyzeStress(data: PatientData): AxisAnalysis {
  const responses = [
    getQuestionResponse(data.questionnaire, 8),  // Por qué se enfermó
    getQuestionResponse(data.questionnaire, 10), // Patrones de estrés
    getQuestionResponse(data.questionnaire, 14), // Horario de trabajo
    getQuestionResponse(data.questionnaire, 15), // Calidad de vida
    getQuestionResponse(data.questionnaire, 16), // Cómo mejorar calidad de vida
    data.clinicalHistory?.personalHistory,
    data.clinicalHistory?.currentIllness,
    data.clinicalHistory?.chiefComplaint,
  ];

  // Subcomponent 1: Estrés Emocional
  const emotional = analyzeTextForKeywords(responses, KEYWORDS.emotionalStress);
  const emotionalExplanation = emotional.factors.length > 0
    ? `Estrés emocional detectado: ${emotional.factors.slice(0, 4).join(', ')}.`
    : 'Sin signos significativos de estrés emocional.';

  // Subcomponent 2: Estrés Contextual
  const contextual = analyzeTextForKeywords(responses, KEYWORDS.contextualStress);
  const contextualExplanation = contextual.factors.length > 0
    ? `Factores contextuales: ${contextual.factors.slice(0, 4).join(', ')}.`
    : 'Sin factores contextuales de estrés significativos.';

  // Subcomponent 3: Estrés Fisiológico
  const physiological = analyzeTextForKeywords(responses, KEYWORDS.physiologicalStress);
  const physiologicalExplanation = physiological.factors.length > 0
    ? `Manifestaciones fisiológicas: ${physiological.factors.slice(0, 4).join(', ')}.`
    : 'Sin manifestaciones fisiológicas de estrés significativas.';

  // Total del eje
  const totalScore = Math.round((emotional.score + contextual.score + physiological.score) / 3 * 10) / 10;
  const allFactors = [...emotional.factors, ...contextual.factors, ...physiological.factors];
  
  let totalExplanation = '';
  if (totalScore >= 4) {
    totalExplanation = `Nivel sugerido ${totalScore} por: alto estrés detectado con ${allFactors.slice(0, 6).join(' + ')}.`;
  } else if (totalScore >= 2) {
    totalExplanation = `Nivel moderado de estrés. Factores: ${allFactors.slice(0, 4).join(', ')}.`;
  } else {
    totalExplanation = 'Niveles de estrés aparentemente manejables.';
  }

  return {
    subcomponents: {
      emotionalStress: {
        suggested: emotional.score,
        explanation: emotionalExplanation,
        factors: emotional.factors,
      },
      contextualStress: {
        suggested: contextual.score,
        explanation: contextualExplanation,
        factors: contextual.factors,
      },
      physiologicalStress: {
        suggested: physiological.score,
        explanation: physiologicalExplanation,
        factors: physiological.factors,
      },
    },
    total: {
      suggested: totalScore,
      explanation: totalExplanation,
    },
  };
}

// =============================================
// ANÁLISIS DE VITALIDAD
// =============================================

function analyzeVitality(
  intoxication: number,
  malnutrition: number,
  inactivation: number,
  stress: number,
  data: PatientData
): VitalityAnalysis {
  const avgScore = (intoxication + malnutrition + inactivation + stress) / 4;
  const maxScore = Math.max(intoxication, malnutrition, inactivation, stress);
  const factors: string[] = [];
  
  let suggested: VitalityLevel;
  let explanation: string;

  // Check for specific indicators in the data
  const responses = [
    getQuestionResponse(data.questionnaire, 15),
    data.clinicalHistory?.currentIllness,
    data.clinicalHistory?.chiefComplaint,
  ].filter(Boolean).join(' ');

  const hasLowEnergy = containsKeywords(responses, ['sin energía', 'agotado', 'exhausted', 'débil', 'weak']).length > 0;
  const hasFrequentInfections = containsKeywords(responses, ['infecciones frecuentes', 'frequent infections']).length > 0;
  const hasSlowRecovery = containsKeywords(responses, ['recuperación lenta', 'slow recovery']).length > 0;

  if (hasLowEnergy) factors.push('baja energía');
  if (hasFrequentInfections) factors.push('infecciones frecuentes');
  if (hasSlowRecovery) factors.push('recuperación lenta');

  if (avgScore >= 4 || maxScore >= 5) {
    suggested = 'COMPROMETIDA';
    explanation = `Vitalidad comprometida. Promedio de ejes: ${avgScore.toFixed(1)}. ${factors.length > 0 ? 'Factores: ' + factors.join(', ') + '.' : ''} Se recomienda protocolo muy suave.`;
  } else if (avgScore >= 3 || maxScore >= 4) {
    suggested = 'BAJA';
    explanation = `Vitalidad baja. Promedio de ejes: ${avgScore.toFixed(1)}. ${factors.length > 0 ? 'Factores: ' + factors.join(', ') + '.' : ''} Se recomienda protocolo suave.`;
  } else if (avgScore >= 2) {
    suggested = 'MEDIA';
    explanation = `Vitalidad media. Promedio de ejes: ${avgScore.toFixed(1)}. Paciente puede tolerar protocolos moderados.`;
  } else {
    suggested = 'ALTA';
    explanation = `Vitalidad alta. Promedio de ejes: ${avgScore.toFixed(1)}. Paciente puede tolerar protocolos intensivos.`;
  }

  return { suggested, explanation, factors };
}

// =============================================
// CLASIFICACIÓN GLOBAL
// =============================================

function analyzeGlobal(
  intoxication: number,
  malnutrition: number,
  inactivation: number,
  stress: number
): GlobalAnalysis {
  // Weighted average (stress has higher weight as it modulates others)
  const weightedScore = (
    intoxication * 1.0 +
    malnutrition * 1.0 +
    inactivation * 1.0 +
    stress * 1.2
  ) / 4.2;

  const scores = {
    intoxication,
    malnutrition,
    inactivation,
    stress,
  };

  // Find dominant axis
  const dominantAxis = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)[0][0];

  const stressIsCritical = stress >= 4;

  // Determine global status
  let status: GlobalStatus;
  if (weightedScore >= 4.5) {
    status = 'RIESGO_BIOLOGICO';
  } else if (weightedScore >= 3.5) {
    status = 'ALTO_COMPROMISO';
  } else if (weightedScore >= 2.5) {
    status = 'MODERADO';
  } else if (weightedScore >= 1.5) {
    status = 'COMPROMISO_LEVE';
  } else {
    status = 'ESTABLE';
  }

  // Generate explanation
  let explanation = `Estado global: ${status.replace('_', ' ')}. `;
  explanation += `Eje dominante: ${dominantAxis === 'intoxication' ? 'Intoxicación' : 
    dominantAxis === 'malnutrition' ? 'Desnutrición' : 
    dominantAxis === 'inactivation' ? 'Inactivación' : 'Estrés'}. `;
  
  if (stressIsCritical) {
    explanation += 'ATENCIÓN: El estrés (≥4) actúa como modulador crítico y puede estar amplificando los demás ejes. ';
  }

  explanation += `Puntuación ponderada: ${weightedScore.toFixed(1)}/5.`;

  return {
    score: Math.round(weightedScore * 10) / 10,
    dominantAxis,
    stressIsCritical,
    status,
    explanation,
  };
}

// =============================================
// FUNCIÓN PRINCIPAL DE ANÁLISIS
// =============================================

export function analyzePatientData(data: PatientData): RubiselAnalysisResult {
  // Analyze each axis
  const intoxication = analyzeIntoxication(data);
  const malnutrition = analyzeMalnutrition(data);
  const inactivation = analyzeInactivation(data);
  const stress = analyzeStress(data);

  // Analyze vitality based on axis scores
  const vitality = analyzeVitality(
    intoxication.total.suggested,
    malnutrition.total.suggested,
    inactivation.total.suggested,
    stress.total.suggested,
    data
  );

  // Analyze global classification
  const global = analyzeGlobal(
    intoxication.total.suggested,
    malnutrition.total.suggested,
    inactivation.total.suggested,
    stress.total.suggested
  );

  return {
    intoxication,
    malnutrition,
    inactivation,
    stress,
    vitality,
    global,
    rawData: {
      questionnaireAnalyzed: !!data.questionnaire,
      clinicalHistoryAnalyzed: !!data.clinicalHistory,
      timestamp: new Date().toISOString(),
    },
  };
}

// =============================================
// FUNCIÓN PARA CALCULAR INTENSIDAD DE TRATAMIENTO
// =============================================

export function calculateTreatmentIntensity(vitality: VitalityLevel): string {
  switch (vitality) {
    case 'ALTA':
      return 'intensivo';
    case 'MEDIA':
      return 'moderado';
    case 'BAJA':
      return 'suave';
    case 'COMPROMETIDA':
      return 'muy_suave';
    default:
      return 'moderado';
  }
}

// =============================================
// FUNCIÓN PARA SUGERIR FASE TERAPÉUTICA
// =============================================

export function suggestTherapeuticPhase(
  intoxication: number,
  malnutrition: number,
  inactivation: number
): 'PHASE_1_DETOX' | 'PHASE_2_RESTORE' | 'PHASE_3_OPTIMIZE' {
  // If high intoxication, start with detox
  if (intoxication >= 3) {
    return 'PHASE_1_DETOX';
  }
  // If moderate malnutrition/inactivation but low intoxication, go to restore
  if (malnutrition >= 2 || inactivation >= 2) {
    return 'PHASE_2_RESTORE';
  }
  // Otherwise, optimize
  return 'PHASE_3_OPTIMIZE';
}

// =============================================
// RESUMEN ESTRATÉGICO DEL CASO
// Strategic Case Summary Generator
// =============================================

export interface AssessmentValues {
  intoxicationConfirmed: number;
  malnutritionConfirmed: number;
  inactivationConfirmed: number;
  stressConfirmed: number;
  vitalityConfirmed: VitalityLevel;
  globalStatus: GlobalStatus;
  dominantAxis: string | null;
  stressIsCritical: boolean;
  currentPhase: string;
  treatmentIntensity: string | null;
}

export interface StrategicSummary {
  globalTerrainStatus: string;
  domainAnalysis: {
    carga: {
      intoxicacion: string;
      estres: string;
    };
    capacidad: {
      nutricion: string;
      activacion: string;
    };
  };
  vitality: string;
  therapeuticPriority: string;
  timestamp: string;
}

// Helper to get axis label in Spanish
function getAxisLabel(axis: string): string {
  const labels: Record<string, string> = {
    intoxication: 'Intoxicación Física',
    malnutrition: 'Desnutrición Celular',
    inactivation: 'Inactivación Celular',
    stress: 'Estrés',
  };
  return labels[axis] || axis;
}

// Helper to describe score level
function describeLevel(score: number): string {
  if (score >= 4) return 'alto';
  if (score >= 3) return 'moderado-alto';
  if (score >= 2) return 'moderado';
  if (score >= 1) return 'leve';
  return 'bajo';
}

// Helper to describe vitality for patient
function describeVitality(vitality: VitalityLevel): { level: string; desc: string } {
  switch (vitality) {
    case 'ALTA':
      return { level: 'alta', desc: 'buena capacidad de respuesta' };
    case 'MEDIA':
      return { level: 'media', desc: 'capacidad de respuesta adecuada' };
    case 'BAJA':
      return { level: 'baja', desc: 'capacidad de respuesta reducida' };
    case 'COMPROMETIDA':
      return { level: 'comprometida', desc: 'capacidad de respuesta muy limitada' };
    default:
      return { level: 'media', desc: 'capacidad de respuesta adecuada' };
  }
}

// Helper to describe global status
function describeGlobalStatus(status: GlobalStatus): string {
  switch (status) {
    case 'ESTABLE':
      return 'estable';
    case 'COMPROMISO_LEVE':
      return 'con compromiso leve';
    case 'MODERADO':
      return 'con compromiso moderado';
    case 'ALTO_COMPROMISO':
      return 'con alto compromiso';
    case 'RIESGO_BIOLOGICO':
      return 'con riesgo biológico significativo';
    default:
      return 'bajo evaluación';
  }
}

/**
 * Generate Strategic Case Summary
 * Rules:
 * - No diagnostic language
 * - No cure promises
 * - No alarmist language
 * - No invented data
 * - Based only on confirmed values
 */
export function generateStrategicSummary(values: AssessmentValues): StrategicSummary {
  const { 
    intoxicationConfirmed, 
    malnutritionConfirmed, 
    inactivationConfirmed, 
    stressConfirmed,
    vitalityConfirmed,
    globalStatus,
    dominantAxis,
    stressIsCritical,
    currentPhase,
    treatmentIntensity,
  } = values;

  // 1️⃣ Estado Global del Terreno
  let globalTerrainStatus = `El análisis del terreno celular muestra un estado ${describeGlobalStatus(globalStatus)}`;
  
  if (dominantAxis) {
    globalTerrainStatus += ` con predominio del eje ${getAxisLabel(dominantAxis)}`;
    
    if (stressIsCritical && dominantAxis !== 'stress') {
      globalTerrainStatus += `. El estrés elevado (nivel ${describeLevel(stressConfirmed)}) podría estar amplificando los procesos de intoxicación física y disminuyendo la capacidad defensiva`;
    } else if (dominantAxis === 'stress' && stressIsCritical) {
      globalTerrainStatus += `, el cual actúa como modulador crítico que podría estar afectando la respuesta general del organismo`;
    }
  }
  globalTerrainStatus += '.';

  // 2️⃣ Análisis por Dominio
  // Dominio Carga: Intoxicación + Estrés
  const intoxDesc = intoxicationConfirmed >= 3 
    ? `Se observa una carga tóxica ${describeLevel(intoxicationConfirmed)} que sugiere la necesidad de apoyar los procesos naturales de eliminación.`
    : intoxicationConfirmed >= 1
    ? `Se detecta una carga tóxica ${describeLevel(intoxicationConfirmed)} que podría beneficiarse de medidas de soporte.`
    : `No se observa una carga tóxica significativa en el organismo.`;

  const stressDesc = stressConfirmed >= 3
    ? `El nivel de estrés ${describeLevel(stressConfirmed)} representa una carga significativa que puede afectar múltiples sistemas y merece atención prioritaria.`
    : stressConfirmed >= 1
    ? `El nivel de estrés ${describeLevel(stressConfirmed)} requiere consideración en el plan de bienestar integral.`
    : `Los niveles de estrés se encuentran dentro de parámetros manejables.`;

  // Dominio Capacidad: Nutrición + Activación
  const nutricionDesc = malnutritionConfirmed >= 3
    ? `El estado nutricional celular muestra un compromiso ${describeLevel(malnutritionConfirmed)} que sugiere la importancia de optimizar la asimilación de nutrientes.`
    : malnutritionConfirmed >= 1
    ? `Se observa un área de oportunidad en el estado nutricional celular (nivel ${describeLevel(malnutritionConfirmed)}).`
    : `El estado nutricional celular aparenta ser adecuado.`;

  const activacionDesc = inactivationConfirmed >= 3
    ? `La activación metabólica y capacidad defensiva muestran un compromiso ${describeLevel(inactivationConfirmed)} que podría beneficiarse de estímulos graduales.`
    : inactivationConfirmed >= 1
    ? `Se detecta un nivel ${describeLevel(inactivationConfirmed)} de inactivación celular que puede abordarse progresivamente.`
    : `La activación celular y capacidad defensiva se encuentran en niveles adecuados.`;

  // 3️⃣ Vitalidad
  const vitalityInfo = describeVitality(vitalityConfirmed);
  const vitalityText = `La vitalidad se clasifica como ${vitalityInfo.level}, lo que indica ${vitalityInfo.desc}. ${
    vitalityConfirmed === 'BAJA' || vitalityConfirmed === 'COMPROMETIDA'
      ? 'El plan debe implementarse de forma progresiva, respetando los tiempos de adaptación del organismo.'
      : vitalityConfirmed === 'MEDIA'
      ? 'El plan puede implementarse con intensidad moderada, observando la respuesta individual.'
      : 'El organismo puede responder favorablemente a protocolos de mayor intensidad.'
  }`;

  // 4️⃣ Prioridad Terapéutica
  let therapeuticPriority = '';
  
  // Determine priority based on dominant issues
  const scores = [
    { axis: 'intoxicacion', value: intoxicationConfirmed, priority: 1 },
    { axis: 'nutricion', value: malnutritionConfirmed, priority: 2 },
    { axis: 'activacion', value: inactivationConfirmed, priority: 3 },
    { axis: 'estres', value: stressConfirmed, priority: stressIsCritical ? 0 : 4 },
  ].sort((a, b) => {
    if (a.value === b.value) return a.priority - b.priority;
    return b.value - a.value;
  });

  const primary = scores[0];
  const secondary = scores[1];

  if (stressIsCritical) {
    if (primary.axis !== 'estres') {
      therapeuticPriority = `Se prioriza regulación del estrés de forma paralela a ${
        primary.axis === 'intoxicacion' ? 'desintoxicación física' :
        primary.axis === 'nutricion' ? 'restauración nutricional' :
        'activación metabólica gradual'
      }`;
    } else {
      therapeuticPriority = `Se prioriza regulación del estrés como eje central, ya que su nivel elevado puede estar modulando negativamente otros sistemas`;
    }
  } else {
    const primaryAction = 
      primary.axis === 'intoxicacion' ? 'desintoxicación física suave' :
      primary.axis === 'nutricion' ? 'restauración nutricional' :
      primary.axis === 'activacion' ? 'activación metabólica gradual' :
      'manejo del estrés';
    
    const secondaryAction = 
      secondary.axis === 'intoxicacion' ? 'reducción de carga tóxica' :
      secondary.axis === 'nutricion' ? 'optimización nutricional' :
      secondary.axis === 'activacion' ? 'estímulo de activación celular' :
      'equilibrio emocional';

    if (primary.value >= 2) {
      therapeuticPriority = `Se sugiere iniciar con ${primaryAction}`;
      if (secondary.value >= 2) {
        therapeuticPriority += `, seguido de ${secondaryAction}`;
      }
    } else {
      therapeuticPriority = `El terreno se encuentra relativamente equilibrado. Se sugiere un enfoque de mantenimiento y optimización general`;
    }
  }
  
  therapeuticPriority += '.';

  return {
    globalTerrainStatus,
    domainAnalysis: {
      carga: {
        intoxicacion: intoxDesc,
        estres: stressDesc,
      },
      capacidad: {
        nutricion: nutricionDesc,
        activacion: activacionDesc,
      },
    },
    vitality: vitalityText,
    therapeuticPriority,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Generate Patient-Friendly Summary
 * Rules:
 * - No numeric scores
 * - Clear, simple language
 * - Focus on terrain explanation
 * - Maintain methodological coherence
 * - Reassuring but honest tone
 */
export function generatePatientSummary(values: AssessmentValues): string {
  const { 
    intoxicationConfirmed, 
    malnutritionConfirmed, 
    inactivationConfirmed, 
    stressConfirmed,
    vitalityConfirmed,
    globalStatus,
    dominantAxis,
    stressIsCritical,
  } = values;

  const parts: string[] = [];

  // Opening - describe current state without numbers
  const vitalityInfo = describeVitality(vitalityConfirmed);
  
  // Main finding based on dominant axis
  if (globalStatus === 'ESTABLE') {
    parts.push('Su organismo muestra un equilibrio general favorable.');
    parts.push(`Su vitalidad es ${vitalityInfo.level}, lo que significa ${vitalityInfo.desc}.`);
    parts.push('El plan se enfocará en mantener y optimizar este estado positivo.');
  } else {
    // Describe the main areas of concern without alarming
    const concerns: string[] = [];
    
    if (intoxicationConfirmed >= 2) {
      concerns.push('señales de sobrecarga que su cuerpo está procesando');
    }
    if (stressConfirmed >= 2) {
      concerns.push('tensión acumulada que puede estar afectando su energía');
    }
    if (malnutritionConfirmed >= 2) {
      concerns.push('áreas de oportunidad en cómo su cuerpo aprovecha los nutrientes');
    }
    if (inactivationConfirmed >= 2) {
      concerns.push('aspectos de su capacidad defensiva que podemos fortalecer');
    }

    if (concerns.length > 0) {
      parts.push(`Actualmente su organismo muestra ${concerns.slice(0, 2).join(' y ')}.`);
    } else {
      parts.push('Su organismo muestra algunas áreas que podemos trabajar juntos.');
    }

    // Vitality context
    if (vitalityConfirmed === 'BAJA' || vitalityConfirmed === 'COMPROMETIDA') {
      parts.push('Dado que su energía vital está recuperándose, trabajaremos de forma suave y progresiva.');
    } else {
      parts.push(`Su nivel de vitalidad (${vitalityInfo.level}) nos permite trabajar de manera ${vitalityConfirmed === 'ALTA' ? 'más directa' : 'equilibrada'}.`);
    }

    // Stress modulator explanation
    if (stressIsCritical) {
      parts.push('El estrés que está experimentando puede estar influyendo en cómo se siente en general. Por eso, parte importante del plan será ayudarle a manejar esta carga.');
    }

    // Plan focus
    const focusAreas: string[] = [];
    if (intoxicationConfirmed >= 2) focusAreas.push('reducir esa carga');
    if (stressConfirmed >= 2) focusAreas.push('equilibrar el estrés');
    if (malnutritionConfirmed >= 2) focusAreas.push('mejorar la nutrición celular');
    if (inactivationConfirmed >= 2) focusAreas.push('fortalecer sus defensas');

    if (focusAreas.length > 0) {
      parts.push(`El plan se enfocará en ${focusAreas.slice(0, 2).join(' y ')} mientras fortalecemos progresivamente su vitalidad.`);
    } else {
      parts.push('El plan se enfocará en optimizar su bienestar general de forma gradual.');
    }
  }

  // Closing - reassuring
  parts.push('Cada paso será adaptado a su ritmo y respuesta individual.');

  return parts.join(' ');
}
