import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { updatePlaceSchema } from "@/lib/validations";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const place = await prisma.place.findUnique({
      where: { id },
      include: {
        city: {
          include: {
            country: true,
          },
        },
        trip: true,
      },
    });

    if (!place) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    if (place.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(place);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to fetch place" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const place = await prisma.place.findUnique({ where: { id } });

    if (!place) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    if (place.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updatePlaceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      cityId,
      tripId,
      name,
      category,
      visitedOn,
      recommendation,
      notes,
      tags,
    } = parsed.data;

    const updatedPlace = await prisma.place.update({
      where: { id },
      data: {
        ...(cityId !== undefined && { cityId }),
        ...(tripId !== undefined && { tripId: tripId || null }),
        ...(name !== undefined && { name }),
        ...(category !== undefined && { category }),
        ...(visitedOn !== undefined && {
          visitedOn: visitedOn ? new Date(visitedOn) : null,
        }),
        ...(recommendation !== undefined && { recommendation }),
        ...(notes !== undefined && { notes }),
        ...(tags !== undefined && {
          tags: tags ? JSON.stringify(tags) : null,
        }),
      },
      include: {
        city: {
          include: {
            country: true,
          },
        },
        trip: true,
      },
    });

    return NextResponse.json(updatedPlace);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to update place" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const place = await prisma.place.findUnique({ where: { id } });

    if (!place) {
      return NextResponse.json({ error: "Place not found" }, { status: 404 });
    }

    if (place.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.place.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to delete place" },
      { status: 500 }
    );
  }
}
