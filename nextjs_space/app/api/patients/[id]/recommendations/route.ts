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
    const { nutrition, herbs, homeopathy, supplements, alternativeTherapies, additionalRecs } = body;

    const recommendations = await prisma.recommendation.upsert({
      where: { patientId: params.id },
      update: {
        nutrition,
        herbs,
        homeopathy,
        supplements,
        alternativeTherapies,
        additionalRecs,
      },
      create: {
        patientId: params.id,
        nutrition,
        herbs,
        homeopathy,
        supplements,
        alternativeTherapies,
        additionalRecs,
      },
    });

    // Update last visit
    await prisma.patient.update({
      where: { id: params.id },
      data: { lastVisit: new Date() },
    });

    return NextResponse.json({
      ...recommendations,
      createdAt: recommendations.createdAt.toISOString(),
      updatedAt: recommendations.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Error saving recommendations:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
