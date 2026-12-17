import { Product } from "@/types/product";

export interface PricingResult {
  unitPriceUsd: number;
  subtotalUsd: number;
  tier: "mayor" | "gran_mayor";
  savingsNextTier?: {
    unitsNeeded: number;
    priceNextTierUsd: number;
    savingsPerUnitUsd: number;
    message: string;
  };
  isAvailable: boolean;
  unavailabilityReason?: string;
}

/**
 * Motor de precios mayorista para Sumilisto
 * Reglas de negocio:
 * 1. La venta se realiza por lotes/paquetes de unidades mínimas (ej: 100 unidades).
 * 2. precioMayorUsd es el precio del paquete de minMayor (ej: $ 22,75 por 100 unidades).
 * 3. Si cantidad >= minGranMayor y existe precioGranMayorUsd, aplica tarifa Gran Mayor.
 */
export function calculateProductPrice(
  product: Pick<Product, "sku" | "precioMayorUsd" | "minMayor" | "precioGranMayorUsd" | "minGranMayor" | "stock" | "activo">,
  quantity: number
): PricingResult {
  if (!product.activo) {
    return {
      unitPriceUsd: 0,
      subtotalUsd: 0,
      tier: "mayor",
      isAvailable: false,
      unavailabilityReason: "Producto inactivo en catálogo",
    };
  }

  if (product.stock <= 0) {
    return {
      unitPriceUsd: 0,
      subtotalUsd: 0,
      tier: "mayor",
      isAvailable: false,
      unavailabilityReason: "Agotado",
    };
  }

  const basePrice = product.precioMayorUsd ?? 0;
  if (basePrice <= 0) {
    return {
      unitPriceUsd: 0,
      subtotalUsd: 0,
      tier: "mayor",
      isAvailable: false,
      unavailabilityReason: "NO DISPONIBLE (precio no definido)",
    };
  }

  const minMayor = Math.max(1, product.minMayor || 1);
  const granMayorPrice = product.precioGranMayorUsd ?? 0;
  const minGranMayor = product.minGranMayor ?? 0;

  const hasGranMayor = granMayorPrice > 0 && minGranMayor > minMayor;
  const qualifiesGranMayor = hasGranMayor && quantity >= minGranMayor;

  let unitPriceUsd = basePrice;
  let subtotalUsd = 0;
  let tier: "mayor" | "gran_mayor" = "mayor";

  if (qualifiesGranMayor) {
    tier = "gran_mayor";
    unitPriceUsd = granMayorPrice;
    // Si compra a Gran Mayor (ej: minGranMayor = 500, precio = $41.20)
    const factor = quantity / minGranMayor;
    subtotalUsd = Math.round(granMayorPrice * factor * 100) / 100;
  } else {
    tier = "mayor";
    unitPriceUsd = basePrice;
    // Precio base por lote de minMayor (ej: 100 unid = $22.75, 200 unid = $45.50)
    const factor = quantity / minMayor;
    subtotalUsd = Math.round(basePrice * factor * 100) / 100;
  }

  // Notificación de ahorro para el siguiente nivel
  let savingsNextTier: PricingResult["savingsNextTier"] = undefined;
  if (!qualifiesGranMayor && hasGranMayor) {
    const unitsNeeded = minGranMayor - quantity;
    if (unitsNeeded > 0) {
      savingsNextTier = {
        unitsNeeded,
        priceNextTierUsd: granMayorPrice,
        savingsPerUnitUsd: 0,
        message: `Llega a ${minGranMayor} unidades y paga tarifa Gran Mayor: $ ${granMayorPrice.toFixed(2).replace(".", ",")}`,
      };
    }
  }

  return {
    unitPriceUsd,
    subtotalUsd,
    tier,
    savingsNextTier,
    isAvailable: true,
  };
}

export interface WholesalePriceInput {
  minMayor?: number;
  precioMayorUsd?: number;
  costoMayorUsd?: number;
  minGranMayor?: number;
  precioGranMayorUsd?: number;
  costoGranMayorUsd?: number;
  descuentoPorcentaje?: number;
}

export function applyDiscount(price: number, discountPct?: number): number {
  const pct = Math.max(0, Math.min(99, Math.round(Number(discountPct) || 0)));
  if (pct <= 0 || !Number.isFinite(price) || price <= 0) return price;
  return Math.round(price * (1 - pct / 100) * 100) / 100;
}

export interface WholesaleLineResult {
  tarifa: "mayor" | "gran_mayor";
  minMayor: number;
  minGranMayor: number;
  hasGranMayor: boolean;
  unidadesPorPaquete: number;
  precioMayor: number;
  precioGranMayor: number;
  precioPaquete: number;
  costoPaquete: number;
  subtotalUsd: number;
  costoTotalUsd: number;
}

