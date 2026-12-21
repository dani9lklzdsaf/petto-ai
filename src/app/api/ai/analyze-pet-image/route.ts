import { NextRequest, NextResponse } from "next/server";
import { ollamaChat, fileToBase64, OllamaOfflineError } from "@/lib/ollama";
import type { OllamaMessage } from "@/lib/ollama";

const ANALYSIS_PROMPTS: Record<string, string> = {
  food: `Você é um assistente de nutrição veterinária. Analise o alimento nesta imagem para segurança de pets.
Responda em JSON:
{
  "type": "food",
  "observations": ["observação 1"],
  "identifiedItems": ["item 1"],
  "possibleConcerns": ["preocupação 1"],
  "allergenWarnings": [],
  "confidence": 75,
  "riskLevel": "none",
  "summary": "resumo",
  "recommendation": "recomendação",
  "disclaimer": "Triagem educacional — não substitui avaliação veterinária."
}
Use linguagem cautelosa. Nunca afirme ingredientes que não consegue confirmar visualmente.`,

  digestive: `Você é um educador de saúde veterinária. Analise a amostra fecal/fezes visível nesta imagem.
Responda em JSON:
{
  "type": "digestive",
  "observations": ["cor, consistência, características notáveis"],
  "possibleConcerns": ["apenas achados visíveis — sem diagnóstico"],
  "confidence": 70,
  "riskLevel": "low",
  "summary": "resumo das características visíveis",
  "recommendation": "recomendação",
  "disclaimer": "Análise de fezes não diagnostica doenças. Consulte um veterinário para alterações persistentes."
}
NÃO diagnostique parasitas, disbiose, DII ou infecção.`,

  oral: `Você é um educador de saúde bucal veterinária. Analise a cavidade oral visível nesta imagem.
Responda em JSON:
{
  "type": "oral",
  "observations": ["placa, tártaro, cor da gengiva, inchaço"],
  "possibleConcerns": ["apenas achados visíveis — sem diagnóstico"],
  "confidence": 72,
  "riskLevel": "low",
  "summary": "resumo",
  "recommendation": "recomendação",
  "disclaimer": "Triagem visual não substitui exame odontológico profissional sob anestesia."
}`,

  skin_coat: `Você é um educador de dermatologia veterinária. Analise a pele e pelagem visíveis nesta imagem.
Responda em JSON:
{
  "type": "skin_coat",
  "observations": ["qualidade do pelo, alterações de pele, lesões se visíveis"],
  "possibleConcerns": ["apenas achados visíveis"],
  "confidence": 70,
  "riskLevel": "low",
  "summary": "resumo",
  "recommendation": "recomendação",
  "disclaimer": "Triagem visual não diagnostica condições de pele. Um veterinário deve examinar alterações persistentes."
}`,

  general: `Você é um educador de saúde veterinária. Analise os indicadores de saúde visíveis nesta imagem.
Responda em JSON:
{
  "type": "general",
  "observations": ["observação 1"],
  "possibleConcerns": ["preocupação 1"],
  "confidence": 70,
  "riskLevel": "low",
  "summary": "resumo",
  "recommendation": "recomendação",
  "disclaimer": "Esta análise educacional não substitui exame veterinário."
}`,
};

const VALID_TYPES = ["food", "digestive", "oral", "skin_coat", "general"];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const imageFile   = formData.get("image")        as File | null;
    const analysisType= formData.get("analysisType") as string | null;
    const petCtxStr   = formData.get("petContext")   as string | null;

    if (!imageFile || !(imageFile instanceof File)) {
      return NextResponse.json({ error: "Imagem não fornecida." }, { status: 400 });
    }
    if (!analysisType || !VALID_TYPES.includes(analysisType)) {
      return NextResponse.json({ error: "Tipo de análise inválido." }, { status: 400 });
    }
    if (imageFile.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: "Arquivo muito grande. Máximo 10MB." }, { status: 400 });
    }

    const b64 = await fileToBase64(imageFile);

    let petContext = "";
    if (petCtxStr) {
      try {
        const ctx = JSON.parse(petCtxStr);
        if (ctx.name) petContext = `\nPet: ${ctx.name}, espécie: ${ctx.species || "?"}, raça: ${ctx.breed || "?"}, idade: ${ctx.age || "?"}, peso: ${ctx.weight || "?"}kg, alergias: ${ctx.allergies || "nenhuma"}`;
      } catch { /* ignora */ }
    }

    const prompt = (ANALYSIS_PROMPTS[analysisType] ?? ANALYSIS_PROMPTS.general) + petContext;

    const messages: OllamaMessage[] = [
      {
        role: "user",
        content: prompt,
        images: [b64],
      },
    ];

    const result = await ollamaChat(messages, true);
    const content = result.content.trim();

    // Tenta parsear JSON — se falhar, retorna como texto
    let sanitized;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      sanitized = {
        type: analysisType,
        observations:    Array.isArray(parsed.observations)    ? parsed.observations    : [],
        identifiedItems: Array.isArray(parsed.identifiedItems) ? parsed.identifiedItems : [],
        allergenWarnings:Array.isArray(parsed.allergenWarnings)? parsed.allergenWarnings: [],
        possibleConcerns:Array.isArray(parsed.possibleConcerns)? parsed.possibleConcerns: [],
        confidence:      typeof parsed.confidence === "number"  ? parsed.confidence      : 70,
        riskLevel:       ["none","low","medium","high","urgent"].includes(parsed.riskLevel) ? parsed.riskLevel : "low",
        summary:         typeof parsed.summary === "string"     ? parsed.summary         : content.slice(0, 300),
        recommendation:  typeof parsed.recommendation === "string" ? parsed.recommendation : "Consulte um veterinário.",
        disclaimer:      "Triagem educacional — não substitui avaliação veterinária.",
      };
    } catch {
      // moondream pode não retornar JSON — usamos como texto livre
      sanitized = {
        type: analysisType,
        observations:    [content],
        identifiedItems: [],
        allergenWarnings:[],
        possibleConcerns:[],
        confidence:      70,
        riskLevel:       "low",
        summary:         content.slice(0, 400),
        recommendation:  "Consulte um veterinário para avaliação profissional.",
        disclaimer:      "Triagem educacional — não substitui avaliação veterinária.",
      };
    }

    return NextResponse.json(sanitized);
  } catch (err) {
    if (err instanceof OllamaOfflineError) {
      return NextResponse.json(
        { error: err.message, code: "OLLAMA_OFFLINE" },
        { status: 503 }
      );
    }
    console.error("[analyze-pet-image]", err);
    const msg = err instanceof Error ? err.message : "Erro inesperado.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
