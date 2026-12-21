import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/donations — public list of active campaigns
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId");

  const campaigns = await prisma.donationCampaign.findMany({
    where: {
      status: "ACTIVE",
      ...(orgId && { organizationId: orgId }),
    },
    include: {
      organization: {
        select: { id: true, name: true, logoUrl: true, isVerified: true },
      },
      _count: { select: { donations: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ campaigns });
}
