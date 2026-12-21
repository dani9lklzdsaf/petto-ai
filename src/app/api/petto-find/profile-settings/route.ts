import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/petto-find/profile-settings?petId=xxx
export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId required" }, { status: 400 });

  try {
    const settings = await prisma.publicProfileSettings.findUnique({ where: { petId } });
    if (!settings) {
      // Return defaults without persisting
      return NextResponse.json({
        petId,
        showName: true, showPhoto: true, showBreed: true, showAge: true,
        showWeight: false, showMicrochip: false,
        showAllergies: true, showConditions: true, showChronicConditions: true,
        showSurgeries: false,
        showMedications: true, showVaccinations: true,
        showTutorName: true, showTutorPhone: true, showVetPhone: false,
        showAddress: false,
        tutorPhone: null, tutorName: null, vetName: null, vetPhone: null,
        emergencyNote: null,
      });
    }
    return NextResponse.json(settings);
  } catch (err) {
    console.error("profile-settings GET", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

// PUT /api/petto-find/profile-settings
// Body: { petId, ...fields }
export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { petId, ...rest } = body;
  if (!petId) return NextResponse.json({ error: "petId required" }, { status: 400 });

  // Whitelist updatable fields
  const allowedBools = [
    "showName","showPhoto","showBreed","showAge","showWeight","showMicrochip",
    "showAllergies","showConditions","showChronicConditions","showSurgeries",
    "showMedications","showVaccinations",
    "showTutorName","showTutorPhone","showVetPhone","showAddress",
  ];
  const allowedStrings = ["tutorPhone","tutorName","vetName","vetPhone","emergencyNote"];

  const data: Record<string, unknown> = {};
  for (const k of allowedBools) {
    if (k in rest) data[k] = Boolean(rest[k]);
  }
  for (const k of allowedStrings) {
    if (k in rest) data[k] = rest[k] ?? null;
  }

  try {
    const settings = await prisma.publicProfileSettings.upsert({
      where: { petId },
      update: data,
      create: { petId, ...data },
    });
    return NextResponse.json(settings);
  } catch (err) {
    console.error("profile-settings PUT", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
