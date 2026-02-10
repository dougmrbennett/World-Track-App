"use client";

import { useState, useCallback } from "react";

interface TrackerItem {
  id: string;
  name: string;
  location: string | null;
  visited: boolean;
  visitedOn: string | null;
  notes: string | null;
}

interface TrackerClientProps {
  trackerId: string;
  items: TrackerItem[];
}

export default function TrackerClient({
  trackerId,
  items: initialItems,
}: TrackerClientProps) {
  const [items, setItems] = useState(initialItems);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const toggleItem = useCallback(
    async (itemId: string, currentVisited: boolean) => {
      setTogglingId(itemId);

      // Optimistic update
      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, visited: !currentVisited } : item
        )
      );

      try {
        const response = await fetch(
          `/api/trackers/${trackerId}/items/${itemId}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              visited: !currentVisited,
              ...(currentVisited
                ? {}
                : { visitedOn: new Date().toISOString() }),
            }),
          }
        );

        if (!response.ok) {
          throw new Error("Failed to update item");
        }

        const updatedItem = await response.json();

        // Update with server response
        setItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  visited: updatedItem.visited,
                  visitedOn: updatedItem.visitedOn,
                }
              : item
          )
        );
      } catch {
        // Revert optimistic update
        setItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? { ...item, visited: currentVisited }
              : item
          )
        );
      } finally {
        setTogglingId(null);
      }
    },
    [trackerId]
  );

  const visitedCount = items.filter((item) => item.visited).length;

  return (
    <div className="divide-y divide-gray-100">
      {items.map((item) => (
        <div
          key={item.id}
          className={`flex items-start gap-3 py-3 first:pt-0 last:pb-0 transition-opacity ${
            togglingId === item.id ? "opacity-70" : ""
          }`}
        >
          <button
            onClick={() => toggleItem(item.id, item.visited)}
            disabled={togglingId === item.id}
            className="mt-0.5 flex-shrink-0"
            aria-label={`Mark ${item.name} as ${item.visited ? "not visited" : "visited"}`}
          >
            <div
              className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors ${
                item.visited
                  ? "border-blue-600 bg-blue-600"
                  : "border-gray-300 hover:border-blue-400"
              }`}
            >
              {item.visited && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3.5 w-3.5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
            </div>
          </button>

          <div className="min-w-0 flex-1">
            <p
              className={`font-medium ${
                item.visited
                  ? "text-gray-400 line-through"
                  : "text-gray-900"
              }`}
            >
              {item.name}
            </p>
            {item.location && (
              <p className="mt-0.5 text-xs text-gray-500">{item.location}</p>
            )}
            {item.visited && item.visitedOn && (
              <p className="mt-0.5 text-xs text-gray-400">
                Visited{" "}
                {new Date(item.visitedOn).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            )}
            {item.notes && (
              <p className="mt-1 text-xs text-gray-500">{item.notes}</p>
            )}
          </div>
        </div>
      ))}

      <div className="pt-3 text-center text-xs text-gray-400">
        {visitedCount} of {items.length} completed
      </div>
    </div>
  );
}
