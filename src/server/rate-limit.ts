export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export interface RateLimiter {
  consume(key: string, now?: number): RateLimitResult;
}

type Bucket = { count: number; resetAt: number };

export class MemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
  ) {}

  consume(key: string, now = Date.now()): RateLimitResult {
    const current = this.buckets.get(key);
    const bucket = !current || current.resetAt <= now
      ? { count: 0, resetAt: now + this.windowMs }
      : current;

    bucket.count += 1;
    this.buckets.set(key, bucket);

    const allowed = bucket.count <= this.maxRequests;
    return {
      allowed,
      remaining: Math.max(0, this.maxRequests - bucket.count),
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1_000)),
    };
  }
}

const maxRequests = Number.parseInt(process.env.NAG_RATE_LIMIT_MAX ?? "12", 10);
const windowMs = Number.parseInt(process.env.NAG_RATE_LIMIT_WINDOW_MS ?? "60000", 10);

export const generationRateLimiter = new MemoryRateLimiter(
  Number.isFinite(maxRequests) ? maxRequests : 12,
  Number.isFinite(windowMs) ? windowMs : 60_000,
);
