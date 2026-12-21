/**
 * Prisma seed — populates the database with:
 * - Local Volta Redonda organizations
 * - Sample adoption animals
 * - Sample donation campaigns
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const orgs = await Promise.all([
    prisma.organization.upsert({
      where: { id: "org-smpda" },
      create: {
        id: "org-smpda",
        name: "Secretaria Municipal de Proteção e Defesa Animal",
        type: "SMPDA",
        description: "Órgão público municipal responsável pela proteção e defesa dos animais em Volta Redonda.",
        city: "Volta Redonda", state: "RJ",
        address: "Volta Redonda, RJ",
        lat: -22.523, lng: -44.104,
        isVerified: true, isActive: true,
      },
      update: {},
    }),
    prisma.organization.upsert({
      where: { id: "org-ccz" },
      create: {
        id: "org-ccz",
        name: "Centro de Controle de Zoonoses — CCZ",
        type: "CCZ",
        description: "Unidade de saúde pública responsável pelo controle de zoonoses e vacinação em Volta Redonda.",
        city: "Volta Redonda", state: "RJ",
        lat: -22.521, lng: -44.101,
        isVerified: true, isActive: true,
      },
      update: {},
    }),
    prisma.organization.upsert({
      where: { id: "org-spa-vr" },
      create: {
        id: "org-spa-vr",
        name: "SPA-VR — Sociedade Protetora dos Animais",
        type: "SHELTER",
        description: "Abrigo para animais resgatados. Realiza adoções e campanhas de castração.",
        city: "Volta Redonda", state: "RJ",
        lat: -22.526, lng: -44.097,
        isVerified: true, isActive: true,
      },
      update: {},
    }),
    prisma.organization.upsert({
      where: { id: "org-vira-lata" },
      create: {
        id: "org-vira-lata",
        name: "ONG Vira-Lata VR",
        type: "NGO",
        description: "ONG dedicada ao resgate e adoção responsável de animais em situação de rua.",
        city: "Volta Redonda", state: "RJ",
        lat: -22.519, lng: -44.109,
        isVerified: true, isActive: true,
      },
      update: {},
    }),
    prisma.organization.upsert({
      where: { id: "org-cia-animal" },
      create: {
        id: "org-cia-animal",
        name: "Cia Animal VR",
        type: "VET_CLINIC",
        description: "Clínica veterinária com foco em cuidados preventivos e emergências.",
        city: "Volta Redonda", state: "RJ",
        lat: -22.524, lng: -44.103,
        phone: "(24) 3340-0000",
        isVerified: true, isActive: true,
      },
      update: {},
    }),
    prisma.organization.upsert({
      where: { id: "org-familia-animal" },
      create: {
        id: "org-familia-animal",
        name: "Família Animal",
        type: "NGO",
        description: "Grupo de voluntários focado em adoção responsável no Sul Fluminense.",
        city: "Volta Redonda", state: "RJ",
        lat: -22.528, lng: -44.099,
        isVerified: true, isActive: true,
      },
      update: {},
    }),
  ]);

  console.log(`✓ ${orgs.length} organizations seeded`);

  const animals = await Promise.all([
    prisma.adoptionAnimal.upsert({
      where: { id: "animal-luna" },
      create: {
        id: "animal-luna",
        organizationId: "org-spa-vr",
        name: "Luna", species: "DOG", breed: "SRD", sex: "FEMALE",
        age: "2 anos", color: "Caramelo",
        description: "Luna é uma cadela dócil e brincalhona. Ótima com crianças.",
        photos: JSON.stringify(["https://images.pexels.com/photos/2023384/pexels-photo-2023384.jpeg"]),
        status: "AVAILABLE",
        isVaccinated: true, isCastrated: true,
        city: "Volta Redonda", state: "RJ",
        contactPhone: "(24) 99900-0001",
      },
      update: {},
    }),
    prisma.adoptionAnimal.upsert({
      where: { id: "animal-biscuit" },
      create: {
        id: "animal-biscuit",
        organizationId: "org-vira-lata",
        name: "Biscuit", species: "CAT", breed: "Persa mix", sex: "MALE",
        age: "1 ano", color: "Laranja e branco",
        description: "Biscuit é um gatinho carinhoso. Perfeito para apartamento.",
        photos: JSON.stringify(["https://images.pexels.com/photos/1741205/pexels-photo-1741205.jpeg"]),
        status: "AVAILABLE",
        isVaccinated: true, isCastrated: false,
        city: "Volta Redonda", state: "RJ",
        contactPhone: "(24) 99900-0002",
      },
      update: {},
    }),
    prisma.adoptionAnimal.upsert({
      where: { id: "animal-theo" },
      create: {
        id: "animal-theo",
        organizationId: "org-familia-animal",
        name: "Theo", species: "DOG", breed: "Labrador mix", sex: "MALE",
        age: "3 anos", color: "Preto",
        description: "Theo é energético e adora passear. Precisa de espaço.",
        photos: JSON.stringify(["https://images.pexels.com/photos/1254140/pexels-photo-1254140.jpeg"]),
        status: "AVAILABLE",
        isVaccinated: true, isCastrated: true,
        city: "Barra Mansa", state: "RJ",
        contactPhone: "(24) 99900-0003",
      },
      update: {},
    }),
  ]);

  console.log(`✓ ${animals.length} adoption animals seeded`);

  const campaigns = await Promise.all([
    prisma.donationCampaign.upsert({
      where: { id: "campaign-emergency" },
      create: {
        id: "campaign-emergency",
        organizationId: "org-spa-vr",
        title: "Tratamento emergencial — SPA-VR",
        description: "Arrecadação para cirurgias e tratamentos de emergência.",
        goal: 5000, raised: 2340,
        status: "ACTIVE", isVerified: true,
      },
      update: {},
    }),
    prisma.donationCampaign.upsert({
      where: { id: "campaign-food" },
      create: {
        id: "campaign-food",
        organizationId: "org-vira-lata",
        title: "Doação de ração — Inverno 2026",
        description: "Campanha para alimentação dos animais abrigados no inverno.",
        goal: 2000, raised: 1100,
        status: "ACTIVE", isVerified: true,
      },
      update: {},
    }),
  ]);

  console.log(`✓ ${campaigns.length} donation campaigns seeded`);
  console.log("✅ Seed complete.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
