import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/adoption — public list
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const species = searchParams.get("species");
  const status = searchParams.get("status") ?? "AVAILABLE";
  const city = searchParams.get("city");
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = Math.min(50, parseInt(searchParams.get("limit") ?? "12"));
  const skip = (page - 1) * limit;

  const where = {
    status,
    ...(species && { species }),
    ...(city && { city: { contains: city } }),
  };

  const [animals, total] = await Promise.all([
    prisma.adoptionAnimal.findMany({
      where,
      include: {
        organization: {
          select: { id: true, name: true, city: true, isVerified: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.adoptionAnimal.count({ where }),
  ]);

  // Parse photos JSON string back to array
  const parsed = animals.map((a) => ({
    ...a,
    photos: JSON.parse(a.photos || "[]"),
  }));

  return NextResponse.json({
    animals: parsed,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}
