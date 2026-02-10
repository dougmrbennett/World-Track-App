import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";

export default async function TripsPage() {
  const user = await requireUser();

  const trips = await prisma.trip.findMany({
    where: { userId: user.id },
    include: {
      tripCountries: true,
      tripCities: true,
      places: true,
    },
    orderBy: { startDate: "desc" },
  });

  function formatDate(date: Date | null): string {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function formatDateRange(
    start: Date | null,
    end: Date | null
  ): string {
    if (!start && !end) return "No dates set";
    if (start && !end) return `From ${formatDate(start)}`;
    if (!start && end) return `Until ${formatDate(end)}`;
    return `${formatDate(start)} - ${formatDate(end)}`;
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Trips</h1>
          <p className="mt-1 text-sm text-gray-500">
            {trips.length} {trips.length === 1 ? "trip" : "trips"} total
          </p>
        </div>
        <Link
          href="/trips/new"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        >
          + New Trip
        </Link>
      </div>

      {trips.length === 0 ? (
        <EmptyState
          title="No trips yet"
          description="Start planning your next adventure by creating your first trip."
          action={
            <Link
              href="/trips/new"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Create Your First Trip
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <Link key={trip.id} href={`/trips/${trip.id}`}>
              <Card className="p-5 hover:shadow-md transition-shadow h-full">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {trip.name}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {formatDateRange(trip.startDate, trip.endDate)}
                </p>

                {trip.notes && (
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                    {trip.notes}
                  </p>
                )}

                <div className="mt-4 flex items-center gap-4 text-xs text-gray-400">
                  {trip.tripCountries.length > 0 && (
                    <span>
                      {trip.tripCountries.length}{" "}
                      {trip.tripCountries.length === 1
                        ? "country"
                        : "countries"}
                    </span>
                  )}
                  {trip.tripCities.length > 0 && (
                    <span>
                      {trip.tripCities.length}{" "}
                      {trip.tripCities.length === 1 ? "city" : "cities"}
                    </span>
                  )}
                  {trip.places.length > 0 && (
                    <span>
                      {trip.places.length}{" "}
                      {trip.places.length === 1 ? "place" : "places"}
                    </span>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
