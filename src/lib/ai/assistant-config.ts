/**
 * Petto — Configuração dos Especialistas em IA
 * Labels e descrições em PT-BR.
 */

import type { SpecialtyId } from "./assistant-prompts";

export interface SpecialistConfig {
  id: SpecialtyId;
  label: string;
  shortLabel: string;
  description: string;
  emoji: string;
  acceptTypes: string[];
  supportsImage: boolean;
  supportsDocument: boolean;
  supportsChat: boolean;
  color: string;
}

export const SPECIALISTS: Record<SpecialtyId, SpecialistConfig> = {
  general_health: {
    id: "general_health",
    label: "Saúde Geral",
    shortLabel: "Geral",
    description: "Sintomas, histórico clínico, exames e análise integrada de saúde.",
    emoji: "🩺",
    acceptTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"],
    supportsImage: true, supportsDocument: true, supportsChat: true,
    color: "#60a5fa",
  },
  oral_health: {
    id: "oral_health",
    label: "Saúde Oral e Dental",
    shortLabel: "Dental",
    description: "Dentes, gengivas, tártaro, hálito e alterações orais visíveis. Fotos não avaliam abaixo da gengiva.",
    emoji: "🦷",
    acceptTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    supportsImage: true, supportsDocument: true, supportsChat: true,
    color: "#34d399",
  },
  dermatology: {
    id: "dermatology",
    label: "Dermatologia",
    shortLabel: "Pele",
    description: "Irritações, feridas, queda de pelo e alterações visíveis na pele.",
    emoji: "🐾",
    acceptTypes: ["image/jpeg", "image/png", "image/webp"],
    supportsImage: true, supportsDocument: false, supportsChat: true,
    color: "#fbbf24",
  },
  ophthalmology: {
    id: "ophthalmology",
    label: "Oftalmologia",
    shortLabel: "Olhos",
    description: "Vermelhidão, secreção, opacidade e alterações oculares visíveis.",
    emoji: "👁️",
    acceptTypes: ["image/jpeg", "image/png", "image/webp"],
    supportsImage: true, supportsDocument: false, supportsChat: true,
    color: "#60a5fa",
  },
  otology: {
    id: "otology",
    label: "Otologia (Ouvidos)",
    shortLabel: "Ouvidos",
    description: "Secreção, vermelhidão, odor e sintomas auriculares.",
    emoji: "👂",
    acceptTypes: ["image/jpeg", "image/png", "image/webp"],
    supportsImage: true, supportsDocument: false, supportsChat: true,
    color: "#f472b6",
  },
  paws_nails: {
    id: "paws_nails",
    label: "Patas e Unhas",
    shortLabel: "Patas",
    description: "Coxins, unhas, cortes e alterações visíveis nas patas.",
    emoji: "🐾",
    acceptTypes: ["image/jpeg", "image/png", "image/webp"],
    supportsImage: true, supportsDocument: false, supportsChat: true,
    color: "#a78bfa",
  },
  mobility: {
    id: "mobility",
    label: "Mobilidade e Movimento",
    shortLabel: "Mobilidade",
    description: "Marcha, postura, rigidez e alterações de movimento.",
    emoji: "🏃",
    acceptTypes: ["image/jpeg", "image/png", "image/webp"],
    supportsImage: true, supportsDocument: false, supportsChat: true,
    color: "#fb923c",
  },
  nutrition: {
    id: "nutrition",
    label: "Nutrição e Alimentação",
    shortLabel: "Nutrição",
    description: "Rótulos de alimentos, segurança alimentar, dieta e orientação nutricional.",
    emoji: "🍎",
    acceptTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain"],
    supportsImage: true, supportsDocument: true, supportsChat: true,
    color: "#34d399",
  },
  weight_condition: {
    id: "weight_condition",
    label: "Peso e Condição Corporal",
    shortLabel: "Peso",
    description: "Escore de condição corporal, tendência de peso e contexto nutricional.",
    emoji: "⚖️",
    acceptTypes: ["image/jpeg", "image/png", "image/webp"],
    supportsImage: true, supportsDocument: false, supportsChat: true,
    color: "#fbbf24",
  },
  vaccination: {
    id: "vaccination",
    label: "Vacinação e Prevenção",
    shortLabel: "Vacinas",
    description: "Calendário vacinal, registros, atrasos e medicina preventiva.",
    emoji: "💉",
    acceptTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    supportsImage: true, supportsDocument: true, supportsChat: true,
    color: "#60a5fa",
  },
  behavior: {
    id: "behavior",
    label: "Comportamento Animal",
    shortLabel: "Comportamento",
    description: "Mudanças comportamentais, ansiedade, agressividade e fatores ambientais.",
    emoji: "🧠",
    acceptTypes: ["image/jpeg", "image/png", "image/webp"],
    supportsImage: true, supportsDocument: false, supportsChat: true,
    color: "#a78bfa",
  },
  reproductive: {
    id: "reproductive",
    label: "Saúde Reprodutiva",
    shortLabel: "Reprodutiva",
    description: "Status reprodutivo, ciclo estral, gestação e histórico reprodutivo.",
    emoji: "🌸",
    acceptTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    supportsImage: true, supportsDocument: true, supportsChat: true,
    color: "#f472b6",
  },
  documents: {
    id: "documents",
    label: "Documentos e Laudos",
    shortLabel: "Laudos",
    description: "PDFs, hemogramas, prescrições e interpretação de resultados laboratoriais.",
    emoji: "📄",
    acceptTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain", "text/csv"],
    supportsImage: true, supportsDocument: true, supportsChat: true,
    color: "#94a3b8",
  },
};

export const SPECIALIST_LIST = Object.values(SPECIALISTS);

export function getSpecialist(id: string): SpecialistConfig | undefined {
  return SPECIALISTS[id as SpecialtyId];
}

export function isSpecialistId(id: string): id is SpecialtyId {
  return id in SPECIALISTS;
}
