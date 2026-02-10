import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import TrackerClient from "./TrackerClient";

export default async function TrackerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const tracker = await prisma.tracker.findUnique({
    where: { id },
    include: {
      items: {
        orderBy: { name: "asc" },
      },
    },
  });

  if (!tracker || tracker.userId !== user.id) {
    notFound();
  }

  const totalItems = tracker.items.length;
  const completedItems = tracker.items.filter((item) => item.visited).length;

  const items = tracker.items.map((item) => ({
    id: item.id,
    name: item.name,
    location: item.location,
    visited: item.visited,
    visitedOn: item.visitedOn?.toISOString() ?? null,
    notes: item.notes,
  }));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <Link
          href="/trackers"
          className="text-sm text-blue-600 hover:text-blue-700 transition-colors"
        >
          &larr; Back to Trackers
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{tracker.name}</h1>
        <p className="mt-0.5 text-sm text-gray-400 uppercase tracking-wider">
          {tracker.type}
        </p>
      </div>

      <Card className="mb-6 p-5">
        <ProgressBar
          value={completedItems}
          max={totalItems}
          label="Progress"
          showCount
        />
        <p className="mt-2 text-sm text-gray-500">
          {completedItems} of {totalItems} items completed
          {totalItems > 0 && (
            <span className="ml-1 text-gray-400">
              ({Math.round((completedItems / totalItems) * 100)}%)
            </span>
          )}
        </p>
      </Card>

      <Card className="p-5">
        <h2 className="mb-4 text-sm font-semibold text-gray-500 uppercase tracking-wider">
          Items ({totalItems})
        </h2>
        {totalItems === 0 ? (
          <p className="py-4 text-center text-sm text-gray-400">
            No items in this tracker yet.
          </p>
        ) : (
          <TrackerClient trackerId={tracker.id} items={items} />
        )}
      </Card>
    </div>
  );
}
