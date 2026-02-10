"use client";

import { useState, type FormEvent } from "react";
import Button from "../ui/Button";

interface PlaceData {
  id?: string;
  name: string;
  category: string;
  visitedOn: string;
  recommendation: "must_visit" | "recommended" | "skip" | "";
  notes: string;
  tags: string[];
}

interface PlaceFormProps {
  cityId: string;
  tripId?: string;
  place?: PlaceData;
  onSuccess?: () => void;
}

const categories = [
  "Restaurant",
  "Cafe",
  "Bar",
  "Hotel",
  "Attraction",
  "Museum",
  "Park",
  "Shopping",
  "Nightlife",
  "Other",
];

const recommendations = [
  { value: "must_visit", label: "Must Visit" },
  { value: "recommended", label: "Recommended" },
  { value: "skip", label: "Skip" },
];

export default function PlaceForm({
  cityId,
  tripId,
  place,
  onSuccess,
}: PlaceFormProps) {
  const isEditing = Boolean(place?.id);

  const [name, setName] = useState(place?.name ?? "");
  const [category, setCategory] = useState(place?.category ?? "");
  const [visitedOn, setVisitedOn] = useState(place?.visitedOn ?? "");
  const [recommendation, setRecommendation] = useState<string>(
    place?.recommendation ?? ""
  );
  const [notes, setNotes] = useState(place?.notes ?? "");
  const [tagsInput, setTagsInput] = useState(
    place?.tags?.join(", ") ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const body = {
      name: name.trim(),
      category,
      visitedOn: visitedOn || null,
      recommendation: recommendation || null,
      notes: notes.trim(),
      tags,
      cityId,
      tripId: tripId ?? null,
    };

    setLoading(true);
    try {
      const url = isEditing ? `/api/places/${place!.id}` : "/api/places";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.message ?? "Failed to save place");
      }

      onSuccess?.();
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

      {/* Name */}
      <div>
        <label
          htmlFor="place-name"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Name <span className="text-red-500">*</span>
        </label>
        <input
          id="place-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., The Coffee House"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Category */}
      <div>
        <label
          htmlFor="place-category"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Category
        </label>
        <select
          id="place-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="">Select a category</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Visited On */}
      <div>
        <label
          htmlFor="place-visited-on"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Visited On
        </label>
        <input
          id="place-visited-on"
          type="date"
          value={visitedOn}
          onChange={(e) => setVisitedOn(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      {/* Recommendation */}
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-gray-700">
          Recommendation
        </legend>
        <div className="flex flex-wrap gap-4">
          {recommendations.map((rec) => (
            <label
              key={rec.value}
              className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
            >
              <input
                type="radio"
                name="recommendation"
                value={rec.value}
                checked={recommendation === rec.value}
                onChange={(e) => setRecommendation(e.target.value)}
                className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              {rec.label}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Notes */}
      <div>
        <label
          htmlFor="place-notes"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Notes
        </label>
        <textarea
          id="place-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Any notes about this place..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
        />
      </div>

      {/* Tags */}
      <div>
        <label
          htmlFor="place-tags"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Tags
        </label>
        <input
          id="place-tags"
          type="text"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          placeholder="e.g., brunch, outdoor seating, pet-friendly"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
        <p className="mt-1 text-xs text-gray-400">
          Separate tags with commas
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : isEditing
              ? "Update Place"
              : "Add Place"}
        </Button>
      </div>
    </form>
  );
}
