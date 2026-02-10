"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";

interface Country {
  id: string;
  name: string;
  isoCode: string;
  region: string | null;
}

interface State {
  id: string;
  name: string;
  code: string;
  country: { name: string };
}

interface City {
  id: string;
  name: string;
  country: { name: string };
  state: { name: string } | null;
}

interface Place {
  id: string;
  name: string;
  category: string;
  recommendation: string;
  city: {
    name: string;
    country: { name: string };
  };
}

interface SearchResults {
  countries: Country[];
  states: State[];
  cities: City[];
  places: Place[];
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchResults = useCallback(async (q: string) => {
    if (q.trim().length < 2) {
      setResults(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data);
    } catch {
      setError("Failed to search. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      fetchResults(query);
    }, 300);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query, fetchResults]);

  const totalResults = results
    ? results.countries.length +
      results.states.length +
      results.cities.length +
      results.places.length
    : 0;

  const hasQuery = query.trim().length >= 2;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Search</h1>
        <p className="mt-1 text-sm text-gray-500">
          Find countries, states, cities, and places
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <svg
            className="h-5 w-5 text-gray-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a country, state, city, or place..."
          className="w-full rounded-xl border border-gray-200 bg-white py-4 pl-12 pr-4 text-lg shadow-sm transition-shadow placeholder:text-gray-400 focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-100"
          autoFocus
        />
        {loading && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-4">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
          </div>
        )}
      </div>

      {/* Results Summary */}
      {hasQuery && results && !loading && (
        <p className="text-sm text-gray-500">
          {totalResults === 0
            ? "No results found"
            : `${totalResults} result${totalResults !== 1 ? "s" : ""} found`}
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Empty State - No Query */}
      {!hasQuery && !results && (
        <EmptyState
          title="Start typing to search"
          description="Search across countries, states, cities, and your saved places. Enter at least 2 characters."
        />
      )}

      {/* Empty State - No Results */}
      {hasQuery && results && totalResults === 0 && !loading && (
        <EmptyState
          title="No results found"
          description={`Nothing matched "${query}". Try a different search term.`}
        />
      )}

      {/* Results */}
      {results && totalResults > 0 && (
        <div className="space-y-8">
          {/* Countries */}
          {results.countries.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-900">
                  Countries
                </h2>
                <Badge>{results.countries.length}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.countries.map((country) => (
                  <Link
                    key={country.id}
                    href={`/countries/${country.id}`}
                    className="block"
                  >
                    <Card className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {country.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {country.isoCode}
                            {country.region && ` - ${country.region}`}
                          </p>
                        </div>
                        <svg
                          className="h-5 w-5 text-gray-400"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m8.25 4.5 7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* States */}
          {results.states.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-900">States</h2>
                <Badge>{results.states.length}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.states.map((state) => (
                  <Link
                    key={state.id}
                    href={`/states/${state.id}`}
                    className="block"
                  >
                    <Card className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {state.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {state.code} - {state.country.name}
                          </p>
                        </div>
                        <svg
                          className="h-5 w-5 text-gray-400"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m8.25 4.5 7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Cities */}
          {results.cities.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-900">Cities</h2>
                <Badge>{results.cities.length}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.cities.map((city) => (
                  <Link
                    key={city.id}
                    href={`/cities/${city.id}`}
                    className="block"
                  >
                    <Card className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {city.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {city.state
                              ? `${city.state.name}, ${city.country.name}`
                              : city.country.name}
                          </p>
                        </div>
                        <svg
                          className="h-5 w-5 text-gray-400"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m8.25 4.5 7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Places */}
          {results.places.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-lg font-semibold text-gray-900">Places</h2>
                <Badge>{results.places.length}</Badge>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {results.places.map((place) => (
                  <Link
                    key={place.id}
                    href={`/cities/${(place.city as { id?: string })?.id || ""}`}
                    className="block"
                  >
                    <Card className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900">
                              {place.name}
                            </p>
                            {place.recommendation === "recommended" && (
                              <Badge variant="success">Recommended</Badge>
                            )}
                            {place.recommendation === "avoid" && (
                              <Badge variant="danger">Avoid</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">
                            {place.category} in {place.city.name},{" "}
                            {place.city.country.name}
                          </p>
                        </div>
                        <svg
                          className="mt-0.5 h-5 w-5 shrink-0 text-gray-400"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m8.25 4.5 7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
