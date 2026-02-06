import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createVisitSchema } from "@/lib/validations";

export async function GET() {
  try {
    const user = await requireUser();

    const visits = await prisma.visit.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(visits);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to fetch visits" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();

    const body = await request.json();
    const parsed = createVisitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { entityType, entityId, dateFirstVisited, notes } = parsed.data;

    const visit = await prisma.visit.upsert({
      where: {
        userId_entityType_entityId: {
          userId: user.id,
          entityType,
          entityId,
        },
      },
      create: {
        userId: user.id,
        entityType,
        entityId,
        dateFirstVisited: dateFirstVisited
          ? new Date(dateFirstVisited)
          : new Date(),
        dateLastVisited: new Date(),
        notes,
      },
      update: {
        dateLastVisited: new Date(),
        ...(notes !== undefined && { notes }),
      },
    });

    return NextResponse.json(visit, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to create visit" },
      { status: 500 }
    );
  }
}
