import { NextRequest, NextResponse } from "next/server";
import { updateVariant, deleteVariant } from "@/lib/supabase/queries";
import { isAdminAuthenticated } from "@/lib/actions/auth";
import { revalidateTag } from "next/cache";
import { createSafeErrorResponse } from "@/lib/security/errors";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function cleanNumber(val: any): number | null {
  if (val === undefined || val === null || val === "") return null;
  const s = String(val).replace(/[$€\s]/g, "").replace(",", ".").trim();
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

// PUT /api/variants/[id] — Modificar una variante
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const updates: Record<string, any> = {};
    if (body.sku !== undefined) updates.sku = String(body.sku).trim();
    if (body.color !== undefined) updates.color = String(body.color).trim();
    if (body.presentacion !== undefined) updates.presentacion = body.presentacion;
    if (body.costo_mayor_usd !== undefined) updates.costo_mayor_usd = cleanNumber(body.costo_mayor_usd);
    if (body.costo_gran_mayor_usd !== undefined) updates.costo_gran_mayor_usd = cleanNumber(body.costo_gran_mayor_usd);
    if (body.precio_mayor_usd !== undefined) updates.precio_mayor_usd = cleanNumber(body.precio_mayor_usd) ?? 0;
    if (body.min_mayor !== undefined) updates.min_mayor = Math.max(1, Math.round(cleanNumber(body.min_mayor) || 1));
    if (body.precio_gran_mayor_usd !== undefined) updates.precio_gran_mayor_usd = cleanNumber(body.precio_gran_mayor_usd) ?? 0;
    if (body.min_gran_mayor !== undefined) updates.min_gran_mayor = Math.max(1, Math.round(cleanNumber(body.min_gran_mayor) || 1));
    if (body.descuento_porcentaje !== undefined) {
      updates.descuento_porcentaje = Math.max(0, Math.min(99, Math.round(cleanNumber(body.descuento_porcentaje) || 0)));
    }
    if (body.stock !== undefined) updates.stock = Math.max(0, Math.round(cleanNumber(body.stock) || 0));
    if (body.activo !== undefined) updates.activo = Boolean(body.activo);

    const updated = await updateVariant(id, updates);
    revalidateTag("products");
    return NextResponse.json(updated);
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo actualizar la variante.", 500);
  }
}

// DELETE /api/variants/[id] — Eliminar una variante
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { id } = await params;
    await deleteVariant(id);
    revalidateTag("products");
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo eliminar la variante.", 500);
  }
}
