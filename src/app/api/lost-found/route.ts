import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  type: z.enum(["LOST", "FOUND"]),
  title: z.string().min(2).max(120),
  description: z.string().max(1000).optional(),
  species: z.enum(["DOG", "CAT", "RABBIT", "BIRD", "FISH", "REPTILE", "RODENT", "OTHER"]),
  breed: z.string().max(80).optional(),
  color: z.string().max(60).optional(),
  sex: z.enum(["MALE", "FEMALE", "UNKNOWN"]).optional(),
  name: z.string().max(60).optional(),
  photos: z.array(z.string().url()).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  address: z.string().max(200).optional(),
  city: z.string().max(80).default("Volta Redonda"),
  date: z.string().datetime().optional(),
  contactName: z.string().max(80).optional(),
  contactPhone: z.string().max(20).optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const species = searchParams.get("species");
  const city = searchParams.get("city");

  const where = {
    status: "OPEN",
    ...(type && { type }),
    ...(species && { species }),
    ...(city && { city: { contains: city } }),
  };

  const posts = await prisma.lostFoundPost.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const parsed = posts.map((p) => ({
    ...p,
    photos: JSON.parse(p.photos || "[]"),
  }));

  return NextResponse.json({ posts: parsed });
}

export async function POST(req: NextRequest) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input.", details: parsed.error.flatten() }, { status: 400 });
    }

    const post = await prisma.lostFoundPost.create({
      data: {
        // @ts-expect-error — augmented session
        userId: session.user.id,
        type: parsed.data.type,
        title: parsed.data.title,
        description: parsed.data.description,
        species: parsed.data.species,
        breed: parsed.data.breed,
        color: parsed.data.color,
        sex: parsed.data.sex,
        name: parsed.data.name,
        photos: JSON.stringify(parsed.data.photos ?? []),
        lat: parsed.data.lat,
        lng: parsed.data.lng,
        address: parsed.data.address,
        city: parsed.data.city,
        date: parsed.data.date ? new Date(parsed.data.date) : new Date(),
        contactName: parsed.data.contactName,
        contactPhone: parsed.data.contactPhone,
      },
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/lost-found]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
