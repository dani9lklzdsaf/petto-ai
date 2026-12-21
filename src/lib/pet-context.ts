/**
 * Petto — Contexto Centralizado do Animal
 *
 * Lê todas as fontes de dados do localStorage e compila
 * um contexto rico e consistente por animal para uso nas IAs.
 *
 * Funciona no lado do cliente (browser).
 * Nunca mistura informações de animais diferentes.
 */

/* ── Tipos base do localStorage ─────────────────────────────────── */
export interface StoredPet {
  id: string;
  name: string;
  species: string;
  breed?: string;
  sex?: string;
  birthDate?: string;
  weight?: string;
  height?: string;
  color?: string;
  characteristics?: string;
  microchip?: string;
  allergies?: string;
  conditions?: string;
  insurance?: string;
  medications?: string;
  photoUrl?: string;
  healthStatus?: string;
  bodyCondition?: string;
  activityLevel?: string;
  dietType?: string;
  foodRestrictions?: string;
  neuteredStatus?: string;
  reproductiveStatus?: string;
  reproductiveHistory?: string;
  behaviorNotes?: string;
  previousSurgeries?: string;
  chronicConditions?: string;
  vaccinationStatus?: string;
  dentalStatus?: string;
  exerciseRoutine?: string;
}

export interface StoredMedication {
  id: string;
  petId: string;
  name: string;
  dosage?: string;
  frequency?: string;
  startDate?: string;
  endDate?: string;
  reason?: string;
  isActive: boolean;
}

export interface StoredVaccination {
  id: string;
  petId: string;
  vaccine: string;
  date: string;
  nextDue?: string;
  vetName?: string;
  lot?: string;
  notes?: string;
}

export interface StoredWeightEntry {
  id: string;
  petId: string;
  weight: string;
  date: string;
  note?: string;
}

export interface StoredBloodMarker {
  id: string;
  name: string;
  value: string;
  unit: string;
  refLow: string;
  refHigh: string;
  collectionDate: string;
  notes?: string;
}

export interface StoredBloodTest {
  id: string;
  petId: string;
  title: string;
  date: string;
  lab?: string;
  markers: StoredBloodMarker[];
}

export interface StoredHealthEvent {
  id: string;
  petId: string;
  type: string;
  title: string;
  date: string;
  vetName?: string;
  clinicName?: string;
  description?: string;
  notes?: string;
}

export interface StoredMealEntry {
  id: string;
  petId: string;
  food: string;
  amount?: string;
  unit?: string;
  calories?: number;
  mealType?: string;
  date?: string;
}

export interface StoredAiAnalysis {
  id: string;
  petId: string;
  specialist: string;
  date: string;
  rawContent: string;
  findings?: string[];
  assessment?: string;
  toolId?: string;
}

/* ── Contexto rico compilado ─────────────────────────────────────── */
export interface RichPetContext {
  // Identidade
  petId: string;
  name: string;
  species: string;
  breed: string;
  sex: string;
  age: string;
  ageMonths: number;
  birthDate: string;
  weight: string;
  weightKg: number | null;
  color: string;
  microchip: string;
  size: string; // pequeno/médio/grande/gigante

  // Saúde
  allergies: string;
  conditions: string;
  chronicConditions: string;
  previousSurgeries: string;
  neuteredStatus: string;
  reproductiveStatus: string;
  vaccinationStatus: string;
  dentalStatus: string;
  bodyCondition: string;
  activityLevel: string;
  behaviorNotes: string;

  // Medicamentos ativos
  activeMedications: Array<{
    name: string;
    dosage: string;
    frequency: string;
    reason: string;
    startDate: string;
  }>;

  // Vacinas recentes
  recentVaccinations: Array<{
    vaccine: string;
    date: string;
    nextDue: string;
  }>;

  // Peso — tendência
  weightHistory: Array<{ date: string; weight: string }>;
  weightTrend: "estável" | "aumentando" | "diminuindo" | "sem dados";

