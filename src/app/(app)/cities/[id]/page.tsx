import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import CityClient from "./CityClient";

export default async function CityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const city = await prisma.city.findUnique({
    where: { id },
    include: {
      country: true,
      state: true,
    },
  });

  if (!city) notFound();

  const [cityVisit, places, tripCities, shareLinks] = await Promise.all([
    prisma.visit.findFirst({
      where: { userId, entityType: "city", entityId: id },
    }),
    prisma.place.findMany({
      where: { userId, cityId: id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.tripCity.findMany({
      where: { cityId: id },
      include: {
        trip: {
          include: { user: { select: { id: true } } },
        },
      },
    }),
    prisma.shareLink.findMany({
      where: { userId, scopeType: "city", scopeId: id },
      select: { id: true, token: true, revokedAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const isVisited = !!cityVisit;

  // User's trips to this city
  const userTrips = tripCities
    .filter((tc) => tc.trip.user.id === userId)
    .map((tc) => tc.trip);

  // Group places by category
  const placesByCategory: Record<string, typeof places> = {};
  for (const place of places) {
    if (!placesByCategory[place.category]) {
      placesByCategory[place.category] = [];
    }
    placesByCategory[place.category].push(place);
  }
  const sortedCategories = Object.keys(placesByCategory).sort();

  // Breadcrumb parts
  const breadcrumbParts: { label: string; href: string }[] = [
    { label: city.country.name, href: `/countries/${city.countryId}` },
  ];
  if (city.state) {
    breadcrumbParts.push({
      label: city.state.name,
      href: `/states/${city.stateId}`,
    });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <nav className="mb-4 flex items-center gap-1 text-sm text-gray-500">
          {breadcrumbParts.map((part, i) => (
            <span key={part.href} className="flex items-center gap-1">
              {i > 0 && <span>/</span>}
              <Link
                href={part.href}
                className="hover:text-gray-700 transition-colors"
              >
                {part.label}
              </Link>
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-gray-900">{city.name}</h1>
          {isVisited && <Badge variant="success">Visited</Badge>}
        </div>
        <p className="text-gray-500 mt-1">
          {[city.state?.name, city.country.name].filter(Boolean).join(", ")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
          {/* Places by category */}
          {sortedCategories.length > 0 ? (
            sortedCategories.map((category) => (
              <Card key={category} className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {category}
                  </h2>
                  <Badge>{placesByCategory[category].length}</Badge>
                </div>
                <div className="space-y-3">
                  {placesByCategory[category].map((place) => (
                    <div
                      key={place.id}
                      className="rounded-lg border border-gray-100 px-4 py-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">
                          {place.name}
                        </p>
                        <Badge
                          variant={
                            place.recommendation === "recommended"
                              ? "success"
                              : place.recommendation === "not_recommended"
                                ? "danger"
                                : "default"
                          }
                        >
                          {place.recommendation === "recommended"
                            ? "Recommended"
                            : place.recommendation === "not_recommended"
                              ? "Not Recommended"
                              : "Neutral"}
                        </Badge>
                      </div>
                      {place.notes && (
                        <p className="mt-1 text-xs text-gray-500">
                          {place.notes}
                        </p>
                      )}
                      {place.visitedOn && (
                        <p className="mt-1 text-xs text-gray-400">
                          Visited{" "}
                          {new Date(place.visitedOn).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            }
                          )}
                        </p>
                      )}
                      {place.tags && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {place.tags.split(",").map((tag) => (
                            <span
                              key={tag}
                              className="inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
                            >
                              {tag.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            ))
          ) : (
            <EmptyState
              title="No places yet"
              description="Add restaurants, attractions, and other places you visited in this city."
            />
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
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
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
          <CityClient
            cityId={city.id}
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
