import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const animal = await prisma.adoptionAnimal.findUnique({
    where: { id: params.id },
    include: {
      organization: true,
    },
  });

  if (!animal) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ animal });
}