  // Exames de sangue recentes
  latestBloodTest: StoredBloodTest | null;
  abnormalBloodMarkers: Array<{
    name: string;
    value: string;
    unit: string;
    refLow: string;
    refHigh: string;
    status: "alto" | "baixo";
  }>;

  // Eventos clínicos recentes (últimos 6 meses)
  recentEvents: Array<{
    type: string;
    title: string;
    date: string;
    description: string;
  }>;

  // Nutrição
  dietType: string;
  foodRestrictions: string;
  exerciseRoutine: string;
  characteristics: string;

  // Análises IA anteriores relevantes
  recentAiAnalyses: Array<{
    specialist: string;
    date: string;
    assessment: string;
  }>;
}

/* ── Helpers ────────────────────────────────────────────────────── */
function safe(key: string): unknown[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) || "[]") || [];
  } catch {
    return [];
  }
}

function calcAgeMonths(birthDate?: string): number {
  if (!birthDate) return 0;
  try {
    const diff = Date.now() - new Date(birthDate).getTime();
    return Math.floor(diff / (30.44 * 24 * 60 * 60 * 1000));
  } catch {
    return 0;
  }
}

function formatAge(months: number): string {
  if (months <= 0) return "não informada";
  if (months < 12) return `${months} ${months === 1 ? "mês" : "meses"}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  if (rem === 0) return `${years} ${years === 1 ? "ano" : "anos"}`;
  return `${years}a ${rem}m`;
}

function inferSize(species: string, breed: string, weightKg: number | null): string {
  if (species === "CAT" || species === "GATO") return "médio";
  if (species === "BIRD" || species === "PÁSSARO") return "pequeno";
  if (species === "RABBIT" || species === "COELHO") return "pequeno";
  if (species === "RODENT" || species === "ROEDOR") return "pequeno";
  if (weightKg !== null) {
    if (weightKg < 10) return "pequeno";
    if (weightKg < 25) return "médio";
    if (weightKg < 45) return "grande";
    return "gigante";
  }
  const bigBreeds = ["labrador", "golden", "pastor alemão", "husky", "rottweiler", "dobermann", "great dane", "são bernardo"];
  const smallBreeds = ["chihuahua", "yorkshire", "maltês", "poodle toy", "shih tzu", "lhasa", "pinscher"];
  const bl = breed.toLowerCase();
  if (bigBreeds.some(b => bl.includes(b))) return "grande";
  if (smallBreeds.some(b => bl.includes(b))) return "pequeno";
  return "médio";
}

function markerStatus(m: StoredBloodMarker): "alto" | "baixo" | "normal" {
  const v = parseFloat(m.value);
  const lo = parseFloat(m.refLow);
  const hi = parseFloat(m.refHigh);
  if (isNaN(v) || isNaN(lo) || isNaN(hi)) return "normal";
  if (v > hi) return "alto";
  if (v < lo) return "baixo";
  return "normal";
}

function sixMonthsAgo(): Date {
  const d = new Date();
  d.setMonth(d.getMonth() - 6);
  return d;
}

/* ── Função principal ────────────────────────────────────────────── */
/**
 * Compila o contexto completo de um animal a partir do localStorage.
 * Retorna null se o pet não for encontrado.
 */
export function buildRichPetContext(petId: string): RichPetContext | null {
  const pets = safe("petto_pets") as StoredPet[];
  const pet = pets.find(p => p.id === petId);
  if (!pet) return null;

  const ageMonths = calcAgeMonths(pet.birthDate);
  const weightKg = pet.weight ? parseFloat(pet.weight) : null;

  // Medicamentos
  const allMeds = safe("petto_medications") as StoredMedication[];
  const petMeds = allMeds.filter(m => m.petId === petId);
  const activeMeds = petMeds
    .filter(m => m.isActive)
    .map(m => ({
      name: m.name,
      dosage: m.dosage || "não informada",
      frequency: m.frequency || "não informada",
      reason: m.reason || "não informado",
      startDate: m.startDate || "não informada",
    }));

  // Vacinas
  const allVax = safe("petto_vaccinations") as StoredVaccination[];
  const petVax = allVax
    .filter(v => v.petId === petId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8)
    .map(v => ({
      vaccine: v.vaccine,
      date: v.date,
      nextDue: v.nextDue || "—",
    }));

  // Peso — histórico e tendência
  const allWeights = safe("petto_weights") as StoredWeightEntry[];
  const weightHist = allWeights
    .filter(w => w.petId === petId)
    .sort((a, b) => a.date.localeCompare(b.date));

  let weightTrend: RichPetContext["weightTrend"] = "sem dados";
  if (weightHist.length >= 2) {
    const first = parseFloat(weightHist[0].weight);
    const last = parseFloat(weightHist[weightHist.length - 1].weight);
    if (!isNaN(first) && !isNaN(last)) {
      const diff = last - first;
      if (Math.abs(diff) < 0.5) weightTrend = "estável";
      else if (diff > 0) weightTrend = "aumentando";
      else weightTrend = "diminuindo";
    }
  }

  // Exames de sangue
  const allBlood = safe("petto_bloodtests") as StoredBloodTest[];
  const petBlood = allBlood
    .filter(b => b.petId === petId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const latestBloodTest = petBlood[0] ?? null;

  const abnormalMarkers = latestBloodTest
    ? latestBloodTest.markers
        .filter(m => markerStatus(m) !== "normal")
        .map(m => ({
          name: m.name,
          value: m.value,
          unit: m.unit,
          refLow: m.refLow,
          refHigh: m.refHigh,
          status: markerStatus(m) as "alto" | "baixo",
        }))
    : [];

  // Eventos clínicos recentes (6 meses)
  const allEvents = safe("petto_events") as StoredHealthEvent[];
  const cutoff = sixMonthsAgo();
  const recentEvents = allEvents
    .filter(e => e.petId === petId && new Date(e.date) >= cutoff)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10)
    .map(e => ({
      type: e.type,
      title: e.title,
      date: e.date,
      description: e.description || e.notes || "",
    }));

  // Análises IA anteriores
  const allAnalyses = safe(`petto_ai_analyses_${petId}`) as StoredAiAnalysis[];
  const recentAnalyses = allAnalyses
    .slice(0, 5)
    .map(a => ({
      specialist: a.specialist,
      date: a.date.split("T")[0],
      assessment: a.assessment || a.rawContent.slice(0, 300),
    }));

  return {
    petId,
    name: pet.name,
    species: pet.species,
    breed: pet.breed || "não especificada",
    sex: pet.sex === "MALE" ? "macho" : pet.sex === "FEMALE" ? "fêmea" : "não informado",
    age: formatAge(ageMonths),
    ageMonths,
    birthDate: pet.birthDate || "",
    weight: weightHist.length > 0 ? weightHist[weightHist.length - 1].weight : (pet.weight || ""),
    weightKg,
    color: pet.color || "",
    microchip: pet.microchip || "",
    size: inferSize(pet.species, pet.breed || "", weightKg),

    allergies: pet.allergies || "nenhuma registrada",
    conditions: pet.conditions || "nenhuma registrada",
    chronicConditions: pet.chronicConditions || "nenhuma registrada",
    previousSurgeries: pet.previousSurgeries || "nenhuma registrada",
    neuteredStatus: pet.neuteredStatus || "não informado",
    reproductiveStatus: pet.reproductiveStatus || "",
    vaccinationStatus: pet.vaccinationStatus || "",
    dentalStatus: pet.dentalStatus || "",
    bodyCondition: pet.bodyCondition || "",
    activityLevel: pet.activityLevel || "",
    behaviorNotes: pet.behaviorNotes || "",

    activeMedications: activeMeds,
    recentVaccinations: petVax,
    weightHistory: weightHist.slice(-6).map(w => ({ date: w.date, weight: w.weight })),
    weightTrend,
    latestBloodTest,
    abnormalBloodMarkers: abnormalMarkers,
    recentEvents,
    dietType: pet.dietType || "",
    foodRestrictions: pet.foodRestrictions || "",
    exerciseRoutine: pet.exerciseRoutine || "",
    characteristics: pet.characteristics || "",
    recentAiAnalyses: recentAnalyses,
  };
}

/**
 * Serializa o contexto para string de prompt.
 * Inclui apenas os dados relevantes para a especialidade solicitada.
 */
export function serializeContextForPrompt(
  ctx: RichPetContext,
  specialty: string
): string {
  const lines: string[] = [
    "═══════════════════════════════════════════",
    "PRONTUÁRIO DO ANIMAL — USE ESSES DADOS NA ANÁLISE",
    "═══════════════════════════════════════════",
    "",
    "▸ IDENTIFICAÇÃO",
    `  Nome: ${ctx.name}`,
    `  Espécie: ${ctx.species}`,
    `  Raça: ${ctx.breed}`,
    `  Sexo: ${ctx.sex}`,
    `  Idade: ${ctx.age}`,
    `  Peso atual: ${ctx.weight ? ctx.weight + " kg" : "não registrado"}`,
    `  Porte: ${ctx.size}`,
    `  Castração: ${ctx.neuteredStatus}`,
  ];

  if (ctx.color) lines.push(`  Pelagem/cor: ${ctx.color}`);

  // Sempre inclui dados médicos base
  lines.push("", "▸ HISTÓRICO CLÍNICO");
  lines.push(`  Alergias: ${ctx.allergies}`);
  lines.push(`  Condições ativas: ${ctx.conditions}`);
  lines.push(`  Condições crônicas: ${ctx.chronicConditions}`);
  lines.push(`  Cirurgias anteriores: ${ctx.previousSurgeries}`);
  if (ctx.dentalStatus) lines.push(`  Saúde dental: ${ctx.dentalStatus}`);
  if (ctx.bodyCondition) lines.push(`  Condição corporal: ${ctx.bodyCondition}`);
  if (ctx.activityLevel) lines.push(`  Nível de atividade: ${ctx.activityLevel}`);

  // Medicamentos — sempre relevantes
  if (ctx.activeMedications.length > 0) {
    lines.push("", "▸ MEDICAMENTOS EM USO");
    ctx.activeMedications.forEach(m => {
      lines.push(`  • ${m.name} — ${m.dosage} — ${m.frequency}`);
      if (m.reason && m.reason !== "não informado") lines.push(`    Motivo: ${m.reason}`);
    });
  } else {
    lines.push("", "▸ MEDICAMENTOS: nenhum registrado");
  }

  // Vacinas — relevantes para geral/vacinação
  const vaxRelevant = ["vaccination", "general_health", "geral"].some(s => specialty.includes(s));
  if (vaxRelevant || ctx.recentVaccinations.length > 0) {
    lines.push("", "▸ VACINAÇÃO RECENTE");
    if (ctx.recentVaccinations.length > 0) {
      ctx.recentVaccinations.forEach(v => {
        lines.push(`  • ${v.vaccine} — aplicada ${v.date}${v.nextDue !== "—" ? ` / próxima: ${v.nextDue}` : ""}`);
      });
    } else {
      lines.push(`  Status geral: ${ctx.vaccinationStatus || "não informado"}`);
    }
  }

  // Peso — tendência
  if (ctx.weightHistory.length > 0) {
    lines.push("", "▸ EVOLUÇÃO DE PESO");
    lines.push(`  Tendência: ${ctx.weightTrend}`);
    const last3 = ctx.weightHistory.slice(-3);
    last3.forEach(w => lines.push(`  • ${w.date}: ${w.weight} kg`));
  }

  // Exames de sangue — relevantes para geral/documentos/hemograma
  const bloodRelevant = ["general", "documents", "nutrition", "weight"].some(s => specialty.includes(s));
  if (ctx.latestBloodTest && bloodRelevant) {
    lines.push("", "▸ ÚLTIMO HEMOGRAMA");
    lines.push(`  Realizado em: ${ctx.latestBloodTest.date} — Lab: ${ctx.latestBloodTest.lab || "—"}`);
    if (ctx.abnormalBloodMarkers.length > 0) {
      lines.push(`  Valores alterados:`);
      ctx.abnormalBloodMarkers.forEach(m => {
        lines.push(`  • ${m.name}: ${m.value} ${m.unit} [ref: ${m.refLow}–${m.refHigh}] → ${m.status.toUpperCase()}`);
      });
    } else {
      lines.push(`  Sem valores fora do intervalo de referência.`);
    }
  }

  // Eventos recentes
  if (ctx.recentEvents.length > 0) {
    lines.push("", "▸ EVENTOS CLÍNICOS RECENTES (últimos 6 meses)");
    ctx.recentEvents.slice(0, 5).forEach(e => {
      lines.push(`  • [${e.date}] ${e.type}: ${e.title}`);
      if (e.description) lines.push(`    ${e.description.slice(0, 150)}`);
    });
  }

  // Nutrição — relevante para nutrição/peso/geral
  const nutRelevant = ["nutrition", "weight", "general", "behavior"].some(s => specialty.includes(s));
  if (nutRelevant) {
    lines.push("", "▸ ALIMENTAÇÃO E NUTRIÇÃO");
    if (ctx.dietType)        lines.push(`  Tipo de dieta: ${ctx.dietType}`);
    if (ctx.foodRestrictions) lines.push(`  Restrições alimentares: ${ctx.foodRestrictions}`);
    if (ctx.exerciseRoutine)  lines.push(`  Rotina de exercício: ${ctx.exerciseRoutine}`);
  }

  // Comportamento — relevante para comportamento/geral
  if (ctx.behaviorNotes && ["behavior", "general"].some(s => specialty.includes(s))) {
    lines.push("", "▸ COMPORTAMENTO");
    lines.push(`  ${ctx.behaviorNotes}`);
  }

  // Análises IA anteriores — só se houver
  if (ctx.recentAiAnalyses.length > 0) {
    lines.push("", "▸ ANÁLISES IA ANTERIORES");
    ctx.recentAiAnalyses.slice(0, 3).forEach(a => {
      lines.push(`  • [${a.date}] ${a.specialist}: ${a.assessment.slice(0, 200)}`);
    });
  }

  lines.push("", "═══════════════════════════════════════════");
  lines.push("Use esses dados para personalizar sua análise.");
  lines.push("Não invente informações ausentes.");
  lines.push("═══════════════════════════════════════════");

  return lines.join("\n");
}

/**
 * Versão simplificada do contexto para envio via API (FormData).
 * Serializa os campos mais importantes sem o bloco de formatação.
 */
export function buildApiContext(ctx: RichPetContext): Record<string, string> {
  return {
    petId: ctx.petId,
    name: ctx.name,
    species: ctx.species,
    breed: ctx.breed,
    age: ctx.age,
    sex: ctx.sex,
    weight: ctx.weight,
    size: ctx.size,
    allergies: ctx.allergies,
    conditions: ctx.conditions,
    chronicConditions: ctx.chronicConditions,
    previousSurgeries: ctx.previousSurgeries,
    neuteredStatus: ctx.neuteredStatus,
    bodyCondition: ctx.bodyCondition,
    activityLevel: ctx.activityLevel,
    activeMedications: ctx.activeMedications.map(m => `${m.name} (${m.dosage} ${m.frequency})`).join("; ") || "nenhum",
    recentVaccinations: ctx.recentVaccinations.slice(0, 4).map(v => v.vaccine).join(", ") || "sem registro",
    weightTrend: ctx.weightTrend,
    dietType: ctx.dietType,
    foodRestrictions: ctx.foodRestrictions,
    abnormalBloodMarkers: ctx.abnormalBloodMarkers.map(m => `${m.name}: ${m.value}${m.unit} (${m.status})`).join("; ") || "",
    recentEvents: ctx.recentEvents.slice(0, 3).map(e => `${e.type}: ${e.title} (${e.date})`).join("; ") || "",
  };
}
