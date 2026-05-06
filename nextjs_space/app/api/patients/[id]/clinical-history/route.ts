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
    const { demographics, history } = body;

    // Update patient demographics
    await prisma.patient.update({
      where: { id: params.id },
      data: {
        firstName: demographics?.firstName ?? undefined,
        lastName: demographics?.lastName ?? undefined,
        dateOfBirth: demographics?.dateOfBirth ? new Date(demographics.dateOfBirth) : undefined,
        gender: demographics?.gender ?? undefined,
        email: demographics?.email ?? undefined,
        phone: demographics?.phone ?? undefined,
        address: demographics?.address ?? undefined,
        city: demographics?.city ?? undefined,
        state: demographics?.state ?? undefined,
        zipCode: demographics?.zipCode ?? undefined,
        emergencyName: demographics?.emergencyName ?? undefined,
        emergencyPhone: demographics?.emergencyPhone ?? undefined,
        emergencyRelation: demographics?.emergencyRelation ?? undefined,
        lastVisit: new Date(),
      },
    });

    // Upsert clinical history
    const clinicalHistory = await prisma.clinicalHistory.upsert({
      where: { patientId: params.id },
      update: {
        familyHistory: history?.familyHistory ?? undefined,
        personalHistory: history?.personalHistory ?? undefined,
        currentIllness: history?.currentIllness ?? undefined,
        chiefComplaint: history?.chiefComplaint ?? undefined,
        vitalSigns: history?.vitalSigns ?? undefined,
        physicalInspection: history?.physicalInspection ?? undefined,
      },
      create: {
        patientId: params.id,
        familyHistory: history?.familyHistory ?? "",
        personalHistory: history?.personalHistory ?? "",
        currentIllness: history?.currentIllness ?? "",
        chiefComplaint: history?.chiefComplaint ?? "",
        vitalSigns: history?.vitalSigns ?? "",
        physicalInspection: history?.physicalInspection ?? "",
      },
    });

    return NextResponse.json({
      ...clinicalHistory,
      createdAt: clinicalHistory.createdAt.toISOString(),
      updatedAt: clinicalHistory.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Error saving clinical history:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
