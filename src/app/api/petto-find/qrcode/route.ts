import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

// GET /api/petto-find/qrcode?url=https://...&size=300
// Returns a PNG image of the QR code
export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  const size = parseInt(req.nextUrl.searchParams.get("size") ?? "300", 10);

  if (!url) return NextResponse.json({ error: "url required" }, { status: 400 });

  try {
    const buffer = await QRCode.toBuffer(url, {
      width: Math.min(Math.max(size, 100), 1000),
      margin: 2,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    console.error("qrcode GET", err);
    return NextResponse.json({ error: "Failed to generate QR code" }, { status: 500 });
  }
}
