import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import EmptyState from "@/components/ui/EmptyState";

export default async function TrackersPage() {
  const user = await requireUser();

  const trackers = await prisma.tracker.findMany({
    where: { userId: user.id },
    include: {
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Trackers</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track your progress on bucket lists and collections.
        </p>
      </div>

      {trackers.length === 0 ? (
        <EmptyState
          title="No trackers yet"
          description="Create a tracker to monitor your progress on bucket lists, like the 7 Wonders of the World or all US National Parks."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trackers.map((tracker) => {
            const totalItems = tracker.items.length;
            const completedItems = tracker.items.filter(
              (item) => item.visited
            ).length;

            return (
              <Link key={tracker.id} href={`/trackers/${tracker.id}`}>
                <Card className="p-5 hover:shadow-md transition-shadow h-full">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {tracker.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-400 uppercase tracking-wider">
                    {tracker.type}
                  </p>

                  <div className="mt-4">
                    <ProgressBar
                      value={completedItems}
                      max={totalItems}
                      label={`${completedItems} of ${totalItems} completed`}
                      showCount={false}
                    />
                  </div>

                  <p className="mt-2 text-sm text-gray-500">
                    {completedItems} of {totalItems} completed
                    {totalItems > 0 && (
                      <span className="ml-1 text-gray-400">
                        ({Math.round((completedItems / totalItems) * 100)}%)
                      </span>
                    )}
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
