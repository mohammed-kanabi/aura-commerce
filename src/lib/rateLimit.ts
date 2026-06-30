/**
 * Client-side rate limiter.
 * Prevents spam by limiting how many times an action can be performed in a time window.
 * 
 * Usage:
 *   const limiter = createRateLimiter(3, 60000); // 3 attempts per 60 seconds
 *   if (!limiter.canProceed('login')) { toast.error('Too many attempts'); return; }
 */

interface RateLimitEntry {
  attempts: number;
  firstAttempt: number;
  blocked: boolean;
  blockedUntil: number;
}

const store: Record<string, RateLimitEntry> = {};

export function createRateLimiter(maxAttempts: number, windowMs: number, blockDurationMs: number = 60000) {
  return {
    canProceed(key: string): boolean {
      const now = Date.now();
      const entry = store[key];

      // If blocked, check if block has expired
      if (entry?.blocked) {
        if (now < entry.blockedUntil) {
          return false;
        }
        // Block expired, reset
        store[key] = { attempts: 1, firstAttempt: now, blocked: false, blockedUntil: 0 };
        return true;
      }

      // No entry or window expired
      if (!entry || (now - entry.firstAttempt) > windowMs) {
        store[key] = { attempts: 1, firstAttempt: now, blocked: false, blockedUntil: 0 };
        return true;
      }

      // Within window
      entry.attempts++;
      if (entry.attempts > maxAttempts) {
        entry.blocked = true;
        entry.blockedUntil = now + blockDurationMs;
        return false;
      }

      return true;
    },

    getRemainingTime(key: string): number {
      const entry = store[key];
      if (!entry?.blocked) return 0;
      return Math.max(0, entry.blockedUntil - Date.now());
    },

    reset(key: string) {
      delete store[key];
    },
  };
}

// Pre-configured limiters for common actions
export const authLimiter = createRateLimiter(5, 60000, 120000);    // 5 attempts per min, block 2 min
export const feedbackLimiter = createRateLimiter(3, 300000, 300000); // 3 per 5 min, block 5 min
export const orderLimiter = createRateLimiter(5, 60000, 60000);     // 5 orders per min, block 1 min
export const supportLimiter = createRateLimiter(3, 300000, 300000); // 3 tickets per 5 min, block 5 min
