import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    const shareLink = await prisma.shareLink.findUnique({
      where: { token },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!shareLink) {
      return NextResponse.json(
        { error: "Share link not found" },
        { status: 404 }
      );
    }

    if (shareLink.revokedAt) {
      return NextResponse.json(
        { error: "This share link has been revoked" },
        { status: 410 }
      );
    }

    const userId = shareLink.userId;

    // Build recap data based on scopeType
    if (shareLink.scopeType === "country") {
      const country = await prisma.country.findUnique({
        where: { id: shareLink.scopeId },
      });

      if (!country) {
        return NextResponse.json(
          { error: "Country not found" },
          { status: 404 }
        );
      }

      // Get user's visits for this country
      const countryVisit = await prisma.visit.findFirst({
        where: {
          userId,
          entityType: "country",
          entityId: shareLink.scopeId,
        },
      });

      // Get cities visited in this country
      const citiesInCountry = await prisma.city.findMany({
        where: { countryId: shareLink.scopeId },
        select: { id: true },
      });

      const cityIds = citiesInCountry.map((c) => c.id);

      const cityVisits = await prisma.visit.findMany({
        where: {
          userId,
          entityType: "city",
          entityId: { in: cityIds },
        },
      });

      // Get places in this country
      const places = await prisma.place.findMany({
        where: {
          userId,
          cityId: { in: cityIds },
        },
        include: {
          city: true,
        },
      });

      return NextResponse.json({
        shareLink: {
          id: shareLink.id,
          scopeType: shareLink.scopeType,
          scopeId: shareLink.scopeId,
          createdAt: shareLink.createdAt,
        },
        sharedBy: shareLink.user,
        country,
        countryVisit,
        cityVisits,
        places,
      });
    } else if (shareLink.scopeType === "city") {
      const city = await prisma.city.findUnique({
        where: { id: shareLink.scopeId },
        include: {
          country: true,
          state: true,
        },
      });

      if (!city) {
        return NextResponse.json(
          { error: "City not found" },
          { status: 404 }
        );
      }

      const cityVisit = await prisma.visit.findFirst({
        where: {
          userId,
          entityType: "city",
          entityId: shareLink.scopeId,
        },
      });

      const places = await prisma.place.findMany({
        where: {
          userId,
          cityId: shareLink.scopeId,
        },
      });

      return NextResponse.json({
        shareLink: {
          id: shareLink.id,
          scopeType: shareLink.scopeType,
          scopeId: shareLink.scopeId,
          createdAt: shareLink.createdAt,
        },
        sharedBy: shareLink.user,
        city,
        cityVisit,
        places,
      });
    }

    return NextResponse.json(
      { error: "Unknown scope type" },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch share link data" },
      { status: 500 }
    );
  }
}
