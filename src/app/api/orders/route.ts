import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/actions/auth";
import { getOrders, saveOrder, updateOrder, updateOrderStatus, deleteOrder, getAllProductsAdmin } from "@/lib/supabase/queries";
import { generateOrderCode } from "@/lib/orders/orderCode";
import { Order, OrderItem, OrderStatus } from "@/types/order";
import { formatUsd, formatVes, calculateVesTotal } from "@/lib/currency/format";
import { resolveWholesaleLine, calculateOrderFiscal } from "@/lib/pricing/pricing";
import { createSafeErrorResponse } from "@/lib/security/errors";

// GET /api/orders — Listar todos los pedidos (admin)
export async function GET() {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const orders = await getOrders();
    return NextResponse.json({ ok: true, orders });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudieron obtener los pedidos.", 500, true);
  }
}

// POST /api/orders — Registrar un pedido manual desde el panel
export async function POST(req: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const {
      clienteNombre,
      clienteTelefono,
      zonaEntrega,
      direccion,
      metodoPago,
      tipoPago,
      referenciaPago,
      notas,
      items,
      conIva,
      costoDeliveryUsd,
      gastoFleteRetiroUsd,
      gastoEmbalajeUsd,
      tasaBcv,
    } = body;

    if (!clienteNombre || !clienteTelefono || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Nombre, teléfono y al menos un producto son obligatorios" },
        { status: 400 }
      );
    }

    // Traer productos para calcular costos reales
    const allProducts = await getAllProductsAdmin();
    const parsedTasa = Number(tasaBcv) || 880.12;

    // Calcular montos y costos exactos
    let totalUsd = 0;
    let costoMercanciaTotal = 0;

    const formattedItems: OrderItem[] = items.map((it: any) => {
      const prod = allProducts.find((p) => p.sku === it.sku || p.id === it.productoId || (p.variantes || []).some((v) => v.sku === it.sku));
      const variant = (prod?.variantes || []).find((v) => v.sku === it.sku || (it.color && v.color === it.color));

      const cantidad = Number(it.cantidad) || 1;
      let tarifa: "mayor" | "gran_mayor" = it.tarifa === "gran_mayor" ? "gran_mayor" : "mayor";
      let precioPaquete = Number(it.precioPaquete) || 0;
      let costoPaquete = Number(it.costoPaquete) || precioPaquete * 0.75;
      let subtotal = it.subtotalUsd !== undefined ? Number(it.subtotalUsd) : 0;
      let costoTotalItem = it.costoTotalUsd !== undefined ? Number(it.costoTotalUsd) : 0;

      if (prod) {
        const resolved = resolveWholesaleLine(prod, variant, cantidad);
        tarifa = resolved.tarifa;
        precioPaquete = resolved.precioPaquete || Number(it.precioPaquete) || 0;
        costoPaquete = resolved.costoPaquete || Number(it.costoPaquete) || precioPaquete * 0.75;
        subtotal = resolved.subtotalUsd;
        costoTotalItem = resolved.costoTotalUsd;
      } else if (it.subtotalUsd === undefined) {
        const fallbackStep = tarifa === "gran_mayor" ? 100 : 50;
        const paquetes = cantidad / fallbackStep;
        subtotal = Math.round(precioPaquete * paquetes * 100) / 100;
        costoTotalItem = Math.round(costoPaquete * paquetes * 100) / 100;
      }

      totalUsd += subtotal;
      costoMercanciaTotal += costoTotalItem;

      return {
        sku: String(it.sku || prod?.sku || "SKU"),
        nombre: String(it.nombre || prod?.nombre || "Producto"),
        presentacion: it.presentacion ? String(it.presentacion) : undefined,
        color: it.color ? String(it.color) : undefined,
        cantidad,
        precioUnitarioUsd: precioPaquete,
        costoUnitarioUsd: costoPaquete,
        subtotalUsd: subtotal,
        tarifa,
      };
    });

    const deliveryUsd = Math.max(0, Math.round((Number(costoDeliveryUsd) || 0) * 100) / 100);
    totalUsd = Math.round((totalUsd + deliveryUsd) * 100) / 100;
    costoMercanciaTotal = Math.round(costoMercanciaTotal * 100) / 100;

    const fleteRetiro = gastoFleteRetiroUsd !== undefined ? Number(gastoFleteRetiroUsd) : 5.0;
    const embalaje = gastoEmbalajeUsd !== undefined ? Number(gastoEmbalajeUsd) : 0.5;

    const fiscal = calculateOrderFiscal(
      totalUsd,
      costoMercanciaTotal,
      fleteRetiro,
      embalaje,
      Boolean(conIva)
    );

    const totalVes = calculateVesTotal(totalUsd, parsedTasa);
    // Obtener pedidos existentes para garantizar que el código de 4 dígitos no se repita
    const existingOrders = await getOrders();
    const existingCodes = existingOrders.map((o) => o.codigo);
    const orderCode = generateOrderCode(existingCodes); // #SUMI-XXXX de 4 dígitos no correlativos garantizado único
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      codigo: orderCode,
      origen: "manual",
      clienteNombre: String(clienteNombre).trim(),
      clienteTelefono: String(clienteTelefono).trim(),
      zonaEntrega: String(zonaEntrega || "").trim(),
      direccion: String(direccion || "").trim(),
      metodoPago: String(metodoPago || "Pago Móvil / Transferencia Bs (Tasa BCV)").trim(),
      tipoPago: tipoPago ? String(tipoPago).trim() : "bolivares",
      referenciaPago: referenciaPago ? String(referenciaPago).replace(/\D/g, "").slice(0, 6) : undefined,
      notas: notas ? String(notas).trim() : undefined,
      items: formattedItems,
      totalUsd,
      totalVes,
      tasaBcv: parsedTasa,
      costoMercanciaUsd: costoMercanciaTotal,
      costoDeliveryUsd: deliveryUsd,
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

    const saved = await saveOrder(newOrder);
    if (!saved) {
      return NextResponse.json({ error: "No se pudo guardar el pedido" }, { status: 500 });
    }

    // Preparar el texto estructurado de WhatsApp para enviar al cliente
    const tasaBcvStr = parsedTasa.toLocaleString("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    let whatsappText = `_*SUMILISTO*_\n`;
    whatsappText += `Resumen de su pedido *${orderCode}*\n\n`;
    whatsappText += `Cliente: _*${newOrder.clienteNombre}*_\n`;
    whatsappText += `Teléfono: ${newOrder.clienteTelefono}\n`;
    if (newOrder.zonaEntrega) whatsappText += `Zona: ${newOrder.zonaEntrega}\n`;
    if (newOrder.direccion) whatsappText += `Dirección: ${newOrder.direccion}\n`;
    whatsappText += `Método de Pago Acordado: ${newOrder.metodoPago}\n`;
    if (newOrder.referenciaPago) whatsappText += `Referencia de Pago: *${newOrder.referenciaPago}*\n`;
    if (newOrder.notas) whatsappText += `Observaciones: ${newOrder.notas}\n`;

    whatsappText += `\nDETALLES DE ARTÍCULOS:\n`;
    newOrder.items.forEach((it, idx) => {
      const tarifaDesc = it.tarifa === "gran_mayor" ? "Gran Mayor" : "Mayor";
      const pres = it.presentacion
        ? ` (${it.presentacion})`
        : it.color
          ? ` (${it.color})`
          : "";
      whatsappText += `${idx + 1}. ${it.nombre}${pres} - _*${it.cantidad} unds (${tarifaDesc}) = ${formatUsd(it.subtotalUsd)}*_\n`;
    });

    whatsappText += `\nTotal a pagar (BCV ${tasaBcvStr}): _*${formatUsd(totalUsd)} = ${formatVes(totalVes)}*_\n\n`;
    whatsappText += `_Gracias por preferir a *Sumilisto* para tus suministros mayoristas._\n`;
    whatsappText += `_*¡Feliz día!*_`;

    // Normalizar número telefónico del cliente para abrir su chat de WhatsApp
    let rawPhone = newOrder.clienteTelefono.replace(/[^0-9]/g, "");
    if (rawPhone.startsWith("0")) {
      rawPhone = "58" + rawPhone.slice(1);
    } else if (!rawPhone.startsWith("58") && rawPhone.length === 10) {
      rawPhone = "58" + rawPhone;
    }

    const whatsappUrl = `https://wa.me/${rawPhone}?text=${encodeURIComponent(whatsappText)}`;

    return NextResponse.json({
      ok: true,
      order: newOrder,
      whatsappText,
      whatsappUrl,
    });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo registrar el pedido.", 500, true);
  }
}

