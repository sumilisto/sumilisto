import { describe, it, expect } from "vitest";
import { safeTokenEqual, isValidBearerSecret } from "@/lib/security/tokens";
import { getClientIpFromHeaders, checkRateLimit } from "@/lib/security/rateLimit";
import { pickPublicStoreSettings, DEFAULT_SETTINGS } from "@/lib/constants/settings";

describe("Security Hardening Helpers", () => {
  it("safeTokenEqual valida cadenas iguales y rechaza distintas de distinta longitud", () => {
    expect(safeTokenEqual("secreto-largo-123", "secreto-largo-123")).toBe(true);
    expect(safeTokenEqual("secreto-largo-123", "secreto-largo-124")).toBe(false);
    expect(safeTokenEqual("corto", "mucho-mas-largo")).toBe(false);
  });

  it("isValidBearerSecret exige secreto >=16 chars y cabecera Bearer exacta", () => {
    const validSecret = "super-secret-token-min-16-chars";
    expect(isValidBearerSecret(`Bearer ${validSecret}`, validSecret)).toBe(true);
    expect(isValidBearerSecret(`Bearer wrong-token`, validSecret)).toBe(false);
    expect(isValidBearerSecret(validSecret, validSecret)).toBe(false);
    expect(isValidBearerSecret(`Bearer short`, "short")).toBe(false);
    expect(isValidBearerSecret(null, validSecret)).toBe(false);
  });

  it("getClientIpFromHeaders ignora cf-connecting-ip falsificable y prioriza cabeceras de Vercel", () => {
    const spoofedHeaders = new Headers({
      "cf-connecting-ip": "9.9.9.9",
      "x-vercel-forwarded-for": "186.10.20.30, 10.0.0.1",
      "x-real-ip": "186.10.20.30",
    });
    expect(getClientIpFromHeaders(spoofedHeaders)).toBe("186.10.20.30");

    const realIpOnly = new Headers({
      "cf-connecting-ip": "8.8.8.8",
      "x-real-ip": "190.1.2.3",
    });
    expect(getClientIpFromHeaders(realIpOnly)).toBe("190.1.2.3");
  });

  it("checkRateLimit bloquea al superar el límite dentro de la ventana", () => {
    const key = `test_rate_${Date.now()}`;
    expect(checkRateLimit(key, 2, 60000).ok).toBe(true);
    expect(checkRateLimit(key, 2, 60000).ok).toBe(true);
    expect(checkRateLimit(key, 2, 60000).ok).toBe(false);
  });

  it("pickPublicStoreSettings aplica lista blanca y filtra claves internas sensibles", () => {
    const rawFromDb = {
      ...DEFAULT_SETTINGS,
      brandColor: "#166534",
      pedidos: [{ id: "ord_1", totalUsd: 100 }],
      gastos: [{ id: "exp_1", montoUsd: 50 }],
      operaciones_usdt: [{ id: "usdt_1" }],
      tasas_usdt: { tasaCompraUsdt: 1000 },
      carritos_abandonados: [{ session_id: "s1", telefono: "0414" }],
      grilla_contenido: { "2026-12-01": { notasGenerales: "estrategia secreta" } },
      bcv_meta: { last_error: "internal trace" },
      accounting_settings: { secret: true },
    };

    const clean = pickPublicStoreSettings(rawFromDb);
    expect(clean.brandColor).toBe("#166534");
    expect((clean as any).pedidos).toBeUndefined();
    expect((clean as any).gastos).toBeUndefined();
    expect((clean as any).operaciones_usdt).toBeUndefined();
    expect((clean as any).tasas_usdt).toBeUndefined();
    expect((clean as any).carritos_abandonados).toBeUndefined();
    expect((clean as any).grilla_contenido).toBeUndefined();
    expect((clean as any).bcv_meta).toBeUndefined();
    expect((clean as any).accounting_settings).toBeUndefined();
  });
});
