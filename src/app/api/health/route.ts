import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const HEALTH_EVENT_TYPES = [
  "CONSULTATION", "VACCINATION", "MEDICATION_START", "MEDICATION_END",
  "BLOOD_TEST", "EXAM", "SURGERY", "DENTAL", "DENTAL_AI", "STOOL_AI",
  "FOOD_SCAN", "OTHER",
] as const;

const createEventSchema = z.object({
  petId: z.string().cuid(),
  type: z.enum(HEALTH_EVENT_TYPES),
  title: z.string().min(1).max(120),
  description: z.string().max(1000).optional(),
  date: z.string().datetime().optional(),
  vetName: z.string().max(80).optional(),
  clinicName: z.string().max(80).optional(),
  attachments: z.array(z.string().url()).optional(),
  aiResult: z.record(z.string(), z.unknown()).optional(),
  notes: z.string().max(500).optional(),
});

// GET /api/health?petId=xxx
export async function GET(req: NextRequest) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const petId = searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId is required." }, { status: 400 });

  const pet = await prisma.pet.findUnique({ where: { id: petId }, select: { ownerId: true } });
  if (!pet) return NextResponse.json({ error: "Pet not found." }, { status: 404 });
  // @ts-expect-error — augmented session
  if (pet.ownerId !== session.user.id) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const events = await prisma.healthEvent.findMany({
    where: { petId },
    orderBy: { date: "desc" },
  });

  // Parse attachments/aiResult back to objects
  const parsed = events.map((e) => ({
    ...e,
    attachments: JSON.parse(e.attachments || "[]"),
    aiResult: e.aiResult ? JSON.parse(e.aiResult) : null,
  }));

  return NextResponse.json({ events: parsed });
}

// POST /api/health
export async function POST(req: NextRequest) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input.", details: parsed.error.flatten() }, { status: 400 });
    }

    const pet = await prisma.pet.findUnique({ where: { id: parsed.data.petId }, select: { ownerId: true } });
    if (!pet) return NextResponse.json({ error: "Pet not found." }, { status: 404 });
    // @ts-expect-error — augmented session
    if (pet.ownerId !== session.user.id) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

    const event = await prisma.healthEvent.create({
      data: {
        petId: parsed.data.petId,
        // @ts-expect-error — augmented session
        userId: session.user.id,
        type: parsed.data.type,
        title: parsed.data.title,
        description: parsed.data.description,
        date: parsed.data.date ? new Date(parsed.data.date) : new Date(),
        vetName: parsed.data.vetName,
        clinicName: parsed.data.clinicName,
        attachments: JSON.stringify(parsed.data.attachments ?? []),
        aiResult: parsed.data.aiResult ? JSON.stringify(parsed.data.aiResult) : null,
        notes: parsed.data.notes,
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/health]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
