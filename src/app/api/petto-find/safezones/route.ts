import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/petto-find/safezones?petId=xxx
export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId required" }, { status: 400 });

  try {
    const zones = await prisma.safeZone.findMany({
      where: { petId },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json(zones);
  } catch (err) {
    console.error("safezones GET", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// POST /api/petto-find/safezones
// Body: { petId, name, lat, lng, radius?, color? }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { petId, name, lat, lng, radius, color } = body;

  if (!petId || !name || lat == null || lng == null) {
    return NextResponse.json({ error: "petId, name, lat, lng required" }, { status: 400 });
  }

  try {
    const zone = await prisma.safeZone.create({
      data: {
        petId,
        name,
        lat: Number(lat),
        lng: Number(lng),
        radius: radius != null ? Number(radius) : 200,
        color: color ?? "#0D9488",
      },
    });
    return NextResponse.json(zone, { status: 201 });
  } catch (err) {
    console.error("safezones POST", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// DELETE /api/petto-find/safezones?id=xxx
export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  try {
    await prisma.safeZone.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("safezones DELETE", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
