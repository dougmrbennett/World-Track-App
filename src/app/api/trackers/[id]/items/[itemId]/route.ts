import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updateTrackerItemSchema } from "@/lib/validations";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const user = await requireUser();
    const { id, itemId } = await params;

    // Verify the tracker belongs to the user
    const tracker = await prisma.tracker.findUnique({
      where: { id },
    });

    if (!tracker) {
      return NextResponse.json(
        { error: "Tracker not found" },
        { status: 404 }
      );
    }

    if (tracker.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Verify the item belongs to this tracker
    const item = await prisma.trackerItem.findUnique({
      where: { id: itemId },
    });

    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    if (item.trackerId !== id) {
      return NextResponse.json(
        { error: "Item does not belong to this tracker" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const parsed = updateTrackerItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { visited, visitedOn, notes } = parsed.data;

    const updatedItem = await prisma.trackerItem.update({
      where: { id: itemId },
      data: {
        ...(visited !== undefined && { visited }),
        ...(visitedOn !== undefined && {
          visitedOn: visitedOn ? new Date(visitedOn) : null,
        }),
        ...(notes !== undefined && { notes }),
      },
    });

    return NextResponse.json(updatedItem);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to update tracker item" },
      { status: 500 }
    );
  }
}
