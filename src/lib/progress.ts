// Types
export interface CountryProgress {
  countryId: string;
  countryName: string;
  majorCitiesTotal: number;
  majorCitiesVisited: number;
  completionPercent: number;
}

export interface StateProgress {
  stateId: string;
  stateName: string;
  majorCitiesTotal: number;
  majorCitiesVisited: number;
  completionPercent: number;
}

export interface DashboardStats {
  countriesVisited: number;
  totalCountries: number;
  statesVisited: number;
  totalStates: number;
  placesCount: number;
  tripsCount: number;
  countryProgress: CountryProgress[];
  stateProgress: StateProgress[];
}

// Pure functions for calculating progress
export function calculateCompletionPercent(visited: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((visited / total) * 100);
}

export function calculateCountryProgress(
  majorCities: Array<{ cityName: string; countryId: string | null }>,
  visitedCityNames: Set<string>,
  countryId: string,
  countryName: string
): CountryProgress {
  const countryMajorCities = majorCities.filter(mc => mc.countryId === countryId);
  const total = countryMajorCities.length;
  const visited = countryMajorCities.filter(mc => visitedCityNames.has(mc.cityName.toLowerCase())).length;
  return {
    countryId,
    countryName,
    majorCitiesTotal: total,
    majorCitiesVisited: visited,
    completionPercent: calculateCompletionPercent(visited, total),
  };
}

export function calculateStateProgress(
  majorCities: Array<{ cityName: string; stateId: string | null }>,
  visitedCityNames: Set<string>,
  stateId: string,
  stateName: string
): StateProgress {
  const stateMajorCities = majorCities.filter(mc => mc.stateId === stateId);
  const total = stateMajorCities.length;
  const visited = stateMajorCities.filter(mc => visitedCityNames.has(mc.cityName.toLowerCase())).length;
  return {
    stateId,
    stateName,
    majorCitiesTotal: total,
    majorCitiesVisited: visited,
    completionPercent: calculateCompletionPercent(visited, total),
  };
}

export function formatExportData(data: {
  visits: Array<Record<string, unknown>>;
  trips: Array<Record<string, unknown>>;
  places: Array<Record<string, unknown>>;
  trackers: Array<Record<string, unknown>>;
}) {
  return {
    schemaVersion: "1.0",
    exportedAt: new Date().toISOString(),
    data,
  };
}
