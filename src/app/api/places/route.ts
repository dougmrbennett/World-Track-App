import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createPlaceSchema } from "@/lib/validations";

export async function GET() {
  try {
    const user = await requireUser();

    const places = await prisma.place.findMany({
      where: { userId: user.id },
      include: {
        city: {
          include: {
            country: true,
          },
        },
        trip: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(places);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to fetch places" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();

    const body = await request.json();
    const parsed = createPlaceSchema.safeParse(body);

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

    // Verify the city exists and get its countryId
    const city = await prisma.city.findUnique({
      where: { id: cityId },
    });

    if (!city) {
      return NextResponse.json({ error: "City not found" }, { status: 404 });
    }

    // Automatically create a city Visit if one doesn't exist
    await prisma.visit.upsert({
      where: {
        userId_entityType_entityId: {
          userId: user.id,
          entityType: "city",
          entityId: cityId,
        },
      },
      create: {
        userId: user.id,
        entityType: "city",
        entityId: cityId,
        dateFirstVisited: visitedOn ? new Date(visitedOn) : new Date(),
        dateLastVisited: new Date(),
      },
      update: {
        dateLastVisited: new Date(),
      },
    });

    // Automatically create a country Visit if one doesn't exist
    await prisma.visit.upsert({
      where: {
        userId_entityType_entityId: {
          userId: user.id,
          entityType: "country",
          entityId: city.countryId,
        },
      },
      create: {
        userId: user.id,
        entityType: "country",
        entityId: city.countryId,
        dateFirstVisited: visitedOn ? new Date(visitedOn) : new Date(),
        dateLastVisited: new Date(),
      },
      update: {
        dateLastVisited: new Date(),
      },
    });

    const place = await prisma.place.create({
      data: {
        userId: user.id,
        cityId,
        tripId: tripId || null,
        name,
        category,
        visitedOn: visitedOn ? new Date(visitedOn) : null,
        recommendation,
        notes,
        tags: tags ? JSON.stringify(tags) : null,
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

    return NextResponse.json(place, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to create place" },
      { status: 500 }
    );
  }
}
