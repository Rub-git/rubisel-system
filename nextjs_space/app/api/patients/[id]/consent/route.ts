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
    const { patientName, signed } = body;

    const consent = await prisma.consentRecord.upsert({
      where: { patientId: params.id },
      update: {
        patientName,
        signed,
        signedAt: signed ? new Date() : null,
      },
      create: {
        patientId: params.id,
        patientName,
        signed,
        signedAt: signed ? new Date() : null,
      },
    });

    return NextResponse.json({
      ...consent,
      signedAt: consent.signedAt?.toISOString() ?? null,
      createdAt: consent.createdAt.toISOString(),
      updatedAt: consent.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Error saving consent:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
