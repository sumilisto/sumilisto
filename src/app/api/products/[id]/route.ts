import { NextRequest, NextResponse } from "next/server";
import {
  getProductBySlug,
  updateProduct,
  deleteProduct,
  createVariant,
  updateVariant,
  deleteVariant,
} from "@/lib/supabase/queries";
import { supabaseAdmin } from "@/lib/supabase/admin";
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

// GET /api/products/[id] — Obtener un producto por ID
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Intentar buscar por ID primero
    const { data, error } = await supabaseAdmin
      .from("productos")
      .select(`*, variantes (*), producto_fotos (*)`)
      .eq("id", id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 });
    }

    // Blindaje de seguridad: si no es admin autenticado, eliminar costos confidenciales
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      delete data.costo_mayor_usd;
      delete data.costo_gran_mayor_usd;
      if (Array.isArray(data.variantes)) {
        data.variantes = data.variantes.map(({ costo_mayor_usd, costo_gran_mayor_usd, ...v }: any) => v);
      }
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo obtener el producto.");
  }
}

// PUT /api/products/[id] — Actualizar producto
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

    // Separar variantes del producto base
    const { variantes, ...productData } = body;

    // Normalizar campos en productData si vienen con camelCase
    const cleanProductData: Record<string, any> = {};
    if (productData.nombre !== undefined) cleanProductData.nombre = productData.nombre;
    if (productData.categoria !== undefined) cleanProductData.categoria = productData.categoria;
    if (productData.descripcion !== undefined) cleanProductData.descripcion = productData.descripcion;
    if (productData.descripcionLarga !== undefined && cleanProductData.descripcion === undefined) {
      cleanProductData.descripcion = productData.descripcionLarga;
    }
    if (productData.unidad_venta !== undefined) cleanProductData.unidad_venta = productData.unidad_venta;
    if (productData.unidadVenta !== undefined && cleanProductData.unidad_venta === undefined) {
      cleanProductData.unidad_venta = productData.unidadVenta;
    }
    if (productData.activo !== undefined) cleanProductData.activo = productData.activo;
    if (productData.destacado !== undefined) cleanProductData.destacado = productData.destacado;

    // Normalizar costos y precios mayoristas
    const rawCostoMayor = productData.costo_mayor_usd !== undefined ? productData.costo_mayor_usd : productData.costoMayorUsd;
    if (rawCostoMayor !== undefined) {
      cleanProductData.costo_mayor_usd = rawCostoMayor !== null && rawCostoMayor !== "" ? Number(rawCostoMayor) : null;
    }
    const rawCostoGranMayor = productData.costo_gran_mayor_usd !== undefined ? productData.costo_gran_mayor_usd : productData.costoGranMayorUsd;
    if (rawCostoGranMayor !== undefined) {
      cleanProductData.costo_gran_mayor_usd = rawCostoGranMayor !== null && rawCostoGranMayor !== "" ? Number(rawCostoGranMayor) : null;
    }

    const rawPrecioMayor = productData.precio_mayor_usd !== undefined ? productData.precio_mayor_usd : productData.precioMayorUsd;
    const rawPrecioGranMayor = productData.precio_gran_mayor_usd !== undefined ? productData.precio_gran_mayor_usd : productData.precioGranMayorUsd;
    const rawMinMayor = productData.min_mayor !== undefined ? productData.min_mayor : productData.minMayor;
    const rawMinGranMayor = productData.min_gran_mayor !== undefined ? productData.min_gran_mayor : productData.minGranMayor;

    // Actualizar producto base
    const updated = await updateProduct(id, cleanProductData);

    // Si se enviaron variantes explícitas, actualizarlas
    if (variantes && Array.isArray(variantes)) {
      for (const v of variantes) {
        if (v.id) {
          await updateVariant(v.id, {
            sku: v.sku?.trim(),
            color: v.color?.trim(),
            presentacion: v.presentacion,
            costo_mayor_usd: cleanNumber(v.costo_mayor_usd !== undefined ? v.costo_mayor_usd : v.costoMayorUsd),
            costo_gran_mayor_usd: cleanNumber(v.costo_gran_mayor_usd !== undefined ? v.costo_gran_mayor_usd : v.costoGranMayorUsd),
            precio_mayor_usd: cleanNumber(v.precio_mayor_usd !== undefined ? v.precio_mayor_usd : v.precioMayorUsd) ?? 0,
            min_mayor: cleanNumber(v.min_mayor !== undefined ? v.min_mayor : v.minMayor) ?? 1,
            precio_gran_mayor_usd: cleanNumber(v.precio_gran_mayor_usd !== undefined ? v.precio_gran_mayor_usd : v.precioGranMayorUsd) ?? 0,
            min_gran_mayor: cleanNumber(v.min_gran_mayor !== undefined ? v.min_gran_mayor : v.minGranMayor) ?? 1,
            stock: cleanNumber(v.stock) ?? 0,
            activo: v.activo,
          });
        } else {
          // Nueva variante
          await createVariant({
            producto_id: id,
            sku: v.sku?.trim() || `${cleanProductData.nombre || "VAR"}-${Date.now()}`,
            color: v.color?.trim() || "Estándar",
            presentacion: v.presentacion || cleanProductData.unidad_venta || "Unidad",
            costo_mayor_usd: cleanNumber(v.costo_mayor_usd !== undefined ? v.costo_mayor_usd : v.costoMayorUsd),
            costo_gran_mayor_usd: cleanNumber(v.costo_gran_mayor_usd !== undefined ? v.costo_gran_mayor_usd : v.costoGranMayorUsd),
            precio_mayor_usd: cleanNumber(v.precio_mayor_usd !== undefined ? v.precio_mayor_usd : v.precioMayorUsd) ?? 0,
            min_mayor: cleanNumber(v.min_mayor !== undefined ? v.min_mayor : v.minMayor) ?? 1,
            precio_gran_mayor_usd: cleanNumber(v.precio_gran_mayor_usd !== undefined ? v.precio_gran_mayor_usd : v.precioGranMayorUsd) ?? 0,
            min_gran_mayor: cleanNumber(v.min_gran_mayor !== undefined ? v.min_gran_mayor : v.minGranMayor) ?? 5,
            stock: cleanNumber(v.stock) ?? 0,
            activo: v.activo ?? true,
          });
        }
      }
    } else if (rawCostoMayor !== undefined || rawPrecioMayor !== undefined) {
      // Si no se enviaron variantes pero el usuario actualizó costo o precio en el formulario general,
      // SOLO sincronizar si el producto tiene 1 sola variante (producto simple sin múltiples variantes diferenciadas).
      // Esto previene sobrescribir accidentalmente variantes con precios o márgenes independientes (ej. Marrón vs Rojo).
      const { count } = await supabaseAdmin
        .from("variantes")
        .select("id", { count: "exact", head: true })
        .eq("producto_id", id);

      if (count !== null && count <= 1) {
        const variantUpdates: Record<string, any> = {};
        if (rawCostoMayor !== undefined) variantUpdates.costo_mayor_usd = cleanProductData.costo_mayor_usd;
        if (rawCostoGranMayor !== undefined) variantUpdates.costo_gran_mayor_usd = cleanProductData.costo_gran_mayor_usd;
        if (rawPrecioMayor !== undefined && rawPrecioMayor !== null && rawPrecioMayor !== "") variantUpdates.precio_mayor_usd = Number(rawPrecioMayor);
        if (rawPrecioGranMayor !== undefined && rawPrecioGranMayor !== null && rawPrecioGranMayor !== "") variantUpdates.precio_gran_mayor_usd = Number(rawPrecioGranMayor);
        if (rawMinMayor !== undefined && rawMinMayor !== null && rawMinMayor !== "") variantUpdates.min_mayor = Number(rawMinMayor);
        if (rawMinGranMayor !== undefined && rawMinGranMayor !== null && rawMinGranMayor !== "") variantUpdates.min_gran_mayor = Number(rawMinGranMayor);

        if (Object.keys(variantUpdates).length > 0) {
          await supabaseAdmin.from("variantes").update(variantUpdates).eq("producto_id", id);
        }
      }
    }

    revalidateTag("products");
    return NextResponse.json(updated);
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo actualizar el producto.");
  }
}

// DELETE /api/products/[id] — Eliminar producto (y sus variantes/fotos en cascada)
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

    // Obtener fotos para limpiar Storage
    const { data: fotos } = await supabaseAdmin
      .from("producto_fotos")
      .select("url")
      .eq("producto_id", id);

    // Limpiar archivos del Storage
    if (fotos && fotos.length > 0) {
      const paths = fotos
        .map((f) => {
          const base = `/storage/v1/object/public/productos/`;
          const idx = f.url.indexOf(base);
          return idx >= 0 ? f.url.slice(idx + base.length) : null;
        })
        .filter(Boolean) as string[];

      if (paths.length > 0) {
        await supabaseAdmin.storage.from("productos").remove(paths);
      }
    }

    // 1. Eliminar fotos de la base de datos
    await supabaseAdmin.from("producto_fotos").delete().eq("producto_id", id);

    // 2. Eliminar variantes asociadas
    await supabaseAdmin.from("variantes").delete().eq("producto_id", id);

    // 3. Eliminar producto
    await deleteProduct(id);
    revalidateTag("products");
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo eliminar el producto.");
  }
}
