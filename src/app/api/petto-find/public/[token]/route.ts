import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/petto-find/public/[token]
// token = petId (legacy) OR publicToken OR qrToken from PetIdentification.
// No auth required — this is the public finder-facing endpoint.
// Side-effects: records the scan as a LocationRecord; updates lastSeen if pet is lost.
export async function GET(
  req: NextRequest,
  { params }: { params: { token: string } }
) {
  const { token } = params;
  const source = req.nextUrl.searchParams.get("source") ?? "NFC_SCAN";
  const lat    = req.nextUrl.searchParams.get("lat");
  const lng    = req.nextUrl.searchParams.get("lng");

  try {
    // ── Resolve token → petId ──────────────────────────────────────
    let petId: string | null = null;
    let tagActive = true;

    const ident = await prisma.petIdentification.findFirst({
      where: { OR: [{ publicToken: token }, { qrToken: token }] },
    });

    if (ident) {
      // Enforce tag active/inactive status
      if (!ident.isActive) {
        return NextResponse.json(
          { error: "Esta tag foi desvinculada. Entre em contato com o tutor." },
          { status: 410 } // 410 Gone — tag deliberately revoked
        );
      }
      petId = ident.petId;
    } else {
      // Legacy path: token IS the petId. Check if there's an identification record
      // that is explicitly deactivated for this petId.
      const legacyIdent = await prisma.petIdentification.findUnique({ where: { petId: token } });
      if (legacyIdent && !legacyIdent.isActive) {
        tagActive = false;
        return NextResponse.json(
          { error: "Esta tag foi desvinculada. Entre em contato com o tutor." },
          { status: 410 }
        );
      }
      // Try resolving as petId directly
      const pet = await prisma.pet.findUnique({ where: { id: token }, select: { id: true } });
      if (pet) petId = pet.id;
    }

    if (!petId) {
      return NextResponse.json({ error: "Pet não encontrado" }, { status: 404 });
    }

    // ── Record scan ───────────────────────────────────────────────
    if (lat && lng) {
      const scanSource = source === "QR_SCAN" ? "QR_SCAN" : "NFC_SCAN";
      await prisma.locationRecord.create({
        data: { petId, lat: Number(lat), lng: Number(lng), source: scanSource },
      });

      // Update lastSeen if the pet is currently reported lost
      const emergency = await prisma.emergencyStatus.findUnique({ where: { petId } });
      if (emergency?.isLost) {
        await prisma.emergencyStatus.update({
          where: { petId },
          data: {
            lastSeenLat: Number(lat),
            lastSeenLng: Number(lng),
            lastSeenAt: new Date(),
          },
        });
      }
    }

    // ── Fetch pet + all related health data ───────────────────────
    const pet = await prisma.pet.findUnique({
      where: { id: petId },
      include: {
        vaccinations: { orderBy: { date: "desc" }, take: 6 },
        medications:  { where: { isActive: true }, orderBy: { startDate: "desc" } },
        healthEvents: {
          where: { type: "SURGERY" },
          orderBy: { date: "desc" },
          take: 10,
        },
        emergencyStatus: true,
        publicProfileSettings: true,
      },
    });

    if (!pet) return NextResponse.json({ error: "Pet não encontrado" }, { status: 404 });

    const s = pet.publicProfileSettings;

    // ── Build privacy-filtered response ───────────────────────────
    // Guard helper: show by default (opt-out) unless the flag is explicitly false.
    const show  = (flag: boolean | null | undefined) => flag !== false;
    // Hidden by default (opt-in): show only when explicitly true.
    const showOpt = (flag: boolean | null | undefined) => flag === true;

    const response = {
      id:          petId,
      tagActive,

      // Identity
      name:        show(s?.showName)   ? pet.name            : "🐾",
      species:     pet.species,
      breed:       show(s?.showBreed)  ? (pet.breed ?? null) : null,
      sex:         pet.sex,
      birthDate:   show(s?.showAge)    ? (pet.birthDate?.toISOString() ?? null) : null,
      weight:      showOpt(s?.showWeight)     ? pet.weight        : null,
      color:       pet.color,
      photoUrl:    show(s?.showPhoto)  ? (pet.photoUrl ?? null) : null,
      microchipId: showOpt(s?.showMicrochip) ? (pet.microchipId ?? null) : null,

      // Medical — stored directly on Pet
      allergies:         show(s?.showAllergies)         ? (pet.allergies ?? null)         : null,
      conditions:        show(s?.showConditions)        ? (pet.conditions ?? null)        : null,
      chronicConditions: show(s?.showChronicConditions) ? (pet.chronicConditions ?? null) : null,
      surgeries:         showOpt(s?.showSurgeries)      ? (pet.surgeries ?? null)         : null,

      // Emergency
      isLost:        pet.emergencyStatus?.isLost        ?? false,
      emergencyNote: s?.emergencyNote                   ?? null,
      lastSeenLat:   pet.emergencyStatus?.lastSeenLat   ?? null,
      lastSeenLng:   pet.emergencyStatus?.lastSeenLng   ?? null,
      lastSeenAt:    pet.emergencyStatus?.lastSeenAt?.toISOString() ?? null,

      // Contacts (stored in PublicProfileSettings, not on User/Pet)
      tutorName:   show(s?.showTutorName)  ? (s?.tutorName  ?? null) : null,
      contactPhone: show(s?.showTutorPhone) ? (s?.tutorPhone ?? null) : null,
      vetName:     showOpt(s?.showVetPhone) ? (s?.vetName    ?? null) : null,
      vetPhone:    showOpt(s?.showVetPhone) ? (s?.vetPhone   ?? null) : null,

      // Health records
      vaccinations: show(s?.showVaccinations)
        ? pet.vaccinations.map(v => ({
            vaccine:  v.vaccine,
            date:     v.date.toISOString(),
            nextDue:  v.nextDue?.toISOString() ?? null,
            vetName:  v.vetName ?? null,
          }))
        : [],

      medications: show(s?.showMedications)
        ? pet.medications.map(m => ({
            name:      m.name,
            dosage:    m.dosage    ?? null,
            frequency: m.frequency ?? null,
            reason:    m.reason    ?? null,
          }))
        : [],

      // Surgery events from HealthEvent table (SURGERY type)
      surgeryEvents: showOpt(s?.showSurgeries)
        ? pet.healthEvents.map(e => ({
            title:       e.title,
            date:        e.date.toISOString(),
            description: e.description ?? null,
            vetName:     e.vetName     ?? null,
            clinicName:  e.clinicName  ?? null,
          }))
        : [],
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("public token GET", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
