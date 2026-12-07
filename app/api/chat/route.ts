import { GoogleGenerativeAI } from "@google/generative-ai";

const MODEL_CANDIDATES = [
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-2.5-pro",
];

const MODE_INSTRUCTIONS: Record<string, string> = {
  "guide-pro":
    "Give balanced, practical Indian travel advice covering routes, timing, local transport, permits, and hidden gems.",
  "route-planner":
    "Focus on day-by-day routing, train/flight/cab connections, travel durations, and logical stop sequencing.",
  "budget-scout":
    "Focus on realistic INR (₹) cost breakdowns across budget, mid-range, and comfort tiers, plus money-saving booking tips.",
  "local-food":
    "Focus on authentic regional dishes, iconic local eateries, street food safety, and best times to visit each spot.",
};

async function runWithModelFallback<T>(
  fn: (modelName: string) => Promise<T>
): Promise<T> {
  let lastError: unknown;
  for (const modelName of MODEL_CANDIDATES) {
    try {
      return await fn(modelName);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isRetryable =
        msg.includes("503") ||
        msg.includes("429") ||
        msg.includes("404") ||
        msg.toLowerCase().includes("high demand") ||
        msg.toLowerCase().includes("overloaded");
      if (!isRetryable) throw err;
    }
  }
  throw lastError;
}

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const body = await req.json();

    // Structured trip-plan mode
    if (body.toLocation && body.fromLocation) {
      const { fromLocation, toLocation, days, budget } = body;

      const prompt = `You are a travel expert. Output ONLY a valid JSON object.
Rules:
1. Use English only and a friendly, practical tone.
2. Plan for the destination: ${toLocation}.
3. Provide 3 to 5 best places to visit.
4. Format:
{
  "intro": "Exciting intro...",
  "places": [
    { "name": "Place Name", "desc": "50-word description", "mapUrl": "Google Maps URL" }
  ],
  "food": "Local dish",
  "budgetDetails": ["Item 1", "Item 2"],
  "totalBudget": "₹Total Amount"
}
Plan a ${days}-day trip to ${toLocation} from ${fromLocation} with ₹${budget}.`;

      const text = await runWithModelFallback(async (modelName) => {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: { responseMimeType: "application/json" },
        });
        const result = await model.generateContent(prompt);
        return result.response.text();
      });

      return new Response(text, {
        headers: { "Content-Type": "application/json" },
      });
    }

    // Conversational AI Travel Guide mode
    const {
      messages = [],
      mode = "guide-pro",
      tripDestination,
    }: {
      messages: Array<{ role: string; content: string }>;
      mode?: string;
      tripDestination?: string;
    } = body;

    const modeHint =
      MODE_INSTRUCTIONS[mode] ?? MODE_INSTRUCTIONS["guide-pro"];
    const destinationContext = tripDestination
      ? `The user is currently planning a trip to ${tripDestination}. Tailor your advice specifically to ${tripDestination}.`
      : "The user is exploring travel across India.";

    const systemInstruction = `You are TravelBuddy AI, an expert Indian travel assistant. ${destinationContext} ${modeHint} Keep responses concise, well-structured with short bullet points, and use Indian Rupee (₹) estimates where relevant.`;

    const history = messages.slice(0, -1).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const lastMessage = messages[messages.length - 1]?.content ?? "";

    const reply = await runWithModelFallback(async (modelName) => {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction,
      });
      const chat = model.startChat({ history });
      const result = await chat.sendMessage(lastMessage);
      return result.response.text();
    });

    return Response.json({ reply });
  } catch (error: unknown) {
    const raw =
      error instanceof Error ? error.message : "Failed to generate response";
    const friendly =
      raw.includes("503") || raw.toLowerCase().includes("high demand")
        ? "The AI service is temporarily busy. Please try again in a few seconds."
        : raw;
    return Response.json({ error: friendly }, { status: 500 });
  }
}
