import { describe, it, expect } from "vitest";
import { getColorSwatch, normalizeColorKey, isColorName } from "@/lib/utils/colorSwatches";

describe("Color Swatch Utility", () => {
  it("normalizes color keys removing diacritics and spaces", () => {
    expect(normalizeColorKey("  Marrón Kraft ")).toBe("marron kraft");
    expect(normalizeColorKey("Café")).toBe("cafe");
    expect(normalizeColorKey("Blanca ")).toBe("blanca");
  });

  it("strictly validates genuine colors vs non-colors", () => {
    // Colores reales (deben retornar true)
    expect(isColorName("Azul")).toBe(true);
    expect(isColorName("Rosado")).toBe(true);
    expect(isColorName("Blanco")).toBe(true);
    expect(isColorName("BLANCA")).toBe(true);
    expect(isColorName("Kraft")).toBe(true);
    expect(isColorName("Negro")).toBe(true);
    expect(isColorName("Dorado")).toBe(true);
    expect(isColorName("Verde")).toBe(true);
    expect(isColorName("Marrón")).toBe(true);
    expect(isColorName("Transparente")).toBe(true);

    // Cubiertos (deben retornar false, NUNCA deben mostrar swatches)
    expect(isColorName("Tenedor")).toBe(false);
    expect(isColorName("Cuchillo")).toBe(false);
    expect(isColorName("Cuchara")).toBe(false);
    expect(isColorName("Cubiertos")).toBe(false);

    // Motivos / Modelos temáticos de loncheras (deben retornar false)
    expect(isColorName("Oso")).toBe(false);
    expect(isColorName("Santa")).toBe(false);
    expect(isColorName("Reno")).toBe(false);
    expect(isColorName("Muñeco de Nieve")).toBe(false);
    expect(isColorName("Autobus")).toBe(false);
    expect(isColorName("Tren")).toBe(false);
    expect(isColorName("Camioneta Roja")).toBe(false);
    expect(isColorName("Carro Verde")).toBe(false);

    // Unidades o genéricos
    expect(isColorName("Estándar")).toBe(false);
    expect(isColorName("Unidad")).toBe(false);
    expect(isColorName("")).toBe(false);
    expect(isColorName(undefined)).toBe(false);
  });

  it("maps common packaging colors directly", () => {
    const kraft = getColorSwatch("Kraft");
    expect(kraft.background).toBe("#c59b6d");

    const negro = getColorSwatch("Negro");
    expect(negro.background).toBe("#18181b");

    const blanco = getColorSwatch("Blanco");
    expect(blanco.background).toBe("#ffffff");
    expect(blanco.isLight).toBe(true);

    const dorado = getColorSwatch("Dorado");
    expect(dorado.background).toContain("gradient");
  });

  it("handles accent variations and gender endings", () => {
    expect(getColorSwatch("Marrón").background).toBe("#78350f");
    expect(getColorSwatch("Marron").background).toBe("#78350f");
    expect(getColorSwatch("Roja").background).toBe("#dc2626");
    expect(getColorSwatch("Rojo").background).toBe("#dc2626");
    expect(getColorSwatch("Dorada").background).toContain("gradient");
    expect(getColorSwatch("Dorado").background).toContain("gradient");
  });

  it("matches keywords inside composite names", () => {
    const compositeKraft = getColorSwatch("Molde Panettone Kraft 500g");
    expect(compositeKraft.background).toBe("#c59b6d");

    const compositeRojo = getColorSwatch("Caja Roja 500g");
    expect(compositeRojo.background).toBe("#dc2626");

    const compositeVerde = getColorSwatch("Bolsa Verde Mediana");
    expect(compositeVerde.background).toBe("#15803d");
  });

  it("handles empty or undefined color names gracefully", () => {
    const defaultSwatch = getColorSwatch(undefined);
    expect(defaultSwatch.background).toBe("#166534");
    expect(getColorSwatch("").background).toBe("#166534");
  });
});
