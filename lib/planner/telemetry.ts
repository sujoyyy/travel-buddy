export interface PlannerMetrics {
  totalMs: number;
  routeMs: number;
  discoveryMs: number;
  geminiMs: number;
  thumbnailsMs: number;
  cacheHits: number;
  cacheMisses: number;
  externalApiCalls: number;
  retries: number;
  modelUsed: string;
  tokenUsage: {
    promptTokens: number;
    candidateTokens: number;
    totalTokens: number;
  } | null;
}

export class MetricsTracker {
  private start = Date.now();
  public routeMs = 0;
  public discoveryMs = 0;
  public geminiMs = 0;
  public thumbnailsMs = 0;
  public cacheHits = 0;
  public cacheMisses = 0;
  public externalApiCalls = 0;
  public retries = 0;
  public modelUsed = "";
  public tokenUsage: PlannerMetrics["tokenUsage"] = null;

  toJSON(): PlannerMetrics {
    return {
      totalMs: Date.now() - this.start,
      routeMs: this.routeMs,
      discoveryMs: this.discoveryMs,
      geminiMs: this.geminiMs,
      thumbnailsMs: this.thumbnailsMs,
      cacheHits: this.cacheHits,
      cacheMisses: this.cacheMisses,
      externalApiCalls: this.externalApiCalls,
      retries: this.retries,
      modelUsed: this.modelUsed,
      tokenUsage: this.tokenUsage,
    };
  }
}

// Lightweight per-IP sliding-window rate limiter (20 requests per 5 minutes)
const rateBucket = new Map<string, number[]>();
const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 20;

export function checkRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const timestamps = (rateBucket.get(clientKey) ?? []).filter(
    (t) => now - t < WINDOW_MS
  );
  if (timestamps.length >= MAX_REQUESTS) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    rateBucket.set(clientKey, timestamps);
    return { allowed: false, retryAfterSeconds };
  }
  timestamps.push(now);
  rateBucket.set(clientKey, timestamps);
  return { allowed: true };
}
