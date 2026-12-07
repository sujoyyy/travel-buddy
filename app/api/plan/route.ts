import { validateTripInput } from "@/lib/planner/validate";
import { generateCompleteJourneyPlan } from "@/lib/planner/gemini-planner";

export async function POST(req: Request) {
  try {
    const raw = (await req.json()) as Record<string, unknown>;
    const validation = validateTripInput(raw);

    if (!validation.ok) {
      return Response.json({ error: validation.error }, { status: 400 });
    }

    const plan = await generateCompleteJourneyPlan(validation.data);
    return Response.json(plan);
  } catch (error: unknown) {
    const rawMsg =
      error instanceof Error ? error.message : "Failed to generate travel plan.";
    const friendly =
      rawMsg.includes("503") || rawMsg.toLowerCase().includes("high demand")
        ? "The AI planner is temporarily busy. Please click Retry in a few seconds."
        : rawMsg;
    return Response.json({ error: friendly }, { status: 500 });
  }
}
