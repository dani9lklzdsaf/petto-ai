import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/petto-find/emergency?petId=xxx
export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId required" }, { status: 400 });

  try {
    const status = await prisma.emergencyStatus.findUnique({ where: { petId } });
    return NextResponse.json(status ?? { petId, isLost: false });
  } catch (err) {
    console.error("emergency GET", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST /api/petto-find/emergency
// Body: { petId, isLost, contactPhone?, rewardAmount?, notes?,
//         lastSeenLat?, lastSeenLng?, lastSeenAddress? }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    petId, isLost, contactPhone, rewardAmount, notes,
    lastSeenLat, lastSeenLng, lastSeenAddress,
  } = body;

  if (!petId || isLost == null) {
    return NextResponse.json({ error: "petId and isLost required" }, { status: 400 });
  }

  try {
    const now = new Date();
    const status = await prisma.emergencyStatus.upsert({
      where: { petId },
      update: {
        isLost: Boolean(isLost),
        activatedAt: isLost ? now : undefined,
        resolvedAt: !isLost ? now : undefined,
        contactPhone: contactPhone ?? undefined,
        rewardAmount: rewardAmount != null ? Number(rewardAmount) : undefined,
        notes: notes ?? undefined,
        lastSeenLat: lastSeenLat != null ? Number(lastSeenLat) : undefined,
        lastSeenLng: lastSeenLng != null ? Number(lastSeenLng) : undefined,
        lastSeenAddress: lastSeenAddress ?? undefined,
        lastSeenAt: (lastSeenLat != null) ? now : undefined,
      },
      create: {
        petId,
        isLost: Boolean(isLost),
        activatedAt: isLost ? now : null,
        contactPhone: contactPhone ?? null,
        rewardAmount: rewardAmount != null ? Number(rewardAmount) : null,
        notes: notes ?? null,
        lastSeenLat: lastSeenLat != null ? Number(lastSeenLat) : null,
        lastSeenLng: lastSeenLng != null ? Number(lastSeenLng) : null,
        lastSeenAddress: lastSeenAddress ?? null,
        lastSeenAt: (lastSeenLat != null) ? now : null,
      },
    });
    return NextResponse.json(status);
  } catch (err) {
    console.error("emergency POST", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
