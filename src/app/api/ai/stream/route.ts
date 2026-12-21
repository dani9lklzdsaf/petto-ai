/**
 * POST /api/ai/stream
 *
 * Esta rota foi descontinuada em favor de /api/ai/chat (stream:false).
 * Mantida para evitar 404 em qualquer chamada residual.
 * Redireciona internamente para /api/ai/chat.
 */
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  // Repassa a requisição para /api/ai/chat
  const body = await req.formData();
  const origin = req.nextUrl.origin;

  const res = await fetch(`${origin}/api/ai/chat`, {
    method: "POST",
    body,
  });

  const data = await res.json() as unknown;
  return NextResponse.json(data, { status: res.status });
}
