import { describe, it, expect } from "vitest";
import { getColorSwatch, normalizeColorKey } from "@/lib/utils/colorSwatches";

describe("Color Swatch Utility", () => {
  it("normalizes color keys removing diacritics and spaces", () => {
    expect(normalizeColorKey("  Marrón Kraft ")).toBe("marron kraft");
    expect(normalizeColorKey("Café")).toBe("cafe");
    expect(normalizeColorKey("Navideño")).toBe("navideno");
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

    const compositeNavidad = getColorSwatch("Diseño Navideño");
    expect(compositeNavidad.background).toBe("#b91c1c");
  });

  it("provides deterministic fallback for unknown colors", () => {
    const unknown1 = getColorSwatch("UltraVioletSpecial2026");
    const unknown2 = getColorSwatch("UltraVioletSpecial2026");
    expect(unknown1.background).toBe(unknown2.background);
    expect(unknown1.background).toBeTruthy();
  });

  it("handles empty or undefined color names gracefully", () => {
    const defaultSwatch = getColorSwatch(undefined);
    expect(defaultSwatch.background).toBe("#166534");
    expect(getColorSwatch("").background).toBe("#166534");
  });
});
