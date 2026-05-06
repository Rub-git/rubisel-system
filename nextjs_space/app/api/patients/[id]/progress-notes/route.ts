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
    const { title, content } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const note = await prisma.progressNote.create({
      data: {
        patientId: params.id,
        title,
        content,
      },
    });

    // Update last visit
    await prisma.patient.update({
      where: { id: params.id },
      data: { lastVisit: new Date() },
    });

    return NextResponse.json({
      ...note,
      date: note.date.toISOString(),
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error("Error creating progress note:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