/**
 * Resuelve la tarifa efectiva (Mayor vs Gran Mayor) y los montos de una línea de pedido
 * aplicando la escala mayorista de forma uniforme en admin, carrito y API.
 */
export function resolveWholesaleLine(
  product: WholesalePriceInput | null | undefined,
  variant: WholesalePriceInput | null | undefined,
  quantity: number
): WholesaleLineResult {
  const minMayor = Math.max(1, variant?.minMayor || product?.minMayor || 50);
  const minGranMayor = variant?.minGranMayor || product?.minGranMayor || 0;
  const precioMayor = variant?.precioMayorUsd || product?.precioMayorUsd || 0;
  const precioGranMayor = variant?.precioGranMayorUsd || product?.precioGranMayorUsd || 0;

  const hasGranMayor = precioGranMayor > 0 && minGranMayor > minMayor;
  const effectiveQty = Number.isFinite(quantity) && quantity > 0 ? quantity : minMayor;
  const qualifiesGranMayor = hasGranMayor && effectiveQty >= minGranMayor;

  const tarifa: "mayor" | "gran_mayor" = qualifiesGranMayor ? "gran_mayor" : "mayor";
  const unidadesPorPaquete = qualifiesGranMayor ? minGranMayor : minMayor;
  const rawPrecioPaquete = qualifiesGranMayor ? precioGranMayor : precioMayor;
  const descuentoPct = variant?.descuentoPorcentaje ?? product?.descuentoPorcentaje ?? 0;
  const precioPaquete = applyDiscount(rawPrecioPaquete, descuentoPct);

  const costoMayor = variant?.costoMayorUsd || product?.costoMayorUsd || precioMayor * 0.75;
  const costoGranMayor =
    variant?.costoGranMayorUsd || product?.costoGranMayorUsd || precioGranMayor * 0.75;
  const costoPaquete = qualifiesGranMayor ? costoGranMayor : costoMayor;

  const paquetes = effectiveQty / unidadesPorPaquete;
  const subtotalUsd = Math.round(precioPaquete * paquetes * 100) / 100;
  const costoTotalUsd = Math.round(costoPaquete * paquetes * 100) / 100;

  return {
    tarifa,
    minMayor,
    minGranMayor,
    hasGranMayor,
    unidadesPorPaquete,
    precioMayor,
    precioGranMayor,
    precioPaquete,
    costoPaquete,
    subtotalUsd,
    costoTotalUsd,
  };
}

/**
 * Calcula la siguiente cantidad escalonada respetando la escala Mayor y Gran Mayor:
 * - Arranca en minMayor.
 * - Va subiendo de minMayor en minMayor (ej: 20 -> 40).
 * - Si el siguiente salto sobrepasaría minGranMayor (ej: 40 + 20 = 60 > 50),
 *   el paso se clava exactamente en minGranMayor (50).
 * - A partir de minGranMayor (50), sigue sumando según la cantidad mínima de Mayor (50 -> 70 -> 90 -> 110...).
 */
export function getNextWholesaleQuantity(
  currentQty: number,
  minMayor: number,
  minGranMayor?: number
): number {
  const m = Math.max(1, minMayor);
  const gm = minGranMayor && minGranMayor > m ? minGranMayor : 0;

  if (currentQty <= 0) return m;

  if (gm > 0) {
    if (currentQty < gm) {
      if (currentQty + m > gm) {
        return gm;
      }
      return currentQty + m;
    }
    // A partir de Gran Mayor, sube de m en m
    return currentQty + m;
  }

  return currentQty + m;
}

/**
 * Calcula la cantidad anterior escalonada:
 * - Por encima de Gran Mayor, baja de minMayor en minMayor (ej: 90 -> 70 -> 50).
 * - En Gran Mayor (ej: 50), si Gran Mayor no es múltiplo de minMayor (50 no es mult de 20),
 *   el escalón hacia abajo es el mayor múltiplo de minMayor anterior (50 -> 40).
 * - Por debajo de Gran Mayor, baja de minMayor en minMayor (40 -> 20 -> 0).
 */
export function getPrevWholesaleQuantity(
  currentQty: number,
  minMayor: number,
  minGranMayor?: number
): number {
  const m = Math.max(1, minMayor);
  const gm = minGranMayor && minGranMayor > m ? minGranMayor : 0;

  if (currentQty <= m) return 0;

  if (gm > 0) {
    if (currentQty > gm) {
      if (currentQty - m < gm) {
        return gm;
      }
      return currentQty - m;
    }
    if (currentQty === gm) {
      const remainder = gm % m;
      if (remainder !== 0) {
        return gm - remainder;
      }
      return gm - m;
    }
    // currentQty < gm
    return Math.max(0, currentQty - m);
  }

  return Math.max(0, currentQty - m);
}

