import { createHash, timingSafeEqual } from "crypto";

/**
 * Comparación en tiempo constante mediante hash SHA-256 para mitigar timing attacks.
 */
export function safeTokenEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Valida un header Authorization: Bearer <secret> en tiempo constante.
 */
export function isValidBearerSecret(
  authHeader: string | null,
  expectedSecret: string | undefined
): boolean {
  if (!expectedSecret || expectedSecret.trim().length < 16 || !authHeader) {
    return false;
  }
  if (!authHeader.startsWith("Bearer ")) {
    return false;
  }
  const provided = authHeader.slice(7).trim();
  if (!provided) return false;
  return safeTokenEqual(provided, expectedSecret.trim());
}
