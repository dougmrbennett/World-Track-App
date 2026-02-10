import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import EmptyState from "@/components/ui/EmptyState";
import CountryClient from "./CountryClient";

export default async function CountryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const country = await prisma.country.findUnique({
    where: { id },
    include: {
      states: { orderBy: { name: "asc" } },
      cities: {
        orderBy: { name: "asc" },
        include: { state: true },
      },
      majorCities: true,
    },
  });

  if (!country) notFound();

  // User visits for this country scope
  const [countryVisit, stateVisits, cityVisits, places, tripCountries, shareLinks] =
    await Promise.all([
      prisma.visit.findFirst({
        where: { userId, entityType: "country", entityId: id },
      }),
      prisma.visit.findMany({
        where: {
          userId,
          entityType: "state",
          entityId: { in: country.states.map((s) => s.id) },
        },
      }),
      prisma.visit.findMany({
        where: {
          userId,
          entityType: "city",
          entityId: { in: country.cities.map((c) => c.id) },
        },
      }),
      prisma.place.findMany({
        where: {
          userId,
          city: { countryId: id },
        },
        include: { city: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.tripCountry.findMany({
        where: { countryId: id },
        include: {
          trip: {
            include: { user: { select: { id: true } } },
          },
        },
      }),
      prisma.shareLink.findMany({
        where: { userId, scopeType: "country", scopeId: id },
        select: { id: true, token: true, revokedAt: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const isVisited = !!countryVisit;
  const visitedStateIds = new Set(stateVisits.map((v) => v.entityId));
  const visitedCityIds = new Set(cityVisits.map((v) => v.entityId));

  // Major cities progress
  const majorCityNames = country.majorCities.map((mc) => mc.cityName);
  const matchingCities = country.cities.filter((c) =>
    majorCityNames.includes(c.name)
  );
  const visitedMajorCities = matchingCities.filter((c) =>
    visitedCityIds.has(c.id)
  );

  // User's trips to this country
  const userTrips = tripCountries
    .filter((tc) => tc.trip.user.id === userId)
    .map((tc) => tc.trip);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/countries"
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
          Back to Countries
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h1 className="text-3xl font-bold text-gray-900">{country.name}</h1>
          <span className="text-lg text-gray-400">{country.isoCode}</span>
          {isVisited && <Badge variant="success">Visited</Badge>}
        </div>
        {country.region && (
          <p className="text-gray-500 mt-1">{country.region}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* Major Cities Progress */}
          {country.majorCities.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Major Cities Progress
              </h2>
              <ProgressBar
                label="Major cities visited"
                value={visitedMajorCities.length}
                max={country.majorCities.length}
              />
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {country.majorCities.map((mc) => {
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

          {/* States */}
          {country.states.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                States / Regions
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                {visitedStateIds.size} of {country.states.length} visited
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {country.states.map((state) => {
                  const visited = visitedStateIds.has(state.id);
                  return (
                    <Link
                      key={state.id}
                      href={`/states/${state.id}`}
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
                      <span className="truncate">{state.name}</span>
                    </Link>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Cities */}
          {country.cities.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">
                Cities
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                {visitedCityIds.size} of {country.cities.length} visited
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {country.cities.map((city) => {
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
                      <div className="min-w-0">
                        <span className="truncate block">{city.name}</span>
                        {city.state && (
                          <span className="text-xs text-gray-400 truncate block">
                            {city.state.name}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          )}

          {/* Places */}
          {places.length > 0 ? (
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
          ) : (
            country.cities.length === 0 &&
            country.states.length === 0 && (
              <EmptyState
                title="No details yet"
                description="Visit this country and add cities and places to see them here."
              />
            )
          )}

          {/* Trips */}
          {userTrips.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Trips
              </h2>
              <div className="space-y-3">
                {userTrips.map((trip) => (
                  <Link
                    key={trip.id}
                    href={`/trips/${trip.id}`}
                    className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {trip.name}
                      </p>
                      {trip.startDate && (
                        <p className="text-xs text-gray-500">
                          {new Date(trip.startDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                          {trip.endDate &&
                            ` - ${new Date(trip.endDate).toLocaleDateString(
                              "en-US",
                              { month: "short", day: "numeric", year: "numeric" }
                            )}`}
                        </p>
                      )}
                    </div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <CountryClient
            countryId={country.id}
            isVisited={isVisited}
            existingShareLinks={shareLinks.map((sl) => ({
              id: sl.id,
              token: sl.token,
              revokedAt: sl.revokedAt?.toISOString() ?? null,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
