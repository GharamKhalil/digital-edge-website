// حد طلبات خفيف في ذاكرة نسخة التشغيل (لكل عنوان IP مُجزّأ). خط حماية أول ضد الإرسال الآلي المتكرر؛
// الحد الدائم للنماذج يُحسب أيضًا من قاعدة البيانات في مسار الطلبات.
export type RateLimitResult = {allowed: boolean; retryAfter: number};

export function createRateLimiter({limit, windowMs, maxEntries = 4096}: {limit: number; windowMs: number; maxEntries?: number}) {
  const entries = new Map<string, {count: number; until: number}>();
  return (key: string, now = Date.now()): RateLimitResult => {
    if (entries.size >= maxEntries) for (const [id, entry] of entries) if (entry.until <= now) entries.delete(id);
    const entry = entries.get(key);
    if (entry && entry.until > now) {
      if (entry.count >= limit) return {allowed: false, retryAfter: Math.max(1, Math.ceil((entry.until - now) / 1000))};
      entry.count++;
      return {allowed: true, retryAfter: 0};
    }
    // الذاكرة ممتلئة بمفاتيح نشطة: نرفض مؤقتًا بدل السماح بلا حد.
    if (entries.size >= maxEntries) return {allowed: false, retryAfter: 60};
    entries.set(key, {count: 1, until: now + windowMs});
    return {allowed: true, retryAfter: 0};
  };
}

/** بصمة SHA-256 لعنوان الطالب؛ لا يُحفظ العنوان نفسه. */
export async function hashKey(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, '0')).join('');
}
