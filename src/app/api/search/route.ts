import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { searchSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    await requireUser();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");

    const parsed = searchSchema.safeParse({ q });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const query = parsed.data.q;

    // SQLite LIKE is case-insensitive by default for ASCII
    const [countries, states, cities, places] = await Promise.all([
      prisma.country.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { isoCode: { contains: query } },
          ],
        },
        take: 10,
      }),
      prisma.state.findMany({
        where: {
          OR: [
            { name: { contains: query } },
            { code: { contains: query } },
          ],
        },
        include: {
          country: true,
        },
        take: 10,
      }),
      prisma.city.findMany({
        where: {
          name: { contains: query },
        },
        include: {
          country: true,
          state: true,
        },
        take: 10,
      }),
      prisma.place.findMany({
        where: {
          name: { contains: query },
        },
        include: {
          city: {
            include: {
              country: true,
            },
          },
        },
        take: 10,
      }),
    ]);

    return NextResponse.json({
      countries,
      states,
      cities,
      places,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to search" },
      { status: 500 }
    );
  }
}
