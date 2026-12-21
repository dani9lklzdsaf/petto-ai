import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/petto-find/location?petId=xxx&limit=20
export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "20", 10);
  if (!petId) return NextResponse.json({ error: "petId required" }, { status: 400 });

  try {
    const records = await prisma.locationRecord.findMany({
      where: { petId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return NextResponse.json(records);
  } catch (err) {
    console.error("location GET", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST /api/petto-find/location
// Body: { petId, lat, lng, accuracy?, source?, address? }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { petId, lat, lng, accuracy, source, address } = body;

  if (!petId || lat == null || lng == null) {
    return NextResponse.json({ error: "petId, lat, lng required" }, { status: 400 });
  }

  try {
    const record = await prisma.locationRecord.create({
      data: {
        petId,
        lat: Number(lat),
        lng: Number(lng),
        accuracy: accuracy != null ? Number(accuracy) : null,
        source: source ?? "MANUAL",
        address: address ?? null,
      },
    });

    // Update emergencyStatus.lastSeenAt if pet is currently lost
    const emergency = await prisma.emergencyStatus.findUnique({ where: { petId } });
    if (emergency?.isLost) {
      await prisma.emergencyStatus.update({
        where: { petId },
        data: {
          lastSeenLat: Number(lat),
          lastSeenLng: Number(lng),
          lastSeenAddress: address ?? null,
          lastSeenAt: new Date(),
        },
      });
    }

    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error("location POST", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
