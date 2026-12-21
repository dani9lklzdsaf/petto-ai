/**
 * Petto — Adaptador de compatibilidade OpenAI → Ollama
 *
 * Mantém as funções exportadas para não quebrar código que as importa,
 * mas redireciona tudo para o Ollama local.
 * OPENAI_API_KEY NÃO é mais necessária.
 */

import { isOllamaRunning } from "@/lib/ollama";

/** Sempre retorna "configurado" — Ollama não precisa de chave */
export function isAIConfigured(): boolean {
  return true;
}

/** Retorna o modelo de visão configurado */
export function getModel(): string {
  return process.env.OLLAMA_MODEL_VISION || "moondream:latest";
}

/** Compatibilidade — retorna null (use ollamaChat em vez disso) */
export function getOpenAIClient(): null {
  return null;
}

/** Verifica disponibilidade do Ollama em vez da chave OpenAI */
export async function checkAIAvailable(): Promise<boolean> {
  return isOllamaRunning();
}
