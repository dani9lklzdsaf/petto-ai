import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createPetSchema = z.object({
  name: z.string().min(1).max(60),
  species: z.enum(["DOG", "CAT", "RABBIT", "BIRD", "FISH", "REPTILE", "RODENT", "OTHER"]),
  breed: z.string().max(80).optional(),
  sex: z.enum(["MALE", "FEMALE", "UNKNOWN"]).optional(),
  birthDate: z.string().datetime().optional(),
  color: z.string().max(40).optional(),
  weight: z.number().positive().optional(),
  microchipId: z.string().max(20).optional(),
  photoUrl: z.string().url().optional(),
  bio: z.string().max(500).optional(),
});

// GET /api/pets — list current user's pets
export async function GET() {
  const session = await getAuth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const pets = await prisma.pet.findMany({
    where: {
      // @ts-expect-error — augmented session
      ownerId: session.user.id,
      isActive: true,
    },
    include: {
      vaccinations: { orderBy: { date: "desc" }, take: 1 },
      medications: { where: { isActive: true } },
      insurance: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ pets });
}

// POST /api/pets — create a new pet
export async function POST(req: NextRequest) {
  const session = await getAuth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createPetSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const pet = await prisma.pet.create({
      data: {
        // @ts-expect-error — augmented session
        ownerId: session.user.id,
        name: data.name,
        species: data.species,
        breed: data.breed,
        sex: data.sex,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
        color: data.color,
        weight: data.weight,
        microchipId: data.microchipId,
        photoUrl: data.photoUrl,
        bio: data.bio,
      },
    });

    return NextResponse.json({ pet }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/pets]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
