import { describe, it, expect } from "vitest";
import {
  calculateCompletionPercent,
  calculateCountryProgress,
  calculateStateProgress,
  formatExportData,
} from "../progress";

// ---------------------------------------------------------------------------
// calculateCompletionPercent
// ---------------------------------------------------------------------------
describe("calculateCompletionPercent", () => {
  it("returns 0 when total is 0 (avoid division by zero)", () => {
    expect(calculateCompletionPercent(0, 0)).toBe(0);
  });

  it("returns 0 when nothing has been visited", () => {
    expect(calculateCompletionPercent(0, 10)).toBe(0);
  });

  it("returns 50 for half completion", () => {
    expect(calculateCompletionPercent(5, 10)).toBe(50);
  });

  it("returns 100 when everything has been visited", () => {
    expect(calculateCompletionPercent(10, 10)).toBe(100);
  });

  it("rounds to the nearest integer", () => {
    // 1/3 => 33.33... => rounds to 33
    expect(calculateCompletionPercent(1, 3)).toBe(33);
    // 2/3 => 66.66... => rounds to 67
    expect(calculateCompletionPercent(2, 3)).toBe(67);
  });

  it("handles visited exceeding total (edge case)", () => {
    // 7 visited out of 3 total => 233%
    expect(calculateCompletionPercent(7, 3)).toBe(233);
  });
});

// ---------------------------------------------------------------------------
// calculateCountryProgress
// ---------------------------------------------------------------------------
describe("calculateCountryProgress", () => {
  const majorCities = [
    { cityName: "Paris", countryId: "FR" },
    { cityName: "Lyon", countryId: "FR" },
    { cityName: "Marseille", countryId: "FR" },
    { cityName: "Berlin", countryId: "DE" },
    { cityName: "Munich", countryId: "DE" },
  ];

  it("calculates progress for a country with some cities visited", () => {
    const visited = new Set(["paris", "lyon"]);
    const result = calculateCountryProgress(majorCities, visited, "FR", "France");

    expect(result).toEqual({
      countryId: "FR",
      countryName: "France",
      majorCitiesTotal: 3,
      majorCitiesVisited: 2,
      completionPercent: 67,
    });
  });

  it("returns 0 progress when no cities have been visited", () => {
    const visited = new Set<string>();
    const result = calculateCountryProgress(majorCities, visited, "FR", "France");

    expect(result.majorCitiesVisited).toBe(0);
    expect(result.completionPercent).toBe(0);
  });

  it("returns 100 when all major cities have been visited", () => {
    const visited = new Set(["berlin", "munich"]);
    const result = calculateCountryProgress(majorCities, visited, "DE", "Germany");

    expect(result.majorCitiesTotal).toBe(2);
    expect(result.majorCitiesVisited).toBe(2);
    expect(result.completionPercent).toBe(100);
  });

  it("returns 0 total when the country has no major cities", () => {
    const visited = new Set(["tokyo"]);
    const result = calculateCountryProgress(majorCities, visited, "JP", "Japan");

    expect(result.majorCitiesTotal).toBe(0);
    expect(result.majorCitiesVisited).toBe(0);
    expect(result.completionPercent).toBe(0);
  });

  it("performs case-insensitive matching via lowercase visited set", () => {
    // The function lowercases cityName from the major cities array before
    // looking it up in the visited set, so the set must contain lowercase names.
    const visited = new Set(["paris"]);
    const result = calculateCountryProgress(majorCities, visited, "FR", "France");

    expect(result.majorCitiesVisited).toBe(1);
  });

  it("ignores visited cities that belong to a different country", () => {
    const visited = new Set(["berlin", "munich"]);
    const result = calculateCountryProgress(majorCities, visited, "FR", "France");

    expect(result.majorCitiesVisited).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// calculateStateProgress
// ---------------------------------------------------------------------------
describe("calculateStateProgress", () => {
  const majorCities = [
    { cityName: "Los Angeles", stateId: "CA" },
    { cityName: "San Francisco", stateId: "CA" },
    { cityName: "San Diego", stateId: "CA" },
    { cityName: "Houston", stateId: "TX" },
    { cityName: "Dallas", stateId: "TX" },
    { cityName: "Austin", stateId: "TX" },
  ];

  it("calculates progress for a state with some cities visited", () => {
    const visited = new Set(["los angeles", "san francisco"]);
    const result = calculateStateProgress(majorCities, visited, "CA", "California");

    expect(result).toEqual({
      stateId: "CA",
      stateName: "California",
      majorCitiesTotal: 3,
      majorCitiesVisited: 2,
      completionPercent: 67,
    });
  });

  it("returns 100 when all state cities have been visited", () => {
    const visited = new Set(["houston", "dallas", "austin"]);
    const result = calculateStateProgress(majorCities, visited, "TX", "Texas");

    expect(result.majorCitiesTotal).toBe(3);
    expect(result.majorCitiesVisited).toBe(3);
    expect(result.completionPercent).toBe(100);
  });

  it("handles empty major cities array gracefully", () => {
    const visited = new Set(["los angeles"]);
    const result = calculateStateProgress([], visited, "CA", "California");

    expect(result.majorCitiesTotal).toBe(0);
    expect(result.majorCitiesVisited).toBe(0);
    expect(result.completionPercent).toBe(0);
  });

  it("returns 0 progress when the visited set is empty", () => {
    const visited = new Set<string>();
    const result = calculateStateProgress(majorCities, visited, "TX", "Texas");

    expect(result.majorCitiesVisited).toBe(0);
    expect(result.completionPercent).toBe(0);
  });

  it("ignores cities from other states in the visited set", () => {
    const visited = new Set(["houston", "dallas"]);
    const result = calculateStateProgress(majorCities, visited, "CA", "California");

    expect(result.majorCitiesVisited).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// formatExportData
// ---------------------------------------------------------------------------
describe("formatExportData", () => {
  it("returns an object with schemaVersion, exportedAt, and data", () => {
    const input = {
      visits: [{ id: "v1" }],
      trips: [{ id: "t1" }],
      places: [{ id: "p1" }],
      trackers: [{ id: "tr1" }],
    };

    const result = formatExportData(input);

    expect(result.schemaVersion).toBe("1.0");
    expect(result.data).toEqual(input);
    // exportedAt should be a valid ISO date string
    expect(() => new Date(result.exportedAt).toISOString()).not.toThrow();
  });

  it("handles empty data arrays", () => {
    const input = {
      visits: [],
      trips: [],
      places: [],
      trackers: [],
    };

    const result = formatExportData(input);

    expect(result.schemaVersion).toBe("1.0");
    expect(result.data.visits).toHaveLength(0);
    expect(result.data.trips).toHaveLength(0);
    expect(result.data.places).toHaveLength(0);
    expect(result.data.trackers).toHaveLength(0);
  });

  it("preserves complex nested data in exports", () => {
    const input = {
      visits: [{ id: "v1", meta: { deep: true } }],
      trips: [],
      places: [{ id: "p1", tags: ["food", "culture"] }],
      trackers: [],
    };

    const result = formatExportData(input);

    expect(result.data.visits[0]).toEqual({ id: "v1", meta: { deep: true } });
    expect(result.data.places[0]).toEqual({ id: "p1", tags: ["food", "culture"] });
  });
});
