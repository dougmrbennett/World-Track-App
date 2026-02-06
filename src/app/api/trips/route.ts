import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createTripSchema } from "@/lib/validations";

export async function GET() {
  try {
    const user = await requireUser();

    const trips = await prisma.trip.findMany({
      where: { userId: user.id },
      include: {
        tripCountries: true,
        tripCities: true,
        places: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(trips);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to fetch trips" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();

    const body = await request.json();
    const parsed = createTripSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, startDate, endDate, notes, countryIds, cityIds } =
      parsed.data;

    const trip = await prisma.trip.create({
      data: {
        userId: user.id,
        name,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        notes,
      },
    });

    // Create TripCountry records if countryIds provided
    if (countryIds && countryIds.length > 0) {
      await prisma.tripCountry.createMany({
        data: countryIds.map((countryId) => ({
          tripId: trip.id,
          countryId,
        })),
      });
    }

    // Create TripCity records if cityIds provided
    if (cityIds && cityIds.length > 0) {
      await prisma.tripCity.createMany({
        data: cityIds.map((cityId) => ({
          tripId: trip.id,
          cityId,
        })),
      });
    }

    // Fetch the complete trip with relations
    const fullTrip = await prisma.trip.findUnique({
      where: { id: trip.id },
      include: {
        tripCountries: true,
        tripCities: true,
        places: true,
      },
    });

    return NextResponse.json(fullTrip, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to create trip" },
      { status: 500 }
    );
  }
}
