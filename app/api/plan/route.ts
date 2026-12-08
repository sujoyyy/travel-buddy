import { validateTripInput } from "@/lib/planner/validate";
import { generateCompleteJourneyPlan } from "@/lib/planner/gemini-planner";
import { checkRateLimit } from "@/lib/planner/telemetry";

function sanitizeErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : "Failed to generate travel plan.";
  // Never leak keys or tokens in error responses
  const scrubbed = raw.replace(/AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_-]{20,}/g, "[REDACTED]");
  if (scrubbed.includes("503") || scrubbed.toLowerCase().includes("high demand")) {
    return "The AI planner is temporarily busy. Please click Retry in a few seconds.";
  }
  return scrubbed;
}

export async function POST(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  const clientIp = forwarded?.split(",")[0]?.trim() || "local-client";
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return Response.json(
      { error: "Too many plan requests. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds ?? 30) },
      }
    );
  }

  try {
    const raw = (await req.json()) as Record<string, unknown>;
    const validation = validateTripInput(raw);
    if (!validation.ok) {
      return Response.json({ error: validation.error }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const wantsStream = searchParams.get("stream") === "1";

    if (!wantsStream) {
      const plan = await generateCompleteJourneyPlan(validation.data);
      return Response.json(plan);
    }

    // Progressive NDJSON streaming (Stage 1: route -> Stage 2: discovery -> Stage 3: itinerary -> Stage 4: complete)
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          await generateCompleteJourneyPlan(validation.data, (event) => {
            controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
          });
          controller.close();
        } catch (err) {
          controller.enqueue(
            encoder.encode(
              `${JSON.stringify({ stage: "error", error: sanitizeErrorMessage(err) })}\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error: unknown) {
    return Response.json(
      { error: sanitizeErrorMessage(error) },
      { status: 500 }
    );
  }
}
