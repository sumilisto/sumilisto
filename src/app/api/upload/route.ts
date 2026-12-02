import { NextRequest, NextResponse } from "next/server";
import {
  uploadProductPhoto,
  deleteProductPhoto,
  uploadProductVideo,
  deleteProductVideo,
  setPrimaryPhoto,
  setPhotoVariant,
  reorderProductPhotos,
} from "@/lib/supabase/queries";
import { isAdminAuthenticated } from "@/lib/actions/auth";
import { revalidateTag } from "next/cache";
import { createSafeErrorResponse } from "@/lib/security/errors";

// Restricciones de seguridad estrictas para subida de archivos
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB máximo por imagen
const MAX_VIDEO_SIZE_BYTES = 30 * 1024 * 1024; // 30 MB máximo por video

async function hasValidImageMagicBytes(file: File): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (header.length < 4) return false;
  // JPEG: FF D8 FF
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47) return true;
  // WEBP: RIFF....WEBP
  if (
    header.length >= 12 &&
    header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46 &&
    header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50
  ) return true;
  // AVIF: ....ftypavif / ftypavis
  if (
    header.length >= 12 &&
    header[4] === 0x66 && header[5] === 0x74 && header[6] === 0x79 && header[7] === 0x70
  ) {
    const brand = String.fromCharCode(header[8], header[9], header[10], header[11]);
    if (brand === "avif" || brand === "avis" || brand === "mif1") return true;
  }
  return false;
}

async function hasValidVideoMagicBytes(file: File): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (header.length < 8) return false;
  // MP4 / QuickTime MOV: ....ftyp
  if (header[4] === 0x66 && header[5] === 0x74 && header[6] === 0x79 && header[7] === 0x70) return true;
  // WebM (EBML): 1A 45 DF A3
  if (header[0] === 0x1a && header[1] === 0x45 && header[2] === 0xdf && header[3] === 0xa3) return true;
  return false;
}

// POST /api/upload — Subir foto o video de producto
export async function POST(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await request.formData();
    const action = formData.get("action") as string;

    // Acción para reordenar fotos
    if (action === "reorder") {
      const photoIdsRaw = formData.get("photo_ids") as string;
      if (!photoIdsRaw) {
        return NextResponse.json({ error: "Falta photo_ids" }, { status: 400 });
      }
      const photoIds = JSON.parse(photoIdsRaw);
      await reorderProductPhotos(photoIds);
      revalidateTag("products");
      return NextResponse.json({ ok: true });
    }

    // Acción para marcar foto como portada principal
    if (action === "set-primary") {
      const productoId = formData.get("producto_id") as string;
      const fotoId = formData.get("foto_id") as string;
      if (!productoId || !fotoId) {
        return NextResponse.json({ error: "Falta producto_id o foto_id" }, { status: 400 });
      }
      const updated = await setPrimaryPhoto(productoId, fotoId);
      revalidateTag("products");
      return NextResponse.json(updated);
    }

    // Acción para asociar foto a una variante de color específica (o dejarla general)
    if (action === "set-variant") {
      const fotoId = formData.get("foto_id") as string;
      const varianteColor = (formData.get("variante_color") as string) || null;
      if (!fotoId) {
        return NextResponse.json({ error: "Falta foto_id" }, { status: 400 });
      }
      const updated = await setPhotoVariant(fotoId, varianteColor);
      revalidateTag("products");
      return NextResponse.json(updated);
    }

    const file = formData.get("file") as File;
    const productoId = formData.get("producto_id") as string;
    const mediaType = (formData.get("type") as string) || (file?.type.startsWith("video/") ? "video" : "photo");

    if (!file || !productoId) {
      return NextResponse.json(
        { error: "Se requiere un archivo y producto_id" },
        { status: 400 }
      );
    }

    // Validación de seguridad para VIDEO
    if (mediaType === "video") {
      if (!ALLOWED_VIDEO_TYPES.has(file.type) || !(await hasValidVideoMagicBytes(file))) {
        return NextResponse.json(
          { error: "Tipo o firma de video no permitido. Solo se aceptan formatos MP4, MOV o WebM válidos." },
          { status: 400 }
        );
      }
      if (file.size > MAX_VIDEO_SIZE_BYTES) {
        return NextResponse.json(
          { error: "El archivo de video supera el límite de 30 MB." },
          { status: 400 }
        );
      }

      const videoResult = await uploadProductVideo(productoId, file, file.name);
      revalidateTag("products");
      return NextResponse.json(videoResult, { status: 201 });
    }

    // Validación de seguridad para FOTO
    if (!ALLOWED_IMAGE_TYPES.has(file.type) || !(await hasValidImageMagicBytes(file))) {
      return NextResponse.json(
        { error: "Tipo o firma de imagen no permitido. Solo se aceptan archivos WebP, JPG, PNG o AVIF válidos." },
        { status: 400 }
      );
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "La imagen supera el límite máximo de 8 MB." },
        { status: 400 }
      );
    }

    // Subida de FOTO (hasta 10 fotos)
    const alt = (formData.get("alt") as string) || "";
    const orden = parseInt((formData.get("orden") as string) || "0", 10);
    const isPrimary = formData.get("is_primary") === "true";
    const varianteColor = (formData.get("variante_color") as string) || undefined;

    const foto = await uploadProductPhoto(productoId, file, file.name, {
      alt,
      orden,
      isPrimary,
      varianteColor,
    });

    revalidateTag("products");
    return NextResponse.json(foto, { status: 201 });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo subir el archivo multimedia.", 500);
  }
}

// DELETE /api/upload — Eliminar foto o video de producto
export async function DELETE(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { tipo, producto_id, foto_id, storage_url } = body;

    // Eliminar VIDEO
    if (tipo === "video") {
      if (!producto_id) {
        return NextResponse.json({ error: "Se requiere producto_id" }, { status: 400 });
      }
      await deleteProductVideo(producto_id, storage_url);
      revalidateTag("products");
      return NextResponse.json({ ok: true });
    }

    // Eliminar FOTO
    if (!foto_id) {
      return NextResponse.json(
        { error: "Se requiere foto_id" },
        { status: 400 }
      );
    }

    await deleteProductPhoto(foto_id, storage_url);
    revalidateTag("products");
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    return createSafeErrorResponse(error, "No se pudo eliminar el archivo multimedia.", 500);
  }
}
