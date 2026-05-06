import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface StrategicSummary {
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

function generateSummaryHTML(
  patientName: string,
  assessment: {
    strategicSummary: string | null;
    patientSummary: string | null;
    assessmentDate: Date;
    version: number;
    globalStatus: string;
    vitalityConfirmed: string;
    intoxicationConfirmed: number;
    malnutritionConfirmed: number;
    inactivationConfirmed: number;
    stressConfirmed: number;
    confirmedBy: string | null;
    confirmedAt: Date | null;
  },
  includePatientVersion: boolean = false
): string {
  let strategicSummary: StrategicSummary | null = null;
  try {
    if (assessment.strategicSummary) {
      strategicSummary = JSON.parse(assessment.strategicSummary);
    }
  } catch (e) {
    console.error("Error parsing strategic summary:", e);
  }

  const statusColors: Record<string, string> = {
    'ESTABLE': '#22c55e',
    'COMPROMISO_LEVE': '#3b82f6',
    'MODERADO': '#eab308',
    'ALTO_COMPROMISO': '#f97316',
    'RIESGO_BIOLOGICO': '#ef4444',
  };

  const statusLabels: Record<string, string> = {
    'ESTABLE': 'Estable',
    'COMPROMISO_LEVE': 'Compromiso Leve',
    'MODERADO': 'Moderado',
    'ALTO_COMPROMISO': 'Alto Compromiso',
    'RIESGO_BIOLOGICO': 'Riesgo Biológico',
  };

  const vitalityLabels: Record<string, string> = {
    'ALTA': 'Alta',
    'MEDIA': 'Media',
    'BAJA': 'Baja',
    'COMPROMETIDA': 'Comprometida',
  };

  const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #334155;
      padding: 40px;
      background: white;
    }
    .header {
      border-bottom: 3px solid #0d9488;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #0d9488;
      font-size: 24px;
      margin-bottom: 5px;
    }
    .header .subtitle {
      color: #64748b;
      font-size: 14px;
    }
    .patient-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 30px;
      padding: 15px;
      background: #f8fafc;
      border-radius: 8px;
    }
    .patient-info .name {
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
    }
    .patient-info .date {
      color: #64748b;
      font-size: 14px;
    }
    .status-badge {
      display: inline-block;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 14px;
      color: white;
      background-color: ${statusColors[assessment.globalStatus] || '#64748b'};
    }
    .section {
      margin-bottom: 25px;
    }
    .section-title {
      font-size: 16px;
      font-weight: 600;
      color: #0d9488;
      margin-bottom: 10px;
      padding-bottom: 5px;
      border-bottom: 1px solid #e2e8f0;
    }
    .section-content {
      font-size: 14px;
      color: #475569;
    }
    .domain-box {
      background: #f8fafc;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 15px;
    }
    .domain-title {
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 8px;
      font-size: 14px;
    }
    .subsection {
      margin-left: 15px;
      padding-left: 10px;
      border-left: 3px solid #e2e8f0;
      margin-bottom: 10px;
    }
    .subsection-title {
      font-weight: 500;
      color: #334155;
      font-size: 13px;
      margin-bottom: 5px;
    }
    .scores-grid {
      display: flex;
      justify-content: space-between;
      margin: 20px 0;
      padding: 15px;
      background: #f1f5f9;
      border-radius: 8px;
    }
    .score-item {
      text-align: center;
    }
    .score-value {
      font-size: 20px;
      font-weight: 700;
    }
    .score-label {
      font-size: 11px;
      color: #64748b;
      text-transform: uppercase;
    }
    .intox { color: #ef4444; }
    .malnut { color: #f97316; }
    .inact { color: #3b82f6; }
    .stress { color: #a855f7; }
    .priority-box {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border-radius: 8px;
      padding: 15px;
      margin-top: 20px;
    }
    .priority-title {
      font-weight: 600;
      color: #92400e;
      margin-bottom: 8px;
    }
    .footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e2e8f0;
      font-size: 12px;
      color: #94a3b8;
      text-align: center;
    }
    .patient-version {
      margin-top: 40px;
      padding-top: 30px;
      border-top: 2px dashed #e2e8f0;
    }
    .patient-version-title {
      font-size: 16px;
      font-weight: 600;
      color: #6366f1;
      margin-bottom: 15px;
    }
    .patient-text {
      font-size: 15px;
      line-height: 1.8;
      color: #334155;
      background: #f8fafc;
      padding: 20px;
      border-radius: 8px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Resumen Estratégico del Caso</h1>
    <div class="subtitle">Modelo Rubisel - Evaluación del Terreno Celular</div>
  </div>

  <div class="patient-info">
    <div>
      <div class="name">${patientName}</div>
      <div class="date">Evaluación v${assessment.version} - ${format(new Date(assessment.assessmentDate), "d 'de' MMMM, yyyy", { locale: es })}</div>
    </div>
    <div>
      <span class="status-badge">${statusLabels[assessment.globalStatus] || assessment.globalStatus}</span>
    </div>
  </div>

  <div class="scores-grid">
    <div class="score-item">
      <div class="score-value intox">${assessment.intoxicationConfirmed.toFixed(1)}</div>
      <div class="score-label">Intoxicación</div>
    </div>
    <div class="score-item">
      <div class="score-value malnut">${assessment.malnutritionConfirmed.toFixed(1)}</div>
      <div class="score-label">Desnutrición</div>
    </div>
    <div class="score-item">
      <div class="score-value inact">${assessment.inactivationConfirmed.toFixed(1)}</div>
      <div class="score-label">Inactivación</div>
    </div>
    <div class="score-item">
      <div class="score-value stress">${assessment.stressConfirmed.toFixed(1)}</div>
      <div class="score-label">Estrés</div>
    </div>
    <div class="score-item">
      <div class="score-value" style="color: #059669;">${vitalityLabels[assessment.vitalityConfirmed] || assessment.vitalityConfirmed}</div>
      <div class="score-label">Vitalidad</div>
    </div>
  </div>

  ${strategicSummary ? `
  <div class="section">
    <div class="section-title">1. Estado Global del Terreno</div>
    <div class="section-content">${strategicSummary.globalTerrainStatus}</div>
  </div>

  <div class="section">
    <div class="section-title">2. Análisis por Dominio</div>
    
    <div class="domain-box">
      <div class="domain-title">Dominio Carga (Intoxicación + Estrés)</div>
      <div class="subsection">
        <div class="subsection-title">Intoxicación Física:</div>
        <div class="section-content">${strategicSummary.domainAnalysis.carga.intoxicacion}</div>
      </div>
      <div class="subsection">
        <div class="subsection-title">Estrés (Intoxicación Mental):</div>
        <div class="section-content">${strategicSummary.domainAnalysis.carga.estres}</div>
      </div>
    </div>
    
    <div class="domain-box">
      <div class="domain-title">Dominio Capacidad (Nutrición + Activación)</div>
      <div class="subsection">
        <div class="subsection-title">Nutrición Celular:</div>
        <div class="section-content">${strategicSummary.domainAnalysis.capacidad.nutricion}</div>
      </div>
      <div class="subsection">
        <div class="subsection-title">Activación Celular:</div>
        <div class="section-content">${strategicSummary.domainAnalysis.capacidad.activacion}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">3. Vitalidad</div>
    <div class="section-content">${strategicSummary.vitality}</div>
  </div>

  <div class="priority-box">
    <div class="priority-title">4. Prioridad Terapéutica</div>
    <div class="section-content">${strategicSummary.therapeuticPriority}</div>
  </div>
  ` : '<p>No hay resumen estratégico disponible.</p>'}

  ${includePatientVersion && assessment.patientSummary ? `
  <div class="patient-version">
    <div class="patient-version-title">Versión para el Paciente</div>
    <div class="patient-text">${assessment.patientSummary}</div>
  </div>
  ` : ''}

  <div class="footer">
    <p>Confirmado por: ${assessment.confirmedBy || 'N/D'}</p>
    <p>Fecha de confirmación: ${assessment.confirmedAt ? format(new Date(assessment.confirmedAt), "d/MM/yyyy HH:mm", { locale: es }) : 'N/D'}</p>
    <p style="margin-top: 10px;">Este documento fue generado automáticamente por el Sistema de Expedientes Clínicos</p>
    <p>System Rubisel - Integrative Clinical Model</p>
  </div>
</body>
</html>
  `;

  return html;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string; assessmentId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get assessment and patient data
    const assessment = await prisma.rubiselAssessment.findFirst({
      where: {
        id: params.assessmentId,
        patientId: params.id,
      },
      include: {
        patient: true,
      },
    });

    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }

    const patientName = `${assessment.patient.firstName} ${assessment.patient.lastName}`;
    const includePatientVersion = request.nextUrl.searchParams.get("includePatient") === "true";

    // Generate HTML
    const html = generateSummaryHTML(patientName, assessment, includePatientVersion);

    // Step 1: Create the PDF generation request
    const createResponse = await fetch('https://apps.abacus.ai/api/createConvertHtmlToPdfRequest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        deployment_token: process.env.ABACUSAI_API_KEY,
        html_content: html,
        pdf_options: { 
          format: 'A4',
          margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '20mm' },
          print_background: true,
        },
      }),
    });

    if (!createResponse.ok) {
      const error = await createResponse.json().catch(() => ({ error: 'Failed to create PDF request' }));
      return NextResponse.json({ success: false, error: error.error }, { status: 500 });
    }

    const { request_id } = await createResponse.json();
    if (!request_id) {
      return NextResponse.json({ success: false, error: 'No request ID returned' }, { status: 500 });
    }

    // Step 2: Poll for status until completion
    const maxAttempts = 60; // 1 minute max
    let attempts = 0;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const statusResponse = await fetch('https://apps.abacus.ai/api/getConvertHtmlToPdfStatus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ request_id: request_id, deployment_token: process.env.ABACUSAI_API_KEY }),
      });

      const statusResult = await statusResponse.json();
      const status = statusResult?.status || 'FAILED';
      const result = statusResult?.result || null;

      if (status === 'SUCCESS') {
        if (result && result.result) {
          const pdfBuffer = Buffer.from(result.result, 'base64');
          const filename = `resumen_rubisel_${assessment.patient.lastName}_v${assessment.version}.pdf`;
          return new NextResponse(pdfBuffer, {
            headers: {
              'Content-Type': 'application/pdf',
              'Content-Disposition': `attachment; filename="${filename}"`,
            },
          });
        } else {
          return NextResponse.json({ success: false, error: 'PDF generation completed but no result data' }, { status: 500 });
        }
      } else if (status === 'FAILED') {
        const errorMsg = result?.error || 'PDF generation failed';
        return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
      }
      attempts++;
    }

    return NextResponse.json({ success: false, error: 'PDF generation timed out' }, { status: 500 });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json({ success: false, error: 'Failed to generate PDF' }, { status: 500 });
  }
}
