/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Petto — Serviço Central de IA (Ollama)
 *
 * Substitui completamente a integração com OpenAI.
 * Sem chave, sem custo, 100% local.
 */

import { ollamaChat, fileToBase64, OllamaOfflineError } from "@/lib/ollama";
import { ASSISTANT_PROMPTS, type SpecialtyId } from "./assistant-prompts";
import { isSpecialistId } from "./assistant-config";
import { SAFETY_DISCLAIMER, validateImage, validateFile, ACCEPTED_IMAGE_TYPES } from "./safety";
import type { OllamaMessage } from "@/lib/ollama";

export { SAFETY_DISCLAIMER };

export interface PetContext {
  petId: string; name: string; species: string; breed: string;
  age: string; sex: string; weight: string; allergies: string;
  conditions: string; medications: string;
  reproductiveStatus?: string; bodyCondition?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  imageDataUrl?: string;
}

export interface AIResult {
  specialty: string; summary: string;
  observations: string[]; limitations: string[]; possibleConcerns: string[];
  urgency: "routine" | "monitor" | "veterinary_follow_up" | "urgent_veterinary_care";
  recommendation: string; requiresVeterinarian: boolean; disclaimer: string;
}

export interface ChatResult {
  content: string;
  result?: AIResult;
}

/** Verifica se a IA está pronta (Ollama não precisa de chave) */
export function checkAIReady(): { ready: boolean; error?: string } {
  return { ready: true };
}

/** Alias para compatibilidade */
export function validateSpecialty(id: string): id is SpecialtyId {
  return isSpecialistId(id);
}

function buildPetContext(pet?: PetContext): string {
  if (!pet) return "";
  return `\n\nCONTEXTO DO PET:
- Nome: ${pet.name}
- Espécie: ${pet.species}
- Raça: ${pet.breed || "não especificada"}
- Idade: ${pet.age || "não especificada"}
- Sexo: ${pet.sex || "não especificado"}
- Peso: ${pet.weight ? pet.weight + " kg" : "não especificado"}
- Alergias: ${pet.allergies || "nenhuma registrada"}
- Condições: ${pet.conditions || "nenhuma registrada"}
- Medicamentos: ${pet.medications || "nenhum registrado"}
${pet.bodyCondition ? `- Condição corporal: ${pet.bodyCondition}` : ""}
${pet.reproductiveStatus ? `- Status reprodutivo: ${pet.reproductiveStatus}` : ""}`;
}

export async function sendChatMessage(params: {
  specialty: SpecialtyId;
  pet?: PetContext;
  messages: ChatMessage[];
  imageFile?: File | null;
}): Promise<ChatResult> {
  const { specialty, pet, messages, imageFile } = params;

  const promptCfg = ASSISTANT_PROMPTS[specialty];
  const systemPrompt = promptCfg.system + buildPetContext(pet);

  const ollamaMessages: OllamaMessage[] = [
    { role: "system", content: systemPrompt },
  ];

  // Histórico (todos menos o último se tiver imagem)
  const historyMessages = imageFile ? messages.slice(0, -1) : messages;
  for (const msg of historyMessages) {
    if (msg.imageDataUrl && msg.imageDataUrl !== "[image]") {
      const b64 = msg.imageDataUrl.replace(/^data:[^;]+;base64,/, "");
      ollamaMessages.push({ role: msg.role, content: msg.content, images: [b64] });
    } else {
      ollamaMessages.push({ role: msg.role, content: msg.content });
    }
  }

  let hasImage = false;

  if (imageFile) {
    const validation = validateImage(imageFile);
    if (!validation.valid) throw new Error(validation.error);
    const b64 = await fileToBase64(imageFile);
    const lastMessage = messages[messages.length - 1];
    const textContent = lastMessage?.content || "Analise esta imagem.";
    const imageInstruction = promptCfg.imageInstruction;
    ollamaMessages.push({
      role: "user",
      content: `${imageInstruction}\n\nMensagem do usuário: ${textContent}`,
      images: [b64],
    });
    hasImage = true;
  }

  try {
    const response = await ollamaChat(ollamaMessages, hasImage);
    const content = response.content;

    // Tenta parsear JSON estruturado
    let result: AIResult | undefined;
    let textContent = content;

    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        result = {
          specialty: parsed.specialty || specialty,
          summary:  parsed.summary || "",
          observations:    Array.isArray(parsed.observations)    ? parsed.observations    : [],
          limitations:     Array.isArray(parsed.limitations)     ? parsed.limitations     : [],
          possibleConcerns:Array.isArray(parsed.possibleConcerns)? parsed.possibleConcerns: [],
          urgency: ["routine","monitor","veterinary_follow_up","urgent_veterinary_care"].includes(parsed.urgency)
            ? parsed.urgency : "routine",
          recommendation:  typeof parsed.recommendation === "string" ? parsed.recommendation : "",
          requiresVeterinarian: parsed.requiresVeterinarian ?? false,
          disclaimer: SAFETY_DISCLAIMER,
        };
        textContent = result.summary || content;
      }
    } catch { /* não é JSON */ }

    return { content: textContent, result };
  } catch (error) {
    if (error instanceof OllamaOfflineError) throw error;
    console.error("ai-service erro:", error);
    if (error instanceof Error) {
      if (error.message.includes("model")) {
        throw new Error(`Modelo não encontrado. Execute: ollama pull ${process.env.OLLAMA_MODEL_VISION || "moondream:latest"}`);
      }
    }
    throw new Error("Análise falhou. Verifique se o Ollama está rodando.");
  }
}

export async function analyzeFile(params: {
  specialty: SpecialtyId;
  pet?: PetContext;
  file: File;
  userMessage?: string;
}): Promise<AIResult> {
  const { specialty, pet, file, userMessage } = params;
  const isImage = ACCEPTED_IMAGE_TYPES.includes(file.type);

  if (isImage) {
    const validation = validateImage(file);
    if (!validation.valid) throw new Error(validation.error);
  } else {
    const validation = validateFile(file);
    if (!validation.valid) throw new Error(validation.error);
  }

  if (isImage) {
    const chatResult = await sendChatMessage({
      specialty, pet,
      messages: [{ role: "user", content: userMessage || "Analise esta imagem." }],
      imageFile: file,
    });
    if (chatResult.result) return chatResult.result;
    return {
      specialty, summary: chatResult.content, observations: [],
      limitations: ["Análise estruturada não disponível."], possibleConcerns: [],
      urgency: "routine", recommendation: "Consulte um veterinário.",
      requiresVeterinarian: false, disclaimer: SAFETY_DISCLAIMER,
    };
  }

  // Documento/PDF — envia como texto
  const text = await file.text().catch(() => `[Arquivo: ${file.name}]`);
  const chatResult = await sendChatMessage({
    specialty, pet,
    messages: [{
      role: "user",
      content: `${userMessage || "Analise este documento."}\n\n--- CONTEÚDO ---\n${text.slice(0, 8000)}\n--- FIM ---`,
    }],
  });

  if (chatResult.result) return chatResult.result;
  return {
    specialty, summary: chatResult.content, observations: [],
    limitations: ["Análise de documento produziu resposta em texto."], possibleConcerns: [],
    urgency: "routine", recommendation: "Consulte um veterinário com os resultados.",
    requiresVeterinarian: false, disclaimer: SAFETY_DISCLAIMER,
  };
}
