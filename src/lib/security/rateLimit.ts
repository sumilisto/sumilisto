// Rate limiter en memoria para protección de endpoints públicos contra abusos y DoS
interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();
const MAX_RATE_LIMIT_ENTRIES = 10000;

// Limpieza periódica de registros vencidos para evitar saturación de memoria
if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      if (record.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }, 5 * 60 * 1000);
  // @ts-ignore
  if (timer.unref) timer.unref();
}

/**
 * Valida si un identificador (IP o sessionId) ha superado el límite de peticiones.
 * @param identifier Identificador único (ej. IP del cliente)
 * @param limit Número máximo de peticiones permitidas en la ventana
 * @param windowMs Ventana de tiempo en milisegundos (por defecto 1 minuto)
 */
export function checkRateLimit(
  identifier: string,
  limit: number = 20,
  windowMs: number = 60 * 1000
): { ok: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || record.resetAt <= now) {
    // Evitar crecimiento ilimitado de memoria bajo inundación distribuida
    if (rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
      for (const [k, v] of rateLimitStore.entries()) {
        if (v.resetAt <= now || rateLimitStore.size >= MAX_RATE_LIMIT_ENTRIES) {
          rateLimitStore.delete(k);
          if (rateLimitStore.size < MAX_RATE_LIMIT_ENTRIES * 0.9) break;
        }
      }
    }
    rateLimitStore.set(identifier, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    return { ok: false, remaining: 0 };
  }

  record.count += 1;
  return { ok: true, remaining: limit - record.count };
}

/**
 * Extrae la IP real del cliente desde cabeceras establecidas por Vercel/proxies confiables.
 * No confía en cabeceras falsificables como cf-connecting-ip cuando no hay Cloudflare delante.
 */
export function getClientIpFromHeaders(hdrs: Headers): string {
  const vercelIp = hdrs.get("x-vercel-forwarded-for");
  if (vercelIp) {
    const first = vercelIp.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = hdrs.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return "127.0.0.1";
}

export function getClientIp(req: Request): string {
  return getClientIpFromHeaders(req.headers);
}

