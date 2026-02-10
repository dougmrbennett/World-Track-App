import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import TripDetailClient from "./TripDetailClient";

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      tripCountries: true,
      tripCities: true,
      places: {
        include: {
          city: {
            include: {
              country: true,
            },
          },
        },
      },
    },
  });

  if (!trip || trip.userId !== user.id) {
    notFound();
  }

  // Resolve country and city names
  const countryIds = trip.tripCountries.map((tc) => tc.countryId);
  const cityIds = trip.tripCities.map((tc) => tc.cityId);

  const [countries, cities] = await Promise.all([
    countryIds.length > 0
      ? prisma.country.findMany({ where: { id: { in: countryIds } } })
      : [],
    cityIds.length > 0
      ? prisma.city.findMany({
          where: { id: { in: cityIds } },
          include: { country: true },
        })
      : [],
  ]);

  function formatDate(date: Date | null): string {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  const recommendationVariant = (rec: string) => {
    switch (rec) {
      case "recommended":
      case "must_visit":
        return "success" as const;
      case "not_recommended":
      case "skip":
        return "danger" as const;
      default:
        return "default" as const;
    }
  };

  const recommendationLabel = (rec: string) => {
    switch (rec) {
      case "must_visit":
        return "Must Visit";
      case "recommended":
        return "Recommended";
      case "not_recommended":
        return "Not Recommended";
      case "skip":
        return "Skip";
      default:
        return "Neutral";
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link
          href="/trips"
          className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
        >
          &larr; Back to Trips
        </Link>
      </div>

      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{trip.name}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {trip.startDate || trip.endDate
              ? `${formatDate(trip.startDate)}${trip.endDate ? ` - ${formatDate(trip.endDate)}` : ""}`
              : "No dates set"}
          </p>
        </div>
        <TripDetailClient
          tripId={trip.id}
          trip={{
            id: trip.id,
            name: trip.name,
            startDate: trip.startDate?.toISOString() ?? null,
            endDate: trip.endDate?.toISOString() ?? null,
            notes: trip.notes,
          }}
        />
      </div>

      {trip.notes && (
        <Card className="mb-6 p-5">
          <h2 className="mb-2 text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Notes
          </h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {trip.notes}
          </p>
        </Card>
      )}

      {/* Countries */}
      {countries.length > 0 && (
        <Card className="mb-6 p-5">
          <h2 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Countries ({countries.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {countries.map((country) => (
              <Link
                key={country.id}
                href={`/countries/${country.id}`}
                className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                {country.name}
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* Cities */}
      {cities.length > 0 && (
        <Card className="mb-6 p-5">
          <h2 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Cities ({cities.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {cities.map((city) => (
              <Link
                key={city.id}
                href={`/cities/${city.id}`}
                className="inline-flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                {city.name}
                <span className="ml-1.5 text-xs text-gray-400">
                  {city.country.name}
                </span>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* Places */}
      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wider">
          Places ({trip.places.length})
        </h2>
        {trip.places.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-400">
            No places added to this trip yet.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {trip.places.map((place) => (
              <div key={place.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{place.name}</p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {place.city.name}, {place.city.country.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {place.category && (
                      <Badge>{place.category}</Badge>
                    )}
                    <Badge variant={recommendationVariant(place.recommendation)}>
                      {recommendationLabel(place.recommendation)}
                    </Badge>
                  </div>
                </div>
                {place.notes && (
                  <p className="mt-1.5 text-sm text-gray-600">
                    {place.notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
