import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { createShareLinkSchema } from "@/lib/validations";
import { nanoid } from "nanoid";

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();

    const body = await request.json();
    const parsed = createShareLinkSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { scopeType, scopeId } = parsed.data;

    // Validate that the scopeType/scopeId entity exists
    if (scopeType === "country") {
      const country = await prisma.country.findUnique({
        where: { id: scopeId },
      });
      if (!country) {
        return NextResponse.json(
          { error: "Country not found" },
          { status: 404 }
        );
      }
    } else if (scopeType === "city") {
      const city = await prisma.city.findUnique({
        where: { id: scopeId },
      });
      if (!city) {
        return NextResponse.json(
          { error: "City not found" },
          { status: 404 }
        );
      }
    }

    const token = nanoid();

    const shareLink = await prisma.shareLink.create({
      data: {
        userId: user.id,
        scopeType,
        scopeId,
        token,
      },
    });

    return NextResponse.json(shareLink, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to create share link" },
      { status: 500 }
    );
  }
}
