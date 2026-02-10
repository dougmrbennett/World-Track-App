import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";

interface Place {
  id: string;
  name: string;
  category: string;
  recommendation: string;
  notes: string | null;
  visitedOn: Date | null;
  city: { name: string };
}

function RecommendationBadge({ value }: { value: string }) {
  if (value === "recommended") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
        <svg
          className="h-3 w-3"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
        Recommended
      </span>
    );
  }
  if (value === "avoid") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
        Avoid
      </span>
    );
  }
  return null;
}

function CategoryIcon({ category }: { category: string }) {
  const iconMap: Record<string, string> = {
    restaurant: "M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.871c1.355 0 2.697.056 4.024.166C17.155 8.51 18 9.473 18 10.608v2.513M15 8.25v-1.5m-6 1.5v-1.5m12 9.75-1.5.75a3.354 3.354 0 0 1-3 0 3.354 3.354 0 0 0-3 0 3.354 3.354 0 0 1-3 0 3.354 3.354 0 0 0-3 0 3.354 3.354 0 0 1-3 0L3 16.5m15-3.379a48.474 48.474 0 0 0-6-.371c-2.032 0-4.034.126-6 .371m12 0c.39.049.777.102 1.163.16 1.07.16 1.837 1.094 1.837 2.175v5.169c0 .621-.504 1.125-1.125 1.125H4.125A1.125 1.125 0 0 1 3 20.625v-5.17c0-1.08.768-2.014 1.837-2.174A47.78 47.78 0 0 1 6 13.12",
    hotel: "m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25",
    attraction: "M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21",
    shopping: "M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z",
    bar: "M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23.693L5 16.5m14.8-1.2-.586 2.343A2.25 2.25 0 0 1 17.03 19.5H6.97a2.25 2.25 0 0 1-2.184-1.857L5 16.5",
  };

  const path = iconMap[category.toLowerCase()] || "M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z";

  return (
    <svg
      className="h-5 w-5 text-blue-500"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

function PlaceCard({ place }: { place: Place }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-blue-50 p-2">
          <CategoryIcon category={place.category} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-medium text-gray-900">{place.name}</h4>
            <RecommendationBadge value={place.recommendation} />
          </div>
          <p className="mt-0.5 text-sm text-gray-500">{place.city.name}</p>
          {place.notes && (
            <p className="mt-2 text-sm text-gray-600 italic">
              &ldquo;{place.notes}&rdquo;
            </p>
          )}
          {place.visitedOn && (
            <p className="mt-1 text-xs text-gray-400">
              Visited{" "}
              {new Date(place.visitedOn).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function SharePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  const shareLink = await prisma.shareLink.findUnique({
    where: { token },
    include: { user: { select: { name: true } } },
  });

  if (!shareLink || shareLink.revokedAt) {
    notFound();
  }

  let locationName = "";
  let locationSubtitle = "";
  let places: Place[] = [];

  if (shareLink.scopeType === "country") {
    const country = await prisma.country.findUnique({
      where: { id: shareLink.scopeId },
    });

    if (!country) notFound();

    locationName = country!.name;
    locationSubtitle = country!.region || "Country";

    const cities = await prisma.city.findMany({
      where: { countryId: shareLink.scopeId },
    });
    const cityIds = cities.map((c: { id: string }) => c.id);

    places = await prisma.place.findMany({
      where: { userId: shareLink.userId, cityId: { in: cityIds } },
      include: { city: true },
      orderBy: { createdAt: "desc" },
    });
  } else if (shareLink.scopeType === "city") {
    const city = await prisma.city.findUnique({
      where: { id: shareLink.scopeId },
      include: { country: true, state: true },
    });

    if (!city) notFound();

    locationName = city!.name;
    locationSubtitle = city!.state
      ? `${city!.state.name}, ${city!.country.name}`
      : city!.country.name;

    places = await prisma.place.findMany({
      where: { userId: shareLink.userId, cityId: shareLink.scopeId },
      include: { city: true },
      orderBy: { createdAt: "desc" },
    });
  } else if (shareLink.scopeType === "trip") {
    const trip = await prisma.trip.findUnique({
      where: { id: shareLink.scopeId },
    });

    if (!trip) notFound();

    locationName = trip!.name;
    locationSubtitle = "Trip";

    places = await prisma.place.findMany({
      where: { userId: shareLink.userId, tripId: shareLink.scopeId },
      include: { city: true },
      orderBy: { createdAt: "desc" },
    });
  } else {
    notFound();
  }

  // Group places by category
  const grouped: Record<string, Place[]> = {};
  for (const place of places) {
    const cat = place.category || "Other";
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(place);
  }

  const categories = Object.keys(grouped).sort();
  const recommendedCount = places.filter(
    (p) => p.recommendation === "recommended"
  ).length;

  const sharedByName = shareLink.user.name || "A traveler";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Gradient Header */}
      <header className="bg-gradient-to-br from-blue-600 to-blue-800 px-4 pb-12 pt-16 text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wider text-blue-200">
            {locationSubtitle}
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            {locationName}
          </h1>
          <p className="mt-3 text-blue-100">
            Shared by {sharedByName}
          </p>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="relative z-10 -mt-6 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="grid grid-cols-3 divide-x divide-gray-100 rounded-xl bg-white p-4 shadow-lg sm:p-6">
            <div className="px-4 text-center">
              <p className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {places.length}
              </p>
              <p className="mt-1 text-xs font-medium text-gray-500 sm:text-sm">
                {places.length === 1 ? "Place" : "Places"}
              </p>
            </div>
            <div className="px-4 text-center">
              <p className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {categories.length}
              </p>
              <p className="mt-1 text-xs font-medium text-gray-500 sm:text-sm">
                {categories.length === 1 ? "Category" : "Categories"}
              </p>
            </div>
            <div className="px-4 text-center">
              <p className="text-2xl font-bold text-gray-900 sm:text-3xl">
                {recommendedCount}
              </p>
              <p className="mt-1 text-xs font-medium text-gray-500 sm:text-sm">
                Recommended
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Places Content */}
      <main className="px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl">
          {places.length === 0 ? (
            <div className="rounded-xl bg-white p-12 text-center shadow-sm">
              <svg
                className="mx-auto mb-4 h-12 w-12 text-gray-300"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"
                />
              </svg>
              <p className="text-lg font-medium text-gray-900">
                No places saved yet
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Places will appear here once they are added.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {categories.map((category) => (
                <section key={category}>
                  <div className="mb-4 flex items-center gap-2">
                    <CategoryIcon category={category} />
                    <h2 className="text-xl font-semibold capitalize text-gray-900">
                      {category}
                    </h2>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                      {grouped[category].length}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {grouped[category].map((place) => (
                      <PlaceCard key={place.id} place={place} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-gray-400">
            Shared from{" "}
            <span className="text-gray-600">World Tracker</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
