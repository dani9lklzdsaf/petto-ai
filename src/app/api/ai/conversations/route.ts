/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/ai/conversations
 * Returns AI conversation history stored in localStorage on the client.
 * This endpoint is a placeholder for future server-side persistence.
 *
 * For now, conversations are stored client-side in localStorage
 * with the key pattern: petto_ai_conversations_{petId}_{specialty}
 */

export async function GET(_req: NextRequest) {
  return NextResponse.json({
    conversations: [],
    message: "Conversations are currently stored client-side in localStorage.",
  });
}
