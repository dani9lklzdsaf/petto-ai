import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/organizations
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const city = searchParams.get("city");
  const onlyVerified = searchParams.get("verified") === "true";

  const where = {
    isActive: true,
    ...(type && { type }),
    ...(city && { city: { contains: city } }),
    ...(onlyVerified && { isVerified: true }),
  };

  const organizations = await prisma.organization.findMany({
    where,
    select: {
      id: true,
      name: true,
      type: true,
      description: true,
      address: true,
      city: true,
      state: true,
      phone: true,
      email: true,
      website: true,
      instagram: true,
      lat: true,
      lng: true,
      logoUrl: true,
      isVerified: true,
    },
    orderBy: [{ isVerified: "desc" }, { name: "asc" }],
  });

  return NextResponse.json({ organizations });
}

// POST /api/organizations — admin only
export async function POST(req: NextRequest) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  // @ts-expect-error — augmented session
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  const createSchema = z.object({
    name: z.string().min(2).max(120),
    type: z.string(),
    description: z.string().max(1000).optional(),
    address: z.string().max(200).optional(),
    city: z.string().max(80).default("Volta Redonda"),
    state: z.string().max(2).default("RJ"),
    phone: z.string().max(20).optional(),
    email: z.string().email().optional(),
    website: z.string().url().optional(),
    instagram: z.string().max(60).optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
    logoUrl: z.string().url().optional(),
    isVerified: z.boolean().default(false),
  });

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input.", details: parsed.error.flatten() }, { status: 400 });
    }
    const org = await prisma.organization.create({ data: parsed.data });
    return NextResponse.json({ organization: org }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/organizations]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
