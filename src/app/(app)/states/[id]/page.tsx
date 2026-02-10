import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import EmptyState from "@/components/ui/EmptyState";

export default async function StateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const state = await prisma.state.findUnique({
    where: { id },
    include: {
      country: true,
      cities: { orderBy: { name: "asc" } },
      majorCities: true,
    },
  });

  if (!state) notFound();

  const [stateVisit, cityVisits, places] = await Promise.all([
    prisma.visit.findFirst({
      where: { userId, entityType: "state", entityId: id },
    }),
    prisma.visit.findMany({
      where: {
        userId,
        entityType: "city",
        entityId: { in: state.cities.map((c) => c.id) },
      },
    }),
    prisma.place.findMany({
      where: {
        userId,
        city: { stateId: id },
      },
      include: { city: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const isVisited = !!stateVisit;
  const visitedCityIds = new Set(cityVisits.map((v) => v.entityId));

  // Major cities progress
  const majorCityNames = state.majorCities.map((mc) => mc.cityName);
  const matchingCities = state.cities.filter((c) =>
    majorCityNames.includes(c.name)
  );
  const visitedMajorCities = matchingCities.filter((c) =>
    visitedCityIds.has(c.id)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href={`/countries/${state.countryId}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to {state.country.name}
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h1 className="text-3xl font-bold text-gray-900">{state.name}</h1>
          <span className="text-lg text-gray-400">{state.code}</span>
          {isVisited && <Badge variant="success">Visited</Badge>}
        </div>
        <p className="text-gray-500 mt-1">{state.country.name}</p>
      </div>

      <div className="space-y-8">
        {/* Major Cities Progress */}
        {state.majorCities.length > 0 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Major Cities Progress
            </h2>
            <ProgressBar
              label="Major cities visited"
              value={visitedMajorCities.length}
              max={state.majorCities.length}
            />
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {state.majorCities.map((mc) => {
                const matchCity = matchingCities.find(
                  (c) => c.name === mc.cityName
                );
                const visited = matchCity
                  ? visitedCityIds.has(matchCity.id)
                  : false;
                return (
                  <div
                    key={mc.id}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                      visited
                        ? "bg-green-50 text-green-800"
                        : "bg-gray-50 text-gray-600"
                    }`}
                  >
                    {visited ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 text-green-500"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                    )}
                    {mc.cityName}
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Cities */}
        {state.cities.length > 0 ? (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Cities
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              {visitedCityIds.size} of {state.cities.length} visited
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {state.cities.map((city) => {
                const visited = visitedCityIds.has(city.id);
                return (
                  <Link
                    key={city.id}
                    href={`/cities/${city.id}`}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors hover:shadow-sm ${
                      visited
                        ? "border-green-200 bg-green-50/50 text-green-800"
                        : "border-gray-100 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {visited ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 flex-shrink-0 text-green-500"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      <div className="h-4 w-4 flex-shrink-0 rounded-full border-2 border-gray-300" />
                    )}
                    <span className="truncate">{city.name}</span>
                  </Link>
                );
              })}
            </div>
          </Card>
        ) : (
          <EmptyState
            title="No cities yet"
            description="No cities have been added for this state."
          />
        )}

        {/* Places */}
        {places.length > 0 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Places
            </h2>
            <div className="space-y-3">
              {places.map((place) => (
                <div
                  key={place.id}
                  className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {place.name}
                    </p>
                    <p className="text-xs text-gray-500">{place.city.name}</p>
                  </div>
                  <Badge>{place.category}</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
