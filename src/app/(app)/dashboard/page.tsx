import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import StatsGrid from "@/components/dashboard/StatsGrid";
import RecentActivity from "@/components/dashboard/RecentActivity";
import ProgressBar from "@/components/ui/ProgressBar";
import Card from "@/components/ui/Card";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  // Counts
  const [
    countryVisits,
    stateVisits,
    cityVisits,
    totalCountries,
    totalStates,
    placesCount,
    tripsCount,
  ] = await Promise.all([
    prisma.visit.count({ where: { userId, entityType: "country" } }),
    prisma.visit.count({ where: { userId, entityType: "state" } }),
    prisma.visit.count({ where: { userId, entityType: "city" } }),
    prisma.country.count(),
    prisma.state.count(),
    prisma.place.count({ where: { userId } }),
    prisma.trip.count({ where: { userId } }),
  ]);

  // Recent visits (last 10)
  const recentVisits = await prisma.visit.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  // Recent places (last 10)
  const recentPlaces = await prisma.place.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { city: { include: { country: true } } },
  });

  // Resolve visit entity names
  const visitActivities = await Promise.all(
    recentVisits.map(async (visit) => {
      let label = "Unknown";
      let sublabel: string | undefined;

      if (visit.entityType === "country") {
        const country = await prisma.country.findUnique({
          where: { id: visit.entityId },
        });
        label = country?.name ?? "Unknown country";
        sublabel = "Country visited";
      } else if (visit.entityType === "state") {
        const state = await prisma.state.findUnique({
          where: { id: visit.entityId },
          include: { country: true },
        });
        label = state?.name ?? "Unknown state";
        sublabel = state?.country?.name;
      } else if (visit.entityType === "city") {
        const city = await prisma.city.findUnique({
          where: { id: visit.entityId },
          include: { country: true, state: true },
        });
        label = city?.name ?? "Unknown city";
        sublabel = [city?.state?.name, city?.country?.name]
          .filter(Boolean)
          .join(", ");
      }

      return {
        id: visit.id,
        type: "visit" as const,
        label,
        sublabel,
        category: visit.entityType,
        createdAt: visit.createdAt.toISOString(),
      };
    })
  );

  const placeActivities = recentPlaces.map((place) => ({
    id: place.id,
    type: "place" as const,
    label: place.name,
    sublabel: [place.city.name, place.city.country.name]
      .filter(Boolean)
      .join(", "),
    category: place.category,
    createdAt: place.createdAt.toISOString(),
  }));

  // Merge and sort by createdAt, take 10
  const allActivities = [...visitActivities, ...placeActivities]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 10);

  // Trackers with progress
  const trackers = await prisma.tracker.findMany({
    where: { userId },
    include: {
      items: { select: { id: true, visited: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Country major cities progress (for visited countries)
  const visitedCountryIds = (
    await prisma.visit.findMany({
      where: { userId, entityType: "country" },
      select: { entityId: true },
    })
  ).map((v) => v.entityId);

  const countryMajorCityData = await prisma.country.findMany({
    where: {
      id: { in: visitedCountryIds },
      majorCities: { some: {} },
    },
    select: {
      id: true,
      name: true,
      majorCities: { select: { cityName: true } },
    },
  });

  // Get city visits to determine which major cities have been visited
  const visitedCityVisits = await prisma.visit.findMany({
    where: { userId, entityType: "city" },
    select: { entityId: true },
  });
  const visitedCityIds = new Set(visitedCityVisits.map((v) => v.entityId));

  // For each country with major cities, check which have been visited
  const countryProgress = await Promise.all(
    countryMajorCityData.map(async (country) => {
      const majorCityNames = country.majorCities.map((mc) => mc.cityName);
      // Find cities in this country that match major city names and are visited
      const citiesInCountry = await prisma.city.findMany({
        where: {
          countryId: country.id,
          name: { in: majorCityNames },
        },
        select: { id: true, name: true },
      });
      const visitedCount = citiesInCountry.filter((c) =>
        visitedCityIds.has(c.id)
      ).length;

      return {
        id: country.id,
        name: country.name,
        visited: visitedCount,
        total: majorCityNames.length,
      };
    })
  );

  const stats = [
    {
      label: "Countries",
      value: countryVisits,
      total: totalCountries,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      label: "States",
      value: stateVisits,
      total: totalStates,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
          />
        </svg>
      ),
    },
    {
      label: "Cities",
      value: cityVisits,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
    },
    {
      label: "Places",
      value: placesCount,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Your travel progress at a glance
          </p>
        </div>
        <DashboardClient />
      </div>

      <StatsGrid stats={stats} />

      {/* Country Major Cities Progress */}
      {countryProgress.length > 0 && (
        <Card className="mt-8 p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">
            Country Progress - Major Cities
          </h3>
          <div className="space-y-4">
            {countryProgress.map((cp) => (
              <ProgressBar
                key={cp.id}
                label={cp.name}
                value={cp.visited}
                max={cp.total}
              />
            ))}
          </div>
        </Card>
      )}

      {/* Trackers Summary */}
      {trackers.length > 0 && (
        <Card className="mt-8 p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">
            Trackers
          </h3>
          <div className="space-y-4">
            {trackers.map((tracker) => {
              const completed = tracker.items.filter((i) => i.visited).length;
              return (
                <ProgressBar
                  key={tracker.id}
                  label={tracker.name}
                  value={completed}
                  max={tracker.items.length}
                  colorClass="bg-green-500"
                />
              );
            })}
          </div>
        </Card>
      )}

      <div className="mt-8">
        <RecentActivity items={allActivities} />
      </div>
    </div>
  );
}
