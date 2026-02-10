"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Button from "../ui/Button";

interface TripFormProps {
  trip?: {
    id: string;
    name: string;
    startDate: string | null;
    endDate: string | null;
    notes: string | null;
  };
  onSuccess?: () => void;
}

export default function TripForm({ trip, onSuccess }: TripFormProps) {
  const router = useRouter();
  const isEditing = Boolean(trip?.id);

  const [name, setName] = useState(trip?.name ?? "");
  const [startDate, setStartDate] = useState(
    trip?.startDate ? trip.startDate.slice(0, 10) : ""
  );
  const [endDate, setEndDate] = useState(
    trip?.endDate ? trip.endDate.slice(0, 10) : ""
  );
  const [notes, setNotes] = useState(trip?.notes ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Trip name is required.");
      return;
    }

    const body = {
      name: name.trim(),
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      notes: notes.trim() || undefined,
    };

    setLoading(true);
    try {
      const url = isEditing ? `/api/trips/${trip!.id}` : "/api/trips";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error ?? "Failed to save trip");
      }

      const data = await response.json();

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/trips/${data.id}`);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="trip-name"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Trip Name <span className="text-red-500">*</span>
        </label>
        <input
          id="trip-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Summer in Europe 2025"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="trip-start"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Start Date
          </label>
          <input
            id="trip-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div>
          <label
            htmlFor="trip-end"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            End Date
          </label>
          <input
            id="trip-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="trip-notes"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Notes
        </label>
        <textarea
          id="trip-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="Any notes about this trip..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button
          variant="secondary"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : isEditing
              ? "Update Trip"
              : "Create Trip"}
        </Button>
      </div>
    </form>
  );
}
