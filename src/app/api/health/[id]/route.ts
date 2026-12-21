import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// DELETE /api/health/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const event = await prisma.healthEvent.findUnique({
    where: { id: params.id },
    include: { pet: { select: { ownerId: true } } },
  });

  if (!event) return NextResponse.json({ error: "Not found." }, { status: 404 });
  // @ts-expect-error — augmented session
  if (event.pet.ownerId !== session.user.id) return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  await prisma.healthEvent.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
