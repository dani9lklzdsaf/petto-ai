import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const appUrl = () =>
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

// GET /api/petto-find/identification?petId=xxx
// Returns or auto-creates the PetIdentification record for a pet.
export async function GET(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId obrigatório" }, { status: 400 });

  try {
    let ident = await prisma.petIdentification.findUnique({ where: { petId } });
    if (!ident) {
      ident = await prisma.petIdentification.create({
        data: {
          petId,
          // NFC URL uses the raw petId so it always resolves even without a publicToken lookup
          nfcUrl: `${appUrl()}/nfc/${petId}`,
          isActive: true,
        },
      });
    }
    return NextResponse.json(ident);
  } catch (err) {
    console.error("identification GET", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

// POST /api/petto-find/identification
// Body: { petId } — rotates the QR token (invalidates old QR codes).
export async function POST(req: NextRequest) {
  const { petId } = await req.json();
  if (!petId) return NextResponse.json({ error: "petId obrigatório" }, { status: 400 });

  try {
    const ident = await prisma.petIdentification.upsert({
      where: { petId },
      update: { qrToken: crypto.randomUUID(), isActive: true },
      create: {
        petId,
        nfcUrl: `${appUrl()}/nfc/${petId}`,
        isActive: true,
      },
    });
    return NextResponse.json(ident);
  } catch (err) {
    console.error("identification POST", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

// PATCH /api/petto-find/identification
// Body: { petId, isActive: boolean }
// Activates or deactivates a tag. When isActive=false the public route returns 404.
export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { petId, isActive } = body;
  if (!petId || isActive == null) {
    return NextResponse.json({ error: "petId e isActive obrigatórios" }, { status: 400 });
  }

  try {
    const ident = await prisma.petIdentification.upsert({
      where: { petId },
      update: { isActive: Boolean(isActive) },
      create: {
        petId,
        nfcUrl: `${appUrl()}/nfc/${petId}`,
        isActive: Boolean(isActive),
      },
    });
    return NextResponse.json(ident);
  } catch (err) {
    console.error("identification PATCH", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

// DELETE /api/petto-find/identification?petId=xxx
// Permanently removes the identification record (tag completely unlinked).
export async function DELETE(req: NextRequest) {
  const petId = req.nextUrl.searchParams.get("petId");
  if (!petId) return NextResponse.json({ error: "petId obrigatório" }, { status: 400 });

  try {
    await prisma.petIdentification.delete({ where: { petId } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("identification DELETE", err);
    // If record didn't exist, treat as success
    return NextResponse.json({ ok: true });
  }
}
