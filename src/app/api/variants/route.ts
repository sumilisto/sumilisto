import { NextRequest, NextResponse } from "next/server";
import { createVariant } from "@/lib/supabase/queries";
import { isAdminAuthenticated } from "@/lib/actions/auth";
import { revalidateTag } from "next/cache";
import { createSafeErrorResponse } from "@/lib/security/errors";

// POST /api/variants — Crear una nueva variante de producto
export async function POST(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();

    if (!body.producto_id || !body.sku || !body.color) {
      return NextResponse.json(
        { error: "producto_id, sku y color son obligatorios" },
        { status: 400 }
      );
    }

    const newVariant = await createVariant({
      producto_id: body.producto_id,
      sku: body.sku.trim(),
      color: body.color.trim(),
      presentacion: body.presentacion || body.color || "Unidad",
      costo_mayor_usd: body.costo_mayor_usd ? Number(body.costo_mayor_usd) : null,
      costo_gran_mayor_usd: body.costo_gran_mayor_usd ? Number(body.costo_gran_mayor_usd) : null,
      precio_mayor_usd: Number(body.precio_mayor_usd) || 0,
      min_mayor: Number(body.min_mayor) || 1,
      precio_gran_mayor_usd: Number(body.precio_gran_mayor_usd) || 0,
      min_gran_mayor: Number(body.min_gran_mayor) || 5,
      descuento_porcentaje: Math.max(0, Math.min(99, Math.round(Number(body.descuento_porcentaje) || 0))),
      stock: Number(body.stock) || 0,
      activo: body.activo ?? true,
    });

    revalidateTag("products");
    return NextResponse.json(newVariant, { status: 201 });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo crear la variante.", 500);
  }
}
