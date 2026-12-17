import { supabaseAdmin } from "@/lib/supabase/admin";
import { Product, ProductVariant, ProductPhoto } from "@/types/product";
import { Order, OrderStatus } from "@/types/order";
import { Expense, UsdtTransaction, UsdtRates, DEFAULT_USDT_RATES } from "@/types/accounting";
import { pickPublicStoreSettings } from "@/lib/constants/settings";

// ─────────────────────────────────────────────────────────
// OBTENER TODOS LOS PRODUCTOS (con variantes y fotos)
// ─────────────────────────────────────────────────────────
export async function getProducts(): Promise<Product[]> {
  const { data: productos, error } = await supabaseAdmin
    .from("productos")
    .select(`
      *,
      variantes (*),
      producto_fotos (*)
    `)
    .eq("activo", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error obteniendo productos:", error);
    return [];
  }

  // Blindaje de seguridad: el catálogo público jamás incluye costos internos de proveedor
  return (productos || []).map((p) => mapDbToProduct(p, false));
}

// ─────────────────────────────────────────────────────────
// OBTENER UN PRODUCTO POR SLUG
// ─────────────────────────────────────────────────────────
export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabaseAdmin
    .from("productos")
    .select(`
      *,
      variantes (*),
      producto_fotos (*)
    `)
    .eq("slug", slug)
    .single();

  if (error || !data) return null;
  // Blindaje de seguridad: el detalle de producto público jamás incluye costos
  return mapDbToProduct(data, false);
}

// ─────────────────────────────────────────────────────────
// OBTENER TASA BCV
// ─────────────────────────────────────────────────────────
export async function getBcvRate(): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("configuracion")
    .select("tasa_bcv")
    .eq("id", 1)
    .single();

  if (error || !data) return 880.12;
  return Number(data.tasa_bcv) || 880.12;
}

// ─────────────────────────────────────────────────────────
// OBTENER CONFIGURACIÓN / TEMA
// ─────────────────────────────────────────────────────────
export async function getSettings(): Promise<Record<string, any>> {
  const { data, error } = await supabaseAdmin
    .from("configuracion")
    .select("data, tasa_bcv")
    .eq("id", 1)
    .single();

  if (error || !data) return {};
  // SEGURIDAD (Allowlist): devolver únicamente claves públicas de diseño/tienda, jamás datos internos ni grilla
  const publicSettings = pickPublicStoreSettings(data.data);
  return { ...publicSettings, tasaBcv: Number(data.tasa_bcv) || 880.12 };
}

// ─────────────────────────────────────────────────────────
// GUARDAR CONFIGURACIÓN / TEMA
// ─────────────────────────────────────────────────────────
export async function updateSettings(settings: Record<string, any>): Promise<boolean> {
  const { tasaBcv } = settings || {};
  const allowedThemeUpdates = pickPublicStoreSettings(settings);

  // Preservar TODAS las claves internas existentes (pedidos, carritos, gastos, grilla_contenido, bcv_meta, etc.)
  const { data: currentConfig } = await supabaseAdmin
    .from("configuracion")
    .select("data")
    .eq("id", 1)
    .single();

  const existingData = currentConfig?.data || {};
  const mergedData = { ...existingData, ...allowedThemeUpdates };

  const updatePayload: Record<string, any> = { data: mergedData };
  if (tasaBcv !== undefined) {
    const parsedRate = Number(tasaBcv);
    if (Number.isFinite(parsedRate) && parsedRate > 0) {
      updatePayload.tasa_bcv = parsedRate;
    }
  }

  const { error } = await supabaseAdmin
    .from("configuracion")
    .update(updatePayload)
    .eq("id", 1);

  if (error) {
    console.error("Error guardando configuración:", error);
    return false;
  }
  return true;
}

// ─────────────────────────────────────────────────────────
// CRUD DE PRODUCTOS
// ─────────────────────────────────────────────────────────

