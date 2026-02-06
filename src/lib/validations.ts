import { z } from "zod";

// Auth
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  password: z.string().min(6).max(100),
});

// Visits
export const createVisitSchema = z.object({
  entityType: z.enum(["country", "state", "city"]),
  entityId: z.string().uuid(),
  dateFirstVisited: z.string().datetime().optional(),
  notes: z.string().max(2000).optional(),
});

// Trips
export const createTripSchema = z.object({
  name: z.string().min(1).max(200),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().max(5000).optional(),
  countryIds: z.array(z.string().uuid()).optional(),
  cityIds: z.array(z.string().uuid()).optional(),
});

export const updateTripSchema = createTripSchema.partial();

// Places
export const createPlaceSchema = z.object({
  cityId: z.string().uuid(),
  tripId: z.string().uuid().optional(),
  name: z.string().min(1).max(300),
  category: z.enum([
    "restaurant",
    "landmark",
    "museum",
    "park",
    "hotel",
    "bar",
    "cafe",
    "shop",
    "beach",
    "temple",
    "other",
  ]),
  visitedOn: z.string().optional(),
  recommendation: z.enum(["recommended", "neutral", "not_recommended"]).default("neutral"),
  notes: z.string().max(5000).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export const updatePlaceSchema = createPlaceSchema.partial();

// Tracker
export const createTrackerSchema = z.object({
  name: z.string().min(1).max(200),
  type: z.string().min(1).max(100),
});

export const updateTrackerItemSchema = z.object({
  visited: z.boolean().optional(),
  visitedOn: z.string().datetime().optional(),
  notes: z.string().max(2000).optional(),
});

// Share Links
export const createShareLinkSchema = z.object({
  scopeType: z.enum(["country", "city"]),
  scopeId: z.string().uuid(),
});

// Search
export const searchSchema = z.object({
  q: z.string().min(1).max(200),
});

// Export
export const exportSchema = z.object({
  format: z.enum(["json"]).default("json"),
});
