import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/petto-find/medical-record?petId=xxx
// Returns the full medical prontuário for a pet: pet identity fields,
// vaccinations, active medications, surgery events, and privacy settings.
// Used by the Petto Find settings panel (owner view) — not the public page.
export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId obrigatório" }, { status: 400 });

  try {
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
      include: {
        vaccinations: { orderBy: { date: "desc" } },
        medications:  { orderBy: { startDate: "desc" } },
        healthEvents: {
          where: { type: "SURGERY" },
          orderBy: { date: "desc" },
        },
        publicProfileSettings: true,
      },
    });

    if (!pet) return NextResponse.json({ error: "Pet não encontrado" }, { status: 404 });

    return NextResponse.json({
      pet: {
        id:                pet.id,
        name:              pet.name,
        species:           pet.species,
        breed:             pet.breed,
        sex:               pet.sex,
        birthDate:         pet.birthDate?.toISOString() ?? null,
        weight:            pet.weight,
        color:             pet.color,
        photoUrl:          pet.photoUrl,
        microchipId:       pet.microchipId,
        allergies:         pet.allergies,
        conditions:        pet.conditions,
        chronicConditions: pet.chronicConditions,
        surgeries:         pet.surgeries,
      },
      vaccinations: pet.vaccinations.map(v => ({
        id:        v.id,
        vaccine:   v.vaccine,
        date:      v.date.toISOString(),
        nextDue:   v.nextDue?.toISOString() ?? null,
        vetName:   v.vetName  ?? null,
        clinicName: v.clinicName ?? null,
        lot:       v.lot      ?? null,
        notes:     v.notes    ?? null,
      })),
      medications: pet.medications.map(m => ({
        id:        m.id,
        name:      m.name,
        dosage:    m.dosage    ?? null,
        frequency: m.frequency ?? null,
        startDate: m.startDate.toISOString(),
        endDate:   m.endDate?.toISOString() ?? null,
        reason:    m.reason    ?? null,
        isActive:  m.isActive,
        vetName:   m.vetName   ?? null,
      })),
      surgeryEvents: pet.healthEvents.map(e => ({
        id:          e.id,
        title:       e.title,
        date:        e.date.toISOString(),
        description: e.description ?? null,
        vetName:     e.vetName     ?? null,
        clinicName:  e.clinicName  ?? null,
        notes:       e.notes       ?? null,
      })),
      settings: pet.publicProfileSettings,
    });
  } catch (err) {
    console.error("medical-record GET", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

// PATCH /api/petto-find/medical-record
// Body: { petId, allergies?, conditions?, chronicConditions?, surgeries? }
// Updates the free-text medical fields directly on Pet.
export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { petId, ...rest } = body;
  if (!petId) return NextResponse.json({ error: "petId obrigatório" }, { status: 400 });

  const allowed = ["allergies", "conditions", "chronicConditions", "surgeries"];
  const data: Record<string, string | null> = {};
  for (const k of allowed) {
    if (k in rest) data[k] = rest[k] ?? null;
  }

  try {
    const pet = await prisma.pet.update({ where: { id: petId }, data });
    return NextResponse.json({
      allergies:         pet.allergies,
      conditions:        pet.conditions,
      chronicConditions: pet.chronicConditions,
      surgeries:         pet.surgeries,
    });
  } catch (err) {
    console.error("medical-record PATCH", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
