import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { saveOrder, getOrders, getAllProductsAdmin } from "@/lib/supabase/queries";
import { getBcvRate } from "@/lib/api/store";
import { generateUniqueOrderCode } from "@/lib/orders/orderCode";
import { Order, OrderItem } from "@/types/order";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { isBotSubmission } from "@/lib/security/antiBot";
import { createSafeErrorResponse } from "@/lib/security/errors";
import { resolveWholesaleLine, calculateOrderFiscal } from "@/lib/pricing/pricing";
import { calculateVesTotal } from "@/lib/currency/format";

export async function POST(req: Request) {
  try {
    // Blindaje contra ataques de saturación / spam de órdenes: máximo 10 pedidos completados por minuto por IP
    const clientIp = getClientIp(req);
    const rateCheck = checkRateLimit(`cart_complete:${clientIp}`, 10, 60 * 1000);
    if (!rateCheck.ok) {
      return NextResponse.json(
        { error: "Demasiadas peticiones. Intenta de nuevo en un minuto." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // 0. Protección contra bots: si activó algún campo trampa, rechazar silenciosamente
    if (isBotSubmission(body)) {
      return NextResponse.json({ ok: true });
    }
    const {
      sessionId,
      orderCode,
      nombre,
      telefono,
      zonaEntrega,
      direccion,
      metodoPago,
      items,
      totalUsd,
      totalVes,
      tasaBcv,
    } = body;

    if (!sessionId || typeof sessionId !== "string") {
      return NextResponse.json({ error: "sessionId es requerido" }, { status: 400 });
    }

    const cleanSessionId = String(sessionId).slice(0, 100);
    const now = new Date().toISOString();

    // 1. Si viene con datos de pedido, recalcular íntegramente precios, costos y BCV en el servidor
    if (orderCode && Array.isArray(items) && items.length > 0) {
      const [allProducts, serverBcvRate, existingOrders] = await Promise.all([
        getAllProductsAdmin(),
        getBcvRate().catch(() => 880.12),
        getOrders(),
      ]);

      let totalUsd = 0;
      let costoMercanciaTotal = 0;
      const safeItems: OrderItem[] = [];

      for (const rawItem of items.slice(0, 50)) {
        const skuInput = String(rawItem?.sku || "").trim().slice(0, 50);
        if (!skuInput) continue;

        const prod = allProducts.find(
          (p) =>
            p.sku === skuInput ||
            (p.variantes || []).some((v) => v.sku === skuInput)
        );
        if (!prod) continue; // Ignorar SKUs inexistentes o manipulados

        const variant = (prod.variantes || []).find(
          (v) =>
            v.sku === skuInput ||
            (rawItem?.color && v.color === String(rawItem.color).trim())
        );

        const rawQty = Math.floor(Number(rawItem?.cantidad) || 0);
        if (!Number.isFinite(rawQty) || rawQty < 1 || rawQty > 10000) continue;

        const resolved = resolveWholesaleLine(prod, variant, rawQty);
        if (resolved.precioPaquete <= 0) continue;

        totalUsd += resolved.subtotalUsd;
        costoMercanciaTotal += resolved.costoTotalUsd;

        safeItems.push({
          sku: variant?.sku || prod.sku,
          nombre: prod.nombre.slice(0, 100),
          presentacion: variant?.presentacion
            ? String(variant.presentacion).slice(0, 50)
            : prod.presentacion
              ? String(prod.presentacion).slice(0, 50)
              : undefined,
          color: variant?.color ? String(variant.color).slice(0, 50) : undefined,
          cantidad: rawQty,
          precioUnitarioUsd: resolved.precioPaquete,
          costoUnitarioUsd: resolved.costoPaquete,
          subtotalUsd: resolved.subtotalUsd,
          tarifa: resolved.tarifa,
        });
      }

      if (safeItems.length === 0) {
        return NextResponse.json(
          { error: "No se encontraron productos válidos del catálogo en el pedido." },
          { status: 400 }
        );
      }

      totalUsd = Math.round(totalUsd * 100) / 100;
      costoMercanciaTotal = Math.round(costoMercanciaTotal * 100) / 100;

      const parsedTasa = Number.isFinite(serverBcvRate) && serverBcvRate > 0 ? serverBcvRate : 880.12;
      const totalVes = calculateVesTotal(totalUsd, parsedTasa);

      const fleteRetiro = 5.0; // Base por retiro
      const embalaje = 0.5; // Embalaje unitario
      const fiscal = calculateOrderFiscal(totalUsd, costoMercanciaTotal, fleteRetiro, embalaje, false);

      // Garantizar formato válido #SUMI-XXXX y no colisión con pedidos existentes
      const existingCodes = existingOrders.map((o) => o.codigo);
      const requestedCode = String(orderCode).trim().toUpperCase().slice(0, 20);
      const isValidFormat = /^#SUMI-\d{4,5}$/.test(requestedCode);
      const finalCode =
        isValidFormat && !existingCodes.includes(requestedCode)
          ? requestedCode
          : generateUniqueOrderCode(existingCodes);

      const orderData: Order = {
        id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        codigo: finalCode,
        origen: "web",
        clienteNombre: String(nombre || "Cliente Web").slice(0, 100),
        clienteTelefono: String(telefono || "").slice(0, 50),
        zonaEntrega: String(zonaEntrega || "").slice(0, 100),
        direccion: String(direccion || "").slice(0, 255),
        metodoPago: String(metodoPago || "Pago Móvil / Transferencia Bs (Tasa BCV)").slice(0, 100),
        items: safeItems,
        totalUsd,
        totalVes,
        tasaBcv: parsedTasa,
        costoMercanciaUsd: costoMercanciaTotal,
        gastoFleteRetiroUsd: fleteRetiro,
        gastoEmbalajeUsd: embalaje,
        conIva: fiscal.conIva,
        ivaMontoUsd: fiscal.ivaMontoUsd,
        debitoFiscalUsd: fiscal.debitoFiscalUsd,
        creditoFiscalUsd: fiscal.creditoFiscalUsd,
        gananciaBrutaUsd: fiscal.margenBrutoUsd,
        gananciaNetaUsd: fiscal.gananciaNetaUsd,
        reparto: fiscal.reparto,
        estado: "pendiente",
        createdAt: now,
        updatedAt: now,
      };

      await saveOrder(orderData);
    }

    // 2. Intentar actualizar estado en tabla dedicada
    const { error: tableError } = await supabaseAdmin
      .from("carritos_abandonados")
      .update({
        estado: "completado",
        updated_at: now,
      })
      .eq("session_id", cleanSessionId);

    if (!tableError) {
      return NextResponse.json({ success: true });
    }

    // 3. Fallback: Actualizar en configuracion.data.carritos_abandonados
    const { data: configRow } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (configRow?.data?.carritos_abandonados) {
      const carritos: any[] = configRow.data.carritos_abandonados.map((c: any) =>
        c.session_id === cleanSessionId ? { ...c, estado: "completado", updated_at: now } : c
      );

      await supabaseAdmin
        .from("configuracion")
        .update({
          data: {
            ...configRow.data,
            carritos_abandonados: carritos,
          },
        })
        .eq("id", 1);
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return createSafeErrorResponse(err, "No se pudo registrar el pedido.");
  }
}
