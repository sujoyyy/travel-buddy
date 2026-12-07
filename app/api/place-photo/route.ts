import { getGoogleMapsApiKey } from "@/lib/planner/google-maps";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name")?.trim();
  const apiKey = getGoogleMapsApiKey();

  if (!name || !apiKey) {
    return new Response("Not available", { status: 404 });
  }

  try {
    const mediaUrl = `https://places.googleapis.com/v1/${name}/media?maxWidthPx=640&key=${encodeURIComponent(
      apiKey
    )}`;
    const upstream = await fetch(mediaUrl);
    if (!upstream.ok) {
      return new Response("Photo not found", { status: upstream.status });
    }
    const contentType = upstream.headers.get("content-type") || "image/jpeg";
    const buffer = await upstream.arrayBuffer();
    return new Response(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Failed to load photo", { status: 500 });
  }
}
