import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const revokeSchema = z.object({
  linkId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();

    const body = await request.json();
    const parsed = revokeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { linkId } = parsed.data;

    const shareLink = await prisma.shareLink.findUnique({
      where: { id: linkId },
    });

    if (!shareLink) {
      return NextResponse.json(
        { error: "Share link not found" },
        { status: 404 }
      );
    }

    if (shareLink.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (shareLink.revokedAt) {
      return NextResponse.json(
        { error: "Share link is already revoked" },
        { status: 400 }
      );
    }

    const revokedLink = await prisma.shareLink.update({
      where: { id: linkId },
      data: {
        revokedAt: new Date(),
      },
    });

    return NextResponse.json(revokedLink);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Failed to revoke share link" },
      { status: 500 }
    );
  }
}
