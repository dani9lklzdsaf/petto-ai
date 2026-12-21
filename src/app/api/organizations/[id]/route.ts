import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const org = await prisma.organization.findUnique({
    where: { id: params.id, isActive: true },
    include: {
      adoptionAnimals: {
        where: { status: "AVAILABLE" },
        take: 6,
        orderBy: { createdAt: "desc" },
      },
      donations: {
        where: { status: "ACTIVE" },
        take: 3,
      },
    },
  });

  if (!org) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ organization: org });
}

// PATCH /api/organizations/[id] — admin only
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  // @ts-expect-error — augmented session
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  try {
    const body = await req.json();
    const org = await prisma.organization.update({
      where: { id: params.id },
      data: body,
    });
    return NextResponse.json({ organization: org });
  } catch (err) {
    console.error("[PATCH /api/organizations/[id]]", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}

// DELETE /api/organizations/[id] — soft delete, admin only
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getAuth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  // @ts-expect-error — augmented session
  if (session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden." }, { status: 403 });

  await prisma.organization.update({ where: { id: params.id }, data: { isActive: false } });
  return NextResponse.json({ success: true });
}