// PUT /api/orders — Editar / actualizar un pedido completo
export async function PUT(req: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const {
      id,
      orderId = id,
      clienteNombre,
      clienteTelefono,
      zonaEntrega,
      direccion,
      metodoPago,
      tipoPago,
      referenciaPago,
      notas,
      items,
      conIva,
      costoDeliveryUsd,
      gastoFleteRetiroUsd,
      gastoEmbalajeUsd,
      tasaBcv,
      estado,
    } = body;

    const targetId = orderId || id;
    if (!targetId) {
      return NextResponse.json({ error: "orderId es requerido" }, { status: 400 });
    }

    if (!clienteNombre || !clienteTelefono || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Nombre, teléfono y al menos un producto son requeridos" },
        { status: 400 }
      );
    }

    const allProducts = await getAllProductsAdmin();
    const parsedTasa = Number(tasaBcv) || 880.12;

    let totalUsd = 0;
    let costoMercanciaTotal = 0;

    const formattedItems: OrderItem[] = items.map((it: any) => {
      const prod = allProducts.find(
        (p) => p.sku === it.sku || p.id === it.productoId || (p.variantes || []).some((v) => v.sku === it.sku)
      );
      const variant = (prod?.variantes || []).find((v) => v.sku === it.sku || (it.color && v.color === it.color));

      const cantidad = Number(it.cantidad) || 1;
      let tarifa: "mayor" | "gran_mayor" = it.tarifa === "gran_mayor" ? "gran_mayor" : "mayor";
      let precioPaquete = Number(it.precioUnitarioUsd !== undefined ? it.precioUnitarioUsd : it.precioPaquete) || 0;
      let costoPaquete = Number(it.costoUnitarioUsd !== undefined ? it.costoUnitarioUsd : it.costoPaquete) || (precioPaquete > 0 ? precioPaquete * 0.75 : 0);
      let subtotal = it.subtotalUsd !== undefined ? Number(it.subtotalUsd) : 0;
      let costoTotalItem = it.costoTotalUsd !== undefined ? Number(it.costoTotalUsd) : 0;

      if (prod && (subtotal === 0 || it.autoCalculate)) {
        const resolved = resolveWholesaleLine(prod, variant, cantidad);
        tarifa = resolved.tarifa;
        precioPaquete = resolved.precioPaquete || precioPaquete;
        costoPaquete = resolved.costoPaquete || costoPaquete;
        subtotal = resolved.subtotalUsd;
        costoTotalItem = resolved.costoTotalUsd;
      } else if (subtotal === 0 && precioPaquete > 0) {
        const fallbackStep = tarifa === "gran_mayor" ? 100 : 50;
        const paquetes = cantidad / fallbackStep;
        subtotal = Math.round(precioPaquete * paquetes * 100) / 100;
        costoTotalItem = Math.round(costoPaquete * paquetes * 100) / 100;
      } else if (costoTotalItem === 0) {
        const step = variant?.minMayor || prod?.minMayor || (tarifa === "gran_mayor" ? 100 : 50);
        const paquetes = cantidad / (step > 0 ? step : 50);
        costoTotalItem = Math.round(costoPaquete * paquetes * 100) / 100;
      }

      totalUsd += subtotal;
      costoMercanciaTotal += costoTotalItem;

      return {
        sku: String(it.sku || prod?.sku || "SKU"),
        nombre: String(it.nombre || prod?.nombre || "Producto"),
        presentacion: it.presentacion ? String(it.presentacion) : undefined,
        color: it.color ? String(it.color) : undefined,
        cantidad,
        precioUnitarioUsd: precioPaquete,
        costoUnitarioUsd: costoPaquete,
        subtotalUsd: Math.round(subtotal * 100) / 100,
        tarifa,
      };
    });

    const deliveryUsd = Math.max(0, Math.round((Number(costoDeliveryUsd) || 0) * 100) / 100);
    totalUsd = Math.round((totalUsd + deliveryUsd) * 100) / 100;
    costoMercanciaTotal = Math.round(costoMercanciaTotal * 100) / 100;

    const fleteRetiro = gastoFleteRetiroUsd !== undefined ? Number(gastoFleteRetiroUsd) : 5.0;
    const embalaje = gastoEmbalajeUsd !== undefined ? Number(gastoEmbalajeUsd) : 0.5;

    const fiscal = calculateOrderFiscal(
      totalUsd,
      costoMercanciaTotal,
      fleteRetiro,
      embalaje,
      Boolean(conIva)
    );

    const totalVes = calculateVesTotal(totalUsd, parsedTasa);
    const now = new Date().toISOString();

    const updates: Partial<Order> = {
      clienteNombre: String(clienteNombre).trim(),
      clienteTelefono: String(clienteTelefono).trim(),
      zonaEntrega: String(zonaEntrega || "").trim(),
      direccion: String(direccion || "").trim(),
      metodoPago: String(metodoPago || "Pago Móvil / Transferencia Bs (Tasa BCV)").trim(),
      tipoPago: tipoPago ? String(tipoPago).trim() : "bolivares",
      referenciaPago: referenciaPago ? String(referenciaPago).replace(/\D/g, "").slice(0, 6) : undefined,
      notas: notas ? String(notas).trim() : undefined,
      items: formattedItems,
      totalUsd,
      totalVes,
      tasaBcv: parsedTasa,
      costoMercanciaUsd: costoMercanciaTotal,
      costoDeliveryUsd: deliveryUsd,
      gastoFleteRetiroUsd: fleteRetiro,
      gastoEmbalajeUsd: embalaje,
      conIva: fiscal.conIva,
      ivaMontoUsd: fiscal.ivaMontoUsd,
      debitoFiscalUsd: fiscal.debitoFiscalUsd,
      creditoFiscalUsd: fiscal.creditoFiscalUsd,
      gananciaBrutaUsd: fiscal.margenBrutoUsd,
      gananciaNetaUsd: fiscal.gananciaNetaUsd,
      reparto: fiscal.reparto,
      updatedAt: now,
    };

    if (estado !== undefined) {
      updates.estado = estado as OrderStatus;
      if (estado === "cancelado") {
        updates.cancelledAt = now;
      } else {
        updates.cancelledAt = undefined;
      }
    }

    const ok = await updateOrder(targetId, updates);
    if (!ok) {
      return NextResponse.json({ error: "No se pudo actualizar el pedido" }, { status: 500 });
    }

    const existingOrders = await getOrders();
    const updatedOrder = existingOrders.find((o) => o.id === targetId || o.codigo === targetId);

    return NextResponse.json({
      ok: true,
      order: updatedOrder || { id: targetId, ...updates },
    });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo actualizar el pedido.", 500, true);
  }
}

