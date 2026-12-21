/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/ai/conversations/[id]
 * DELETE /api/ai/conversations/[id]
 *
 * Placeholder for future server-side conversation persistence.
 * Currently conversations are stored in localStorage on the client.
 */

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({
    id: params.id,
    messages: [],
    message: "Conversation persistence is currently client-side.",
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({ success: true, message: "Conversation deleted." });
}
