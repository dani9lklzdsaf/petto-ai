/**
 * Petto — Segurança e Validação da IA (PT-BR)
 */

export const MAX_FILE_SIZE    = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_SIZE   = 10 * 1024 * 1024;
export const MAX_PDF_SIZE     = 20 * 1024 * 1024;
export const MAX_CHAT_MESSAGES = 50;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg", "image/png", "image/webp", "image/gif",
];

export const ACCEPTED_DOCUMENT_TYPES = [
  "application/pdf", "text/plain", "text/csv",
];

export const ACCEPTED_FILE_TYPES = [...ACCEPTED_IMAGE_TYPES, ...ACCEPTED_DOCUMENT_TYPES];

export type UrgencyLevel =
  | "routine"
  | "monitor"
  | "veterinary_follow_up"
  | "urgent_veterinary_care";

export const URGENCY_CONFIG: Record<UrgencyLevel, { label: string; color: string; bg: string }> = {
  routine:                { label: "Rotina",                        color: "#34d399", bg: "rgba(52,211,153,0.12)"  },
  monitor:                { label: "Monitorar",                     color: "#fbbf24", bg: "rgba(251,191,36,0.12)"  },
  veterinary_follow_up:   { label: "Consulta Veterinária",          color: "#fb923c", bg: "rgba(251,146,60,0.12)"  },
  urgent_veterinary_care: { label: "Urgência — Atendimento Imediato", color: "#f87171", bg: "rgba(248,113,113,0.12)" },
};

export const EMERGENCY_SIGNS = [
  "dificuldade para respirar", "respiração laboriosa", "colapso",
  "convulsão", "sangramento intenso", "suspeita de envenenamento",
  "ingestão de toxina", "ingestão de corpo estranho",
  "incapacidade de urinar", "abdômen distendido",
  "vômito prolongado", "incapacidade de ficar em pé",
  "gengivas pálidas", "gengivas azuladas", "cianose",
];

export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!file)                             return { valid: false, error: "Nenhum arquivo fornecido." };
  if (file.size > MAX_PDF_SIZE)          return { valid: false, error: "Arquivo muito grande. Máximo 20 MB." };
  if (!ACCEPTED_FILE_TYPES.includes(file.type)) return { valid: false, error: "Tipo de arquivo não suportado." };
  return { valid: true };
}

export function validateImage(file: File): { valid: boolean; error?: string } {
  if (!file)                              return { valid: false, error: "Nenhuma imagem fornecida." };
  if (file.size > MAX_IMAGE_SIZE)         return { valid: false, error: "Imagem muito grande. Máximo 10 MB." };
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return { valid: false, error: "Formato não suportado. Use JPG, PNG, WEBP ou GIF." };
  return { valid: true };
}

export const SAFETY_DISCLAIMER =
  "O Petto fornece informações educacionais e suporte de triagem. Não diagnostica doenças nem substitui o atendimento veterinário. Consulte sempre um médico-veterinário habilitado.";

export const EMERGENCY_MESSAGE =
  "Se o seu animal apresentar sinais de emergência — dificuldade respiratória, colapso, convulsão, sangramento intenso, suspeita de envenenamento ou incapacidade de urinar — leve-o ao veterinário IMEDIATAMENTE. Não aguarde análise da IA.";
