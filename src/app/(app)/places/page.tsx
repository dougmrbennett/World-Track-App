import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";

export default async function PlacesPage() {
  const user = await requireUser();

  const places = await prisma.place.findMany({
    where: { userId: user.id },
    include: {
      city: {
        include: {
          country: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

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

  function formatDate(date: Date | null): string {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Places</h1>
        <p className="mt-1 text-sm text-gray-500">
          {places.length} {places.length === 1 ? "place" : "places"} saved
        </p>
      </div>

      {places.length === 0 ? (
        <EmptyState
          title="No places yet"
          description="Start logging your favorite spots -- restaurants, landmarks, cafes, and more."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((place) => (
            <Link key={place.id} href={`/cities/${place.city.id}`}>
              <Card className="p-5 hover:shadow-md transition-shadow h-full">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {place.name}
                  </h3>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  {place.city.name}, {place.city.country.name}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {place.category && (
                    <Badge>{place.category}</Badge>
                  )}
                  <Badge variant={recommendationVariant(place.recommendation)}>
                    {recommendationLabel(place.recommendation)}
                  </Badge>
                </div>

                {place.notes && (
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                    {place.notes}
                  </p>
                )}

                <div className="mt-3 flex items-center gap-3 text-xs text-gray-400">
                  {place.visitedOn && (
                    <span>Visited {formatDate(place.visitedOn)}</span>
                  )}
                  <span>Added {formatDate(place.createdAt)}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
