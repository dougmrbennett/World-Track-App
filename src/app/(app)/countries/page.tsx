import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default async function CountriesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const [countries, visits] = await Promise.all([
    prisma.country.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.visit.findMany({
      where: { userId, entityType: "country" },
      select: { entityId: true },
    }),
  ]);

  const visitedIds = new Set(visits.map((v) => v.entityId));
  const visitedCount = visitedIds.size;

  // Group by region
  const grouped: Record<string, typeof countries> = {};
  for (const country of countries) {
    const region = country.region ?? "Other";
    if (!grouped[region]) grouped[region] = [];
    grouped[region].push(country);
  }

  // Sort regions alphabetically
  const sortedRegions = Object.keys(grouped).sort();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Countries</h1>
        <p className="text-gray-500 mt-1">
          You have visited{" "}
          <span className="font-semibold text-blue-600">{visitedCount}</span> of{" "}
          <span className="font-semibold">{countries.length}</span> countries
        </p>
      </div>

      <div className="space-y-10">
        {sortedRegions.map((region) => (
          <section key={region}>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-xl font-semibold text-gray-800">{region}</h2>
              <Badge>
                {grouped[region].filter((c) => visitedIds.has(c.id)).length} /{" "}
                {grouped[region].length}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {grouped[region].map((country) => {
                const visited = visitedIds.has(country.id);
                return (
                  <Link
                    key={country.id}
                    href={`/countries/${country.id}`}
                    className="block"
                  >
                    <Card
                      className={`p-4 hover:shadow-md transition-shadow ${
                        visited
                          ? "border-green-200 bg-green-50/50"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {country.name}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {country.isoCode}
                          </p>
                        </div>
                        {visited && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 flex-shrink-0 text-green-500"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
