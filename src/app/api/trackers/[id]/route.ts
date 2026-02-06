import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const tracker = await prisma.tracker.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { name: "asc" },
        },
      },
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

    return NextResponse.json(tracker);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to fetch tracker" },
      { status: 500 }
    );
  }
}
