import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireUser();

    // Get counts
    const [
      countryVisits,
      totalCountries,
      stateVisits,
      totalStates,
    ] = await Promise.all([
      prisma.visit.findMany({
        where: { userId: user.id, entityType: "country" },
      }),
      prisma.country.count(),
      prisma.visit.findMany({
        where: { userId: user.id, entityType: "state" },
      }),
      prisma.state.count(),
    ]);

    const countriesVisited = countryVisits.length;
    const statesVisited = stateVisits.length;

    // Recent activity: last 10 visits and places combined, ordered by createdAt
    const [recentVisits, recentPlaces] = await Promise.all([
      prisma.visit.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.place.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          city: {
            include: {
              country: true,
            },
          },
        },
      }),
    ]);

    // Merge and sort recent activity
    const recentActivity = [
      ...recentVisits.map((v) => ({
        type: "visit" as const,
        id: v.id,
        entityType: v.entityType,
        entityId: v.entityId,
        createdAt: v.createdAt,
      })),
      ...recentPlaces.map((p) => ({
        type: "place" as const,
        id: p.id,
        name: p.name,
        category: p.category,
        cityName: p.city.name,
        countryName: p.city.country.name,
        createdAt: p.createdAt,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 10);

    // For each visited country: major cities visited vs total major cities
    const visitedCountryDetails = await Promise.all(
      countryVisits.map(async (cv) => {
        const country = await prisma.country.findUnique({
          where: { id: cv.entityId },
        });

        // Get total major cities for this country
        const totalMajorCities = await prisma.majorCity.count({
          where: { entityType: "country", countryId: cv.entityId },
        });

        // Get major city names for this country
        const majorCities = await prisma.majorCity.findMany({
          where: { entityType: "country", countryId: cv.entityId },
          select: { cityName: true },
        });

        const majorCityNames = majorCities.map((mc) => mc.cityName);

        // Find cities the user visited that match major city names in this country
        const citiesInCountry = await prisma.city.findMany({
          where: {
            countryId: cv.entityId,
            name: { in: majorCityNames },
          },
          select: { id: true },
        });

        const cityIdsInCountry = citiesInCountry.map((c) => c.id);

        const majorCitiesVisited =
          cityIdsInCountry.length > 0
            ? await prisma.visit.count({
                where: {
                  userId: user.id,
                  entityType: "city",
                  entityId: { in: cityIdsInCountry },
                },
              })
            : 0;

        return {
          countryId: cv.entityId,
          countryName: country?.name ?? "Unknown",
          majorCitiesVisited,
          totalMajorCities,
        };
      })
    );

    // For each visited state: major cities visited vs total major cities
    const visitedStateDetails = await Promise.all(
      stateVisits.map(async (sv) => {
        const state = await prisma.state.findUnique({
          where: { id: sv.entityId },
        });

        const totalMajorCities = await prisma.majorCity.count({
          where: { entityType: "state", stateId: sv.entityId },
        });

        const majorCities = await prisma.majorCity.findMany({
          where: { entityType: "state", stateId: sv.entityId },
          select: { cityName: true },
        });

        const majorCityNames = majorCities.map((mc) => mc.cityName);

        const citiesInState = await prisma.city.findMany({
          where: {
            stateId: sv.entityId,
            name: { in: majorCityNames },
          },
          select: { id: true },
        });

        const cityIdsInState = citiesInState.map((c) => c.id);

        const majorCitiesVisited =
          cityIdsInState.length > 0
            ? await prisma.visit.count({
                where: {
                  userId: user.id,
                  entityType: "city",
                  entityId: { in: cityIdsInState },
                },
              })
            : 0;

        return {
          stateId: sv.entityId,
          stateName: state?.name ?? "Unknown",
          majorCitiesVisited,
          totalMajorCities,
        };
      })
    );

    return NextResponse.json({
      countriesVisited,
      totalCountries,
      statesVisited,
      totalStates,
      recentActivity,
      visitedCountryDetails,
      visitedStateDetails,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