// PATCH /api/orders — Actualizar estado o régimen fiscal (con/sin IVA) del pedido
export async function PATCH(req: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { orderId, estado, conIva, tipoPago, referenciaPago, metodoPago } = body;

    if (!orderId) {
      return NextResponse.json({ error: "orderId es requerido" }, { status: 400 });
    }

    const updates: Partial<Order> = {};

    if (estado !== undefined) {
      updates.estado = estado as OrderStatus;
      if (estado === "cancelado") {
        updates.cancelledAt = new Date().toISOString();
      } else {
        updates.cancelledAt = undefined;
      }
    }

    if (conIva !== undefined) {
      const isConIva = Boolean(conIva);
      updates.conIva = isConIva;
      // Recalcular métricas fiscales sobre el pedido existente
      const existingOrders = await getOrders();
      const existingOrder = existingOrders.find((o) => o.id === orderId || o.codigo === orderId);
      if (existingOrder) {
        const fiscal = calculateOrderFiscal(
          existingOrder.totalUsd || 0,
          existingOrder.costoMercanciaUsd || 0,
          existingOrder.gastoFleteRetiroUsd !== undefined ? existingOrder.gastoFleteRetiroUsd : 5.0,
          existingOrder.gastoEmbalajeUsd !== undefined ? existingOrder.gastoEmbalajeUsd : 0.5,
          isConIva
        );
        updates.ivaMontoUsd = fiscal.ivaMontoUsd;
        updates.debitoFiscalUsd = fiscal.debitoFiscalUsd;
        updates.creditoFiscalUsd = fiscal.creditoFiscalUsd;
        updates.gananciaNetaUsd = fiscal.gananciaNetaUsd;
        updates.reparto = fiscal.reparto;
      }
    }

    if (tipoPago !== undefined) {
      updates.tipoPago = String(tipoPago).trim();
    }

    if (referenciaPago !== undefined) {
      updates.referenciaPago = referenciaPago ? String(referenciaPago).replace(/\D/g, "").slice(0, 6) : undefined;
    }

    if (metodoPago !== undefined) {
      updates.metodoPago = String(metodoPago).trim();
    }

    const ok = await updateOrder(orderId, updates);
    if (!ok) {
      return NextResponse.json({ error: "No se pudo actualizar el pedido" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, updates });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo actualizar el pedido.", 500, true);
  }
}

// DELETE /api/orders — Eliminar un pedido
export async function DELETE(req: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("id");

    if (!orderId) {
      return NextResponse.json({ error: "id es requerido" }, { status: 400 });
    }

    const ok = await deleteOrder(orderId);
    return NextResponse.json({ ok });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo eliminar el pedido.", 500, true);
  }
}
