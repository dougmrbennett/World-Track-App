import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireUser();

    const [visits, trips, places, trackers] = await Promise.all([
      prisma.visit.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      }),
      prisma.trip.findMany({
        where: { userId: user.id },
        include: {
          tripCountries: true,
          tripCities: true,
          places: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.place.findMany({
        where: { userId: user.id },
        include: {
          city: {
            include: {
              country: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.tracker.findMany({
        where: { userId: user.id },
        include: {
          items: true,
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const exportData = {
      schemaVersion: "1.0",
      exportedAt: new Date().toISOString(),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      visits,
      trips,
      places,
      trackers,
    };

    return NextResponse.json(exportData);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 }
    );
  }
}
