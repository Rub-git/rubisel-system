import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { responses } = body;

    // Check if any responses have content
    const answeredCount = Object.values(responses ?? {}).filter(
      (v) => (v as string)?.trim?.() !== ""
    ).length;

    const questionnaire = await prisma.questionnaireResponse.upsert({
      where: { patientId: params.id },
      update: {
        responses: responses ?? {},
        completed: answeredCount === 23,
      },
      create: {
        patientId: params.id,
        responses: responses ?? {},
        completed: answeredCount === 23,
      },
    });

    // Update last visit
    await prisma.patient.update({
      where: { id: params.id },
      data: { lastVisit: new Date() },
    });

    return NextResponse.json({
      ...questionnaire,
      createdAt: questionnaire.createdAt.toISOString(),
      updatedAt: questionnaire.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Error saving questionnaire:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
