"use client";

import { useState, useCallback } from "react";
import Modal from "../ui/Modal";
import SearchInput from "../ui/SearchInput";

interface SearchResult {
  id: string;
  name: string;
  type: "country" | "state" | "city";
  parentName?: string;
}

interface QuickAddVisitProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function QuickAddVisit({
  isOpen,
  onClose,
  onSuccess,
}: QuickAddVisitProps) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = useCallback(async (query: string) => {
    setError(null);
    setSuccess(null);

    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query.trim())}`
      );
      if (!response.ok) throw new Error("Search failed");
      const data = await response.json();
      setResults(data.results ?? data ?? []);
    } catch {
      setError("Failed to search. Please try again.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelect = async (result: SearchResult) => {
    setSubmitting(result.id);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityId: result.id,
          entityType: result.type,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.message ?? "Failed to add visit");
      }

      setSuccess(`Added ${result.name} to your visited places!`);
      setResults([]);
      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(null);
    }
  };

  const handleClose = () => {
    setResults([]);
    setSuccess(null);
    setError(null);
    onClose();
  };

  const grouped = {
    country: results.filter((r) => r.type === "country"),
    state: results.filter((r) => r.type === "state"),
    city: results.filter((r) => r.type === "city"),
  };

  const groupLabels: Record<string, string> = {
    country: "Countries",
    state: "States / Regions",
    city: "Cities",
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Quick Add Visit">
      <div className="space-y-4">
        <SearchInput
          onSearch={handleSearch}
          placeholder="Search for a country, state, or city..."
        />

        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {loading && (
          <div className="py-6 text-center text-sm text-gray-500">
            Searching...
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="max-h-80 space-y-3 overflow-y-auto">
            {(["country", "state", "city"] as const).map((type) => {
              const items = grouped[type];
              if (items.length === 0) return null;

              return (
                <div key={type}>
                  <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    {groupLabels[type]}
                  </h4>
                  <ul className="space-y-1">
                    {items.map((item) => (
                      <li key={item.id}>
                        <button
                          onClick={() => handleSelect(item)}
                          disabled={submitting === item.id}
                          className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors"
                        >
                          <div>
                            <span className="font-medium text-gray-900">
                              {item.name}
                            </span>
                            {item.parentName && (
                              <span className="ml-2 text-gray-400">
                                {item.parentName}
                              </span>
                            )}
                          </div>
                          {submitting === item.id ? (
                            <span className="text-xs text-gray-400">
                              Adding...
                            </span>
                          ) : (
                            <span className="text-xs text-blue-600">
                              + Add
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        {!loading && results.length === 0 && !success && (
          <p className="py-4 text-center text-sm text-gray-400">
            Type to search for places to add
          </p>
        )}
      </div>
    </Modal>
  );
}