export async function createProduct(product: {
  sku: string;
  nombre: string;
  slug: string;
  categoria: string;
  descripcion?: string;
  unidad_venta?: string;
  activo?: boolean;
  destacado?: boolean;
}) {
  const { data, error } = await supabaseAdmin
    .from("productos")
    .insert(product)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateProduct(id: string, updates: Record<string, any>) {
  const { data, error } = await supabaseAdmin
    .from("productos")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteProduct(id: string) {
  const { error } = await supabaseAdmin
    .from("productos")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
  return true;
}

// ─────────────────────────────────────────────────────────
// CRUD DE VARIANTES
// ─────────────────────────────────────────────────────────

export async function createVariant(variant: {
  producto_id: string;
  sku: string;
  color?: string;
  presentacion?: string;
  costo_mayor_usd?: number | null;
  costo_gran_mayor_usd?: number | null;
  precio_mayor_usd?: number;
  min_mayor?: number;
  precio_gran_mayor_usd?: number;
  min_gran_mayor?: number;
  descuento_porcentaje?: number;
  stock?: number;
  activo?: boolean;
}) {
  const { data, error } = await supabaseAdmin
    .from("variantes")
    .insert(variant)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function updateVariant(id: string, updates: Record<string, any>) {
  const { data, error } = await supabaseAdmin
    .from("variantes")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteVariant(id: string) {
  const { error } = await supabaseAdmin
    .from("variantes")
    .delete()
    .eq("id", id);

  if (error) throw new Error(error.message);
  return true;
}

// ─────────────────────────────────────────────────────────
// FOTOS: SUBIR Y ELIMINAR (Con Renombrado SEO Automático)
// ─────────────────────────────────────────────────────────

function generateSeoImageName(
  fileName: string,
  productName?: string,
  variantColor?: string
): string {
  const ext = fileName.split(".").pop()?.toLowerCase() || "jpg";
  const safeExt = ext === "jpeg" ? "jpg" : ext.replace(/[^a-z0-9]/g, "");

  if (productName && productName.trim().length > 0 && productName !== "Producto") {
    const slug = productName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const variantPart = variantColor && variantColor.trim() !== ""
      ? `-${variantColor.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`
      : "";

    return `${slug}${variantPart}-${Date.now()}.${safeExt}`;
  }

  // Fallback si no hay nombre de producto
  const cleanBase = fileName
    .split(".")[0]
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .toLowerCase();
  return `${cleanBase}-${Date.now()}.${safeExt}`;
}

export async function uploadProductPhoto(
  productoId: string,
  file: File | Buffer,
  fileName: string,
  options?: { alt?: string; orden?: number; isPrimary?: boolean; varianteColor?: string }
) {
  // 0. Validar límite de 10 fotos por producto
  const { count } = await supabaseAdmin
    .from("producto_fotos")
    .select("id", { count: "exact", head: true })
    .eq("producto_id", productoId);

  if ((count || 0) >= 10) {
    throw new Error("Este producto ya alcanzó el límite máximo de 10 fotos.");
  }

  // 1. Obtener nombre del producto para SEO si no viene en options.alt
  let resolvedProductName = options?.alt;
  if (!resolvedProductName || resolvedProductName.trim() === "" || resolvedProductName === "Producto") {
    const { data: prodData } = await supabaseAdmin
      .from("productos")
      .select("nombre")
      .eq("id", productoId)
      .single();
    if (prodData?.nombre) {
      resolvedProductName = prodData.nombre;
    }
  }

  // 2. Renombrar automáticamente para SEO perfecto
  const cleanFileName = generateSeoImageName(fileName, resolvedProductName, options?.varianteColor);
  const filePath = `${productoId}/${cleanFileName}`;

  const arrayBuffer = file instanceof File ? await file.arrayBuffer() : file;
  const buffer = Buffer.from(arrayBuffer as ArrayBuffer);

  const { error: uploadError } = await supabaseAdmin.storage
    .from("productos")
    .upload(filePath, buffer, {
      cacheControl: "3600",
      contentType: file instanceof File ? (file.type || "image/jpeg") : "image/jpeg",
      upsert: true,
    });

  if (uploadError) throw new Error(uploadError.message);

  // 3. Obtener URL pública
  const { data: urlData } = supabaseAdmin.storage
    .from("productos")
    .getPublicUrl(filePath);

  const publicUrl = urlData.publicUrl;

  // 4. Si es primaria, desmarcar fotos anteriores del producto
  if (options?.isPrimary) {
    await supabaseAdmin
      .from("producto_fotos")
      .update({ is_primary: false })
      .eq("producto_id", productoId);
  }

  // 5. Registrar en la tabla producto_fotos con alt y variante asignada
  const finalAlt = resolvedProductName || fileName;
  const { data: fotoData, error: fotoError } = await supabaseAdmin
    .from("producto_fotos")
    .insert({
      producto_id: productoId,
      url: publicUrl,
      alt: finalAlt,
      orden: options?.orden || 0,
      is_primary: options?.isPrimary ?? false,
      variante_color: options?.varianteColor || null,
    })
    .select()
    .single();

  if (fotoError) throw new Error(fotoError.message);
  return fotoData;
}

export async function setPhotoVariant(fotoId: string, varianteColor?: string | null) {
  const { data, error } = await supabaseAdmin
    .from("producto_fotos")
    .update({ variante_color: varianteColor ? varianteColor.trim() : null })
    .eq("id", fotoId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function setPrimaryPhoto(productoId: string, fotoId: string) {
  // Desmarcar todas las fotos del producto
  await supabaseAdmin
    .from("producto_fotos")
    .update({ is_primary: false })
    .eq("producto_id", productoId);

  // Marcar la seleccionada como primaria
  const { data, error } = await supabaseAdmin
    .from("producto_fotos")
    .update({ is_primary: true, orden: 0 })
    .eq("id", fotoId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function reorderProductPhotos(photoIds: string[]) {
  // Actualizar el orden secuencial de cada foto
  for (let i = 0; i < photoIds.length; i++) {
    const { error } = await supabaseAdmin
      .from("producto_fotos")
      .update({ orden: i })
      .eq("id", photoIds[i]);
    if (error) {
      console.error("Error al reordenar foto:", error);
    }
  }
  return true;
}

function extractSafeStoragePath(storageUrl: string): string | null {
  const bucketBase = `/storage/v1/object/public/productos/`;
  const pathIndex = storageUrl.indexOf(bucketBase);
  if (pathIndex < 0) return null;
  const rawPath = storageUrl.slice(pathIndex + bucketBase.length).split("?")[0];
  if (!rawPath || rawPath.includes("..") || rawPath.startsWith("/")) return null;
  return rawPath;
}

export async function deleteProductPhoto(fotoId: string, _storageUrl?: string) {
  // 1. Obtener URL real desde la base de datos (no confiar en storage_url enviado por cliente)
  const { data: fotoRow } = await supabaseAdmin
    .from("producto_fotos")
    .select("url")
    .eq("id", fotoId)
    .single();

  if (fotoRow?.url) {
    const filePath = extractSafeStoragePath(fotoRow.url);
    if (filePath) {
      await supabaseAdmin.storage.from("productos").remove([filePath]);
    }
  }

  // 2. Eliminar registro de la tabla
  const { error } = await supabaseAdmin
    .from("producto_fotos")
    .delete()
    .eq("id", fotoId);

  if (error) throw new Error(error.message);
  return true;
}

// ─────────────────────────────────────────────────────────
// VIDEO: SUBIR Y ELIMINAR (1 por producto)
// ─────────────────────────────────────────────────────────

const ALLOWED_VIDEO_EXTS = new Set(["mp4", "webm", "mov"]);

export async function uploadProductVideo(
  productoId: string,
  file: File | Buffer,
  fileName: string
) {
  const rawExt = (fileName.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "");
  const cleanExt = ALLOWED_VIDEO_EXTS.has(rawExt) ? rawExt : "mp4";
  const filePath = `${productoId}/video-${Date.now()}.${cleanExt}`;

  const { error: uploadError } = await supabaseAdmin.storage
    .from("productos")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
      contentType: file instanceof File ? file.type : "video/mp4",
    });

  if (uploadError) throw new Error(uploadError.message);

  const { data: urlData } = supabaseAdmin.storage
    .from("productos")
    .getPublicUrl(filePath);

  const publicUrl = urlData.publicUrl;

  const { error: updateError } = await supabaseAdmin
    .from("productos")
    .update({ video_url: publicUrl })
    .eq("id", productoId);

  if (updateError) throw new Error(updateError.message);
  return { url: publicUrl };
}

export async function deleteProductVideo(productoId: string, _storageUrl?: string) {
  // Obtener video_url real desde la base de datos (no confiar en storage_url del cliente)
  const { data: prodRow } = await supabaseAdmin
    .from("productos")
    .select("video_url")
    .eq("id", productoId)
    .single();

  if (prodRow?.video_url) {
    const filePath = extractSafeStoragePath(prodRow.video_url);
    if (filePath) {
      await supabaseAdmin.storage.from("productos").remove([filePath]);
    }
  }

  const { error } = await supabaseAdmin
    .from("productos")
    .update({ video_url: null })
    .eq("id", productoId);

  if (error) throw new Error(error.message);
  return true;
}

// ─────────────────────────────────────────────────────────
// OBTENER TODOS LOS PRODUCTOS (admin, incluye inactivos)
// ─────────────────────────────────────────────────────────
export async function getAllProductsAdmin() {
  const { data, error } = await supabaseAdmin
    .from("productos")
    .select(`
      *,
      variantes (*),
      producto_fotos (*)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error obteniendo productos admin:", error);
    return [];
  }

  return (data || []).map((p) => mapDbToProduct(p, true));
}

// ─────────────────────────────────────────────────────────
// MAPPER: DB row → Product (tipo frontend)
// ─────────────────────────────────────────────────────────
function mapDbToProduct(row: any, includeCosts: boolean = false): Product {
  const variantes: ProductVariant[] = (row.variantes || []).map((v: any) => ({
    id: v.id,
    sku: v.sku,
    color: v.color || "ESTÁNDAR",
    presentacion: v.presentacion || v.color || "Unidad",
    costoMayorUsd: includeCosts && v.costo_mayor_usd != null && v.costo_mayor_usd !== "" ? Number(v.costo_mayor_usd) : undefined,
    costoGranMayorUsd: includeCosts && v.costo_gran_mayor_usd != null && v.costo_gran_mayor_usd !== "" ? Number(v.costo_gran_mayor_usd) : undefined,
    precioMayorUsd: v.precio_mayor_usd != null && v.precio_mayor_usd !== "" ? Number(v.precio_mayor_usd) : undefined,
    minMayor: v.min_mayor || 100,
    precioGranMayorUsd: v.precio_gran_mayor_usd != null && v.precio_gran_mayor_usd !== "" ? Number(v.precio_gran_mayor_usd) : undefined,
    minGranMayor: v.min_gran_mayor || 500,
    descuentoPorcentaje: v.descuento_porcentaje != null && v.descuento_porcentaje !== "" ? Number(v.descuento_porcentaje) : 0,
    stock: v.stock || 0,
    activo: v.activo !== false,
    status: v.activo ? "disponible" : "agotado",
    isAvailable: Boolean(v.activo && (v.precio_mayor_usd || 0) > 0),
    fotos: [],
  }));

  const rawFotos = row.producto_fotos || [];
  const fotos: ProductPhoto[] = [...rawFotos]
    .sort((a: any, b: any) => {
      // Si alguno es primario, va primero
      if (a.is_primary && !b.is_primary) return -1;
      if (!a.is_primary && b.is_primary) return 1;
      return (a.orden || 0) - (b.orden || 0);
    })
    .map((f: any) => ({
      url: f.url,
      publicId: f.id,
      alt: f.alt || row.nombre,
      isPrimary: f.is_primary || false,
      varianteColor: f.variante_color || undefined,
    }));

  // Si no hay fotos, usar placeholder
  if (fotos.length === 0) {
    fotos.push({
      url: "https://placehold.co/600x600/f1f5f9/94a3b8?text=Sin+Foto",
      alt: row.nombre || "Producto",
    });
  }

  const primaryVariant = variantes.find((v) => v.isAvailable) || variantes[0];
  const hasAnyAvailable = variantes.some((v) => v.isAvailable);

  const colorsList = variantes
    .map((v) => v.color)
    .filter((c): c is string => Boolean(c && c !== "ESTÁNDAR"));

  const presentacion =
    colorsList.length > 1
      ? `${colorsList.length} Colores (${colorsList.join(", ")})`
      : primaryVariant?.color || "Unidad";

  const totalStock = variantes.reduce((sum, v) => sum + v.stock, 0);

  return {
    id: row.id,
    sku: primaryVariant?.sku || row.sku,
    nombre: row.nombre,
    slug: row.slug,
    categoria: row.categoria,
    color: primaryVariant?.color,
    presentacion,
    unidadVenta: row.unidad_venta || "100 Unidades",
    costoMayorUsd: includeCosts ? (row.costo_mayor_usd != null && row.costo_mayor_usd !== "" ? Number(row.costo_mayor_usd) : primaryVariant?.costoMayorUsd) : undefined,
    costoGranMayorUsd: includeCosts ? (row.costo_gran_mayor_usd != null && row.costo_gran_mayor_usd !== "" ? Number(row.costo_gran_mayor_usd) : primaryVariant?.costoGranMayorUsd) : undefined,
    precioMayorUsd: primaryVariant?.precioMayorUsd,
    minMayor: primaryVariant?.minMayor || 100,
    precioGranMayorUsd: primaryVariant?.precioGranMayorUsd,
    minGranMayor: primaryVariant?.minGranMayor,
    descuentoPorcentaje: primaryVariant?.descuentoPorcentaje || 0,
    stock: totalStock,
    activo: row.activo,
    destacado: row.destacado,
    fotos,
    videoUrl: row.video_url || undefined,
    status: hasAnyAvailable ? "disponible" : "agotado",
    isAvailable: hasAnyAvailable,
    descripcionLarga: row.descripcion,
    variantes,
  };
}

// ─────────────────────────────────────────────────────────
// GESTIÓN DE PEDIDOS Y CONTABILIDAD
// ─────────────────────────────────────────────────────────
export async function getOrders(): Promise<Order[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error || !data) return [];
    const allPedidos = (data.data?.pedidos || []) as Order[];

    // Auto-limpieza: pedidos cancelados que superaron los 2 minutos (120,000 ms) se purgan
    // y su código queda libre automáticamente para próximos pedidos
    const now = Date.now();
    const TWO_MINUTES_MS = 2 * 60 * 1000;
    let hadExpired = false;

    const activePedidos = allPedidos.filter((p) => {
      if (p.estado === "cancelado" && p.cancelledAt) {
        const elapsed = now - new Date(p.cancelledAt).getTime();
        if (elapsed >= TWO_MINUTES_MS) {
          hadExpired = true;
          return false; // Purgar pedido definitivamente
        }
      }
      return true;
    });

    if (hadExpired) {
      // Guardar en segundo plano la lista limpia sin los cancelados expirados
      supabaseAdmin
        .from("configuracion")
        .update({
          data: {
            ...data.data,
            pedidos: activePedidos,
          },
        })
        .eq("id", 1)
        .then(() => { });
    }

    return activePedidos;
  } catch (err) {
    console.error("Error obteniendo pedidos:", err);
    return [];
  }
}

export async function saveOrder(order: Order): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const pedidos: Order[] = currentData.pedidos || [];

    const existingIdx = pedidos.findIndex((p) => p.id === order.id);
    let updatedPedidos: Order[];
    if (existingIdx >= 0) {
      updatedPedidos = [...pedidos];
      updatedPedidos[existingIdx] = { ...pedidos[existingIdx], ...order, updatedAt: new Date().toISOString() };
    } else {
      updatedPedidos = [order, ...pedidos];
    }

    // Blindaje contra desbordamiento de base de datos: conservar los últimos 1,000 pedidos
    if (updatedPedidos.length > 1000) {
      updatedPedidos = updatedPedidos.slice(0, 1000);
    }

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          pedidos: updatedPedidos,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error guardando pedido:", err);
    return false;
  }
}

export async function updateOrder(orderId: string, updates: Partial<Order>): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const pedidos: Order[] = currentData.pedidos || [];

    const updatedPedidos = pedidos.map((p) => {
      if (p.id === orderId || p.codigo === orderId) {
        const merged: Order = { ...p, ...updates, updatedAt: new Date().toISOString() };
        if (updates.estado === "cancelado") {
          merged.cancelledAt = merged.cancelledAt || new Date().toISOString();
        } else if (updates.estado) {
          delete merged.cancelledAt;
        }
        return merged;
      }
      return p;
    });

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          pedidos: updatedPedidos,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error actualizando pedido:", err);
    return false;
  }
}

export async function updateOrderStatus(orderId: string, estado: OrderStatus): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const pedidos: Order[] = currentData.pedidos || [];

    const updatedPedidos = pedidos.map((p) => {
      if (p.id === orderId || p.codigo === orderId) {
        const updated: Order = { ...p, estado, updatedAt: new Date().toISOString() };
        if (estado === "cancelado") {
          updated.cancelledAt = updated.cancelledAt || new Date().toISOString();
        } else {
          delete updated.cancelledAt;
        }
        return updated;
      }
      return p;
    });

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          pedidos: updatedPedidos,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error actualizando estado de pedido:", err);
    return false;
  }
}

export async function deleteOrder(orderId: string): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const pedidos: Order[] = (currentData.pedidos || []).filter((p: Order) => p.id !== orderId && p.codigo !== orderId);

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          pedidos,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error eliminando pedido:", err);
    return false;
  }
}

// ─────────────────────────────────────────────────────────
// GESTIÓN DE GASTOS Y TESORERÍA USDT
// ─────────────────────────────────────────────────────────

export interface AccountingData {
  gastos: Expense[];
  operacionesUsdt: UsdtTransaction[];
  tasasUsdt: UsdtRates;
}

export async function getAccountingData(): Promise<AccountingData> {
  try {
    const { getResolvedUsdtRates } = await import("@/lib/currency/usdt");
    const [configRes, resolvedRates] = await Promise.all([
      supabaseAdmin
        .from("configuracion")
        .select("data")
        .eq("id", 1)
        .single(),
      getResolvedUsdtRates().catch(() => DEFAULT_USDT_RATES),
    ]);

    const data = configRes.data;
    if (configRes.error || !data) {
      return {
        gastos: [],
        operacionesUsdt: [],
        tasasUsdt: resolvedRates || DEFAULT_USDT_RATES,
      };
    }

    const currentData = data.data || {};
    return {
      gastos: Array.isArray(currentData.gastos) ? currentData.gastos : [],
      operacionesUsdt: Array.isArray(currentData.operaciones_usdt) ? currentData.operaciones_usdt : [],
      tasasUsdt: resolvedRates || (currentData.tasas_usdt && typeof currentData.tasas_usdt === "object"
        ? {
          tasaCompraUsdt: Number(currentData.tasas_usdt.tasaCompraUsdt) || DEFAULT_USDT_RATES.tasaCompraUsdt,
          tasaVentaUsdt: Number(currentData.tasas_usdt.tasaVentaUsdt) || DEFAULT_USDT_RATES.tasaVentaUsdt,
          ultimaActualizacion: currentData.tasas_usdt.ultimaActualizacion,
        }
        : DEFAULT_USDT_RATES),
    };
  } catch (err) {
    console.error("Error obteniendo datos contables:", err);
    return {
      gastos: [],
      operacionesUsdt: [],
      tasasUsdt: DEFAULT_USDT_RATES,
    };
  }
}

export async function saveExpense(expense: Expense): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const gastos: Expense[] = Array.isArray(currentData.gastos) ? currentData.gastos : [];

    const existingIdx = gastos.findIndex((g) => g.id === expense.id);
    let updatedGastos: Expense[];
    if (existingIdx >= 0) {
      updatedGastos = [...gastos];
      updatedGastos[existingIdx] = { ...gastos[existingIdx], ...expense };
    } else {
      updatedGastos = [expense, ...gastos];
    }

    // Conservar historial seguro de hasta 1,000 gastos
    if (updatedGastos.length > 1000) {
      updatedGastos = updatedGastos.slice(0, 1000);
    }

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          gastos: updatedGastos,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error guardando gasto:", err);
    return false;
  }
}

export async function deleteExpense(expenseId: string): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const gastos: Expense[] = (Array.isArray(currentData.gastos) ? currentData.gastos : []).filter(
      (g: Expense) => g.id !== expenseId
    );

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          gastos,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error eliminando gasto:", err);
    return false;
  }
}

export async function saveUsdtTransaction(tx: UsdtTransaction): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const operaciones: UsdtTransaction[] = Array.isArray(currentData.operaciones_usdt) ? currentData.operaciones_usdt : [];

    const existingIdx = operaciones.findIndex((o) => o.id === tx.id);
    let updatedOperaciones: UsdtTransaction[];
    if (existingIdx >= 0) {
      updatedOperaciones = [...operaciones];
      updatedOperaciones[existingIdx] = { ...operaciones[existingIdx], ...tx };
    } else {
      updatedOperaciones = [tx, ...operaciones];
    }

    if (updatedOperaciones.length > 1000) {
      updatedOperaciones = updatedOperaciones.slice(0, 1000);
    }

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          operaciones_usdt: updatedOperaciones,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error guardando operación USDT:", err);
    return false;
  }
}

export async function deleteUsdtTransaction(txId: string): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};
    const operaciones: UsdtTransaction[] = (Array.isArray(currentData.operaciones_usdt) ? currentData.operaciones_usdt : []).filter(
      (o: UsdtTransaction) => o.id !== txId
    );

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          operaciones_usdt: operaciones,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error eliminando operación USDT:", err);
    return false;
  }
}

export async function updateUsdtRates(rates: UsdtRates): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin
      .from("configuracion")
      .select("data")
      .eq("id", 1)
      .single();

    if (error) return false;
    const currentData = data?.data || {};

    const updatedRates: UsdtRates = {
      tasaCompraUsdt: Number(rates.tasaCompraUsdt) || DEFAULT_USDT_RATES.tasaCompraUsdt,
      tasaVentaUsdt: Number(rates.tasaVentaUsdt) || DEFAULT_USDT_RATES.tasaVentaUsdt,
      ultimaActualizacion: new Date().toISOString(),
    };

    const { error: updateError } = await supabaseAdmin
      .from("configuracion")
      .update({
        data: {
          ...currentData,
          tasas_usdt: updatedRates,
        },
      })
      .eq("id", 1);

    return !updateError;
  } catch (err) {
    console.error("Error actualizando tasas USDT:", err);
    return false;
  }
}
