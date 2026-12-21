import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updatePetSchema = z.object({
  name: z.string().min(1).max(60).optional(),
  species: z.enum(["DOG", "CAT", "RABBIT", "BIRD", "FISH", "REPTILE", "RODENT", "OTHER"]).optional(),
  breed: z.string().max(80).optional(),
  sex: z.enum(["MALE", "FEMALE", "UNKNOWN"]).optional(),
  birthDate: z.string().datetime().optional().nullable(),
  color: z.string().max(40).optional(),
  weight: z.number().positive().optional(),
  microchipId: z.string().max(20).optional(),
  photoUrl: z.string().url().optional(),
  bio: z.string().max(500).optional(),
});

async function getPetAndVerifyOwner(petId: string, userId: string) {
  const pet = await prisma.pet.findUnique({ where: { id: petId } });
  if (!pet) return { error: "Pet not found.", status: 404 };
  if (pet.ownerId !== userId) return { error: "Forbidden.", status: 403 };
  return { pet };
}

// GET /api/pets/[id] — full pet detail
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  // @ts-expect-error — augmented session
  const { error, status } = await getPetAndVerifyOwner(params.id, session.user.id);
  if (error) return NextResponse.json({ error }, { status });

  const full = await prisma.pet.findUnique({
    where: { id: params.id },
    include: {
      vaccinations: { orderBy: { date: "desc" } },
      medications: { orderBy: { startDate: "desc" } },
      healthEvents: { orderBy: { date: "desc" }, take: 20 },
      insurance: true,
    },
  });

  return NextResponse.json({ pet: full });
}

// PATCH /api/pets/[id] — update pet
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  // @ts-expect-error — augmented session
  const { error, status } = await getPetAndVerifyOwner(params.id, session.user.id);
  if (error) return NextResponse.json({ error }, { status });

  try {
    const body = await req.json();
    const parsed = updatePetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input.", details: parsed.error.flatten() }, { status: 400 });
    }

    const updated = await prisma.pet.update({
      where: { id: params.id },
      data: {
        ...parsed.data,
        birthDate: parsed.data.birthDate ? new Date(parsed.data.birthDate) : undefined,
      },
    });

    return NextResponse.json({ pet: updated });
  } catch (err) {
    console.error("[PATCH /api/pets/[id]]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

// DELETE /api/pets/[id] — soft delete
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  // @ts-expect-error — augmented session
  const { error, status } = await getPetAndVerifyOwner(params.id, session.user.id);
  if (error) return NextResponse.json({ error }, { status });

  await prisma.pet.update({ where: { id: params.id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