export interface FiscalCalculationResult {
  conIva: boolean;
  totalUsd: number;
  costoMercanciaUsd: number;
  baseImponibleVenta: number;
  debitoFiscalUsd: number;
  baseImponibleCosto: number;
  creditoFiscalUsd: number;
  ivaMontoUsd: number; // Monto aparte a enterar al SENIAT (Débito - Crédito) si conIva = true; 0 si conIva = false
  margenBrutoUsd: number;
  fleteUsd: number;
  embalajeUsd: number;
  gananciaNetaUsd: number;
  reparto: {
    reinversion: number;
    reserva: number;
    sueldo: number;
    ahorro: number;
  };
}

/**
 * Cálculo fiscal venezolano de pedidos con régimen Nota de Entrega vs Factura Fiscal:
 * 1. Los precios de venta del catálogo ya contemplan el 16% de IVA.
 * 2. Si es NOTA DE ENTREGA (conIva = false):
 *    - No se declara IVA ante el SENIAT.
 *    - El 16% se retiene íntegro y pasa 100% como margen/ganancia neta del negocio.
 * 3. Si es FACTURA FISCAL (conIva = true):
 *    - Se genera Débito Fiscal (16% sobre base de venta).
 *    - Se toma en cuenta el Crédito Fiscal (16% sobre base de compra ya pagado al proveedor).
 *    - IVA a enterar al SENIAT (Aparte) = Débito Fiscal - Crédito Fiscal.
 *    - Ganancia Neta = Margen Bruto - IVA SENIAT - Flete - Embalaje.
 */
export function calculateOrderFiscal(
  totalUsd: number,
  costoMercanciaUsd: number,
  fleteUsd: number = 5.0,
  embalajeUsd: number = 0.5,
  conIva: boolean = false
): FiscalCalculationResult {
  const safeTotal = Math.max(0, Number(totalUsd) || 0);
  const safeCosto = Math.max(0, Number(costoMercanciaUsd) || 0);
  const safeFlete = Math.max(0, Number(fleteUsd) || 0);
  const safeEmbalaje = Math.max(0, Number(embalajeUsd) || 0);

  // Bases imponibles y componentes de IVA (16%)
  // Total Venta = Base Venta * 1.16  =>  Base Venta = Total / 1.16
  const baseImponibleVenta = Math.round((safeTotal / 1.16) * 100) / 100;
  const debitoFiscalUsd = Math.max(0, Math.round((safeTotal - baseImponibleVenta) * 100) / 100);

  // Costo Compra = Base Costo * 1.16  =>  Base Costo = Costo / 1.16
  const baseImponibleCosto = Math.round((safeCosto / 1.16) * 100) / 100;
  const creditoFiscalUsd = Math.max(0, Math.round((safeCosto - baseImponibleCosto) * 100) / 100);

  const margenBrutoUsd = Math.max(0, Math.round((safeTotal - safeCosto) * 100) / 100);

  let ivaMontoUsd = 0;
  let gananciaNetaUsd = 0;

  if (conIva) {
    // FACTURA FISCAL:
    // El IVA a enterar al SENIAT es Débito Fiscal menos Crédito Fiscal
    ivaMontoUsd = Math.max(0, Math.round((debitoFiscalUsd - creditoFiscalUsd) * 100) / 100);
    // Ganancia neta descuenta el IVA neto a pagar al SENIAT, flete y embalaje
    gananciaNetaUsd = Math.max(
      0,
      Math.round((margenBrutoUsd - ivaMontoUsd - safeFlete - safeEmbalaje) * 100) / 100
    );
  } else {
    // NOTA DE ENTREGA:
    // El 16% de IVA no se tributa, se queda 100% como margen/ganancia del negocio
    ivaMontoUsd = 0;
    gananciaNetaUsd = Math.max(
      0,
      Math.round((margenBrutoUsd - safeFlete - safeEmbalaje) * 100) / 100
    );
  }

  return {
    conIva,
    totalUsd: safeTotal,
    costoMercanciaUsd: safeCosto,
    baseImponibleVenta,
    debitoFiscalUsd,
    baseImponibleCosto,
    creditoFiscalUsd,
    ivaMontoUsd,
    margenBrutoUsd,
    fleteUsd: safeFlete,
    embalajeUsd: safeEmbalaje,
    gananciaNetaUsd,
    reparto: {
      reinversion: Math.round(gananciaNetaUsd * 0.5 * 100) / 100,
      reserva: Math.round(gananciaNetaUsd * 0.2 * 100) / 100,
      sueldo: Math.round(gananciaNetaUsd * 0.2 * 100) / 100,
      ahorro: Math.round(gananciaNetaUsd * 0.1 * 100) / 100,
    },
  };
}
