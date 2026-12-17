"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product, ProductVariant } from "@/types/product";
import { Badge } from "@/components/ui/Badge";
import { formatUsd, formatVes, calculateVesTotal, normalizeWhatsAppPhone } from "@/lib/currency/format";
import { resolveWholesaleLine, getNextWholesaleQuantity, getPrevWholesaleQuantity, applyDiscount } from "@/lib/pricing/pricing";
import { useCart } from "@/lib/cart/CartContext";
import { useTheme } from "@/lib/theme/ThemeContext";
import {
  ArrowLeft,
  ShieldCheck,
  Truck,
  Palette,
  Check,
  Share2,
  Plus,
  Minus,
  AlertTriangle,
  Play,
  Video,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/common/WhatsAppIcon";
import { getColorSwatch, isColorName } from "@/lib/utils/colorSwatches";

// ──── Galería multimedia (hasta 10 fotos y 1 video) ────
interface GalleryProps {
  photos: { url: string; alt?: string; varianteColor?: string }[];
  videoUrl?: string;
  activeIdx: number;
  onSelectIndex: (idx: number) => void;
  productName: string;
  status: import("@/types/product").ProductStockStatus;
}

type MediaItem =
  | { type: "photo"; url: string; alt: string; varianteColor?: string }
  | { type: "video"; url: string; alt: string; varianteColor?: string };

function ProductGallery({
  photos,
  videoUrl,
  activeIdx,
  onSelectIndex,
  productName,
  status,
}: GalleryProps) {
  // Lista unificada de items multimedia: hasta 10 fotos y 1 video
  const mediaItems: MediaItem[] = React.useMemo(() => {
    const safePhotos = (photos || []).slice(0, 10);
    const defaultAlt = `${productName} - Venta al Mayor y Gran Mayor en Venezuela | Sumilisto`;
    const items: MediaItem[] = safePhotos.map((p) => ({
      type: "photo",
      url: p.url,
      alt: p.alt || defaultAlt,
      varianteColor: p.varianteColor,
    }));
    if (videoUrl) {
      items.push({
        type: "video",
        url: videoUrl,
        alt: `Video demostración de ${productName} - Venta al Mayor | Sumilisto`,
      });
    }
    if (items.length === 0) {
      items.push({
        type: "photo",
        url: "https://placehold.co/600x600/f1f5f9/94a3b8?text=Sin+Foto",
        alt: defaultAlt,
      });
    }
    return items;
  }, [photos, videoUrl, productName]);

  const safeIdx = Math.max(0, Math.min(activeIdx, mediaItems.length - 1));
  const activeItem = mediaItems[safeIdx] || mediaItems[0];

  // Soporte táctil / swipe para dispositivos móviles
  const touchStartX = React.useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    touchStartX.current = null;

    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        // Deslizar izquierda -> siguiente
        onSelectIndex(safeIdx < mediaItems.length - 1 ? safeIdx + 1 : 0);
      } else {
        // Deslizar derecha -> anterior
        onSelectIndex(safeIdx > 0 ? safeIdx - 1 : mediaItems.length - 1);
      }
    }
  };

  return (
    <div className="space-y-3 w-full">
      {/* Visor Principal */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-square sm:aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-200/80 shadow-xs flex items-center justify-center select-none"
      >
        {activeItem.type === "photo" ? (
          <Image
            src={activeItem.url}
            alt={activeItem.alt}
            fill
            priority={safeIdx === 0}
            unoptimized={true}
            sizes="(max-width: 768px) 100vw, 512px"
            className="object-contain object-center"
          />
        ) : (
          <video
            src={activeItem.url}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain bg-black"
          />
        )}

        {/* Badge de disponibilidad: Solo si está AGOTADO para no restar visualización de la foto */}
        {(status === "agotado" || status === "no_disponible") && (
          <div className="absolute top-3 left-3 z-10">
            <Badge status={status} />
          </div>
        )}

        {/* Contador / Indicador de tipo y variante */}
        {mediaItems.length > 1 && (
          <div className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
            {activeItem.type === "video" ? (
              <>
                <Video className="w-3.5 h-3.5 text-rose-400" />
                <span>Video</span>
              </>
            ) : (
              <span>
                {activeItem.varianteColor ? `${activeItem.varianteColor} · ` : ""}
                {safeIdx + 1} / {mediaItems.length}
              </span>
            )}
          </div>
        )}

        {/* Flechas de navegación */}
        {mediaItems.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => onSelectIndex(safeIdx > 0 ? safeIdx - 1 : mediaItems.length - 1)}
              aria-label="Anterior"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/70 backdrop-blur-xs shadow-md transition-all active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex(safeIdx < mediaItems.length - 1 ? safeIdx + 1 : 0)}
              aria-label="Siguiente"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/70 backdrop-blur-xs shadow-md transition-all active:scale-90 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Miniaturas de fotos y video */}
      {mediaItems.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1.5 pt-1 px-1 justify-start sm:justify-center scrollbar-thin">
          {mediaItems.map((item, idx) => {
            const isSelected = idx === safeIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-label={`Ver item ${idx + 1}`}
                className={`relative flex-shrink-0 w-16 h-16 sm:w-18 sm:h-18 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${isSelected
                  ? "border-brand shadow-md scale-105 ring-2 ring-brand/20 opacity-100"
                  : "border-slate-200 opacity-60 hover:opacity-100 bg-slate-100"
                  }`}
              >
                {item.type === "photo" ? (
                  <>
                    <img
                      src={item.url}
                      alt={item.alt}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {item.varianteColor && (
                      <span className="absolute bottom-0 inset-x-0 bg-slate-900/80 text-white text-[8px] font-black uppercase tracking-wider text-center py-0.5 truncate">
                        {item.varianteColor}
                      </span>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center text-white">
                    <div className="w-7 h-7 rounded-full bg-brand flex items-center justify-center mb-0.5 shadow-xs">
                      <Play className="w-3.5 h-3.5 text-white ml-0.5 fill-white" />
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-wider text-white">Video</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ProductDetailViewProps {
  product: Product;
  bcvRate: number;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  bcvRate,
}) => {
  const router = useRouter();
  const { getItemQuantity, updateQuantity } = useCart();
  const { theme } = useTheme();

  // Lista de variantes de color
  const variants = product.variantes && product.variantes.length > 0
    ? product.variantes
    : [
      {
        sku: product.sku,
        color: product.color || product.presentacion,
        presentacion: product.presentacion,
        precioMayorUsd: product.precioMayorUsd,
        minMayor: product.minMayor || 50,
        precioGranMayorUsd: product.precioGranMayorUsd,
        minGranMayor: product.minGranMayor || 100,
        stock: product.stock || 500,
        status: product.status,
        isAvailable: product.isAvailable,
        fotos: product.fotos,
      } as ProductVariant,
    ];

  const [selectedSku, setSelectedSku] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const skuParam = params.get("sku");
      if (skuParam && variants.some((v) => v.sku === skuParam)) {
        return skuParam;
      }
    }
    return variants.find((v) => v.isAvailable)?.sku || variants[0].sku;
  });

  const activeVariant = variants.find((v) => v.sku === selectedSku) || variants[0];
  const minMayor = activeVariant.minMayor || 50;
  const minGranMayor = activeVariant.minGranMayor || 100;
  const rawPriceMayor = activeVariant.precioMayorUsd ?? 0;
  const rawPriceGranMayor = activeVariant.precioGranMayorUsd ?? 0;
  const discountPct = Math.max(0, Math.min(99, Math.round(Number(activeVariant.descuentoPorcentaje ?? product.descuentoPorcentaje ?? 0) || 0)));
  const priceMayor = applyDiscount(rawPriceMayor, discountPct);
  const priceGranMayor = applyDiscount(rawPriceGranMayor, discountPct);

  // Índice de foto/video activa en la galería (inicia en 0 = Portada oficial del producto)
  const [activeMediaIdx, setActiveMediaIdx] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const skuParam = params.get("sku");
      if (skuParam) {
        const found = variants.find((v) => v.sku === skuParam);
        if (found?.color && product.fotos && product.fotos.length > 0) {
          const matchIdx = product.fotos.findIndex(
            (f) => f.varianteColor?.trim().toLowerCase() === found.color?.trim().toLowerCase()
          );
          if (matchIdx >= 0) return matchIdx;
        }
      }
    }
    return 0; // Foto de portada por defecto
  });

  // Registrar visita específica al producto en analítica
  React.useEffect(() => {
    try {
      if (
        typeof window !== "undefined" &&
        (localStorage.getItem("sumilisto_exclude_analytics") === "true" ||
          localStorage.getItem("sumilisto_is_admin") === "true" ||
          document.cookie.includes("sumilisto_admin_session"))
      ) {
        return;
      }
      const vid =
        typeof window !== "undefined"
          ? localStorage.getItem("sumilisto_vid") || ("v_" + Math.random().toString(36).substring(2, 9))
          : "v_anon";
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ruta: `/producto/${product.slug}`,
          productoSku: activeVariant.sku || product.sku,
          productoNombre: product.nombre,
          productoId: product.id,
          sessionId: vid,
          referrer: typeof document !== "undefined" ? document.referrer : "",
        }),
        keepalive: true,
      }).catch(() => { });
    } catch { }
  }, [product.slug, activeVariant.sku]);

  // Manejar selección de variante por botón
  const handleSelectVariant = (variant: ProductVariant) => {
    setSelectedSku(variant.sku);
    const vMinMayor = variant.minMayor || product.minMayor || 50;
    const vMinGranMayor = variant.minGranMayor || product.minGranMayor || 0;
    const vPriceGranMayor = variant.precioGranMayorUsd ?? 0;
    const existingQty = getItemQuantity(variant.sku);
    const nextQty = existingQty > 0 ? existingQty : vMinMayor;
    setSelectedQuantity(nextQty);
    setSelectedTier(
      vPriceGranMayor > 0 && vMinGranMayor > 0 && nextQty >= vMinGranMayor
        ? "gran_mayor"
        : "mayor"
    );
    setStockAlertMessage(null);

    // Si la variante tiene una foto asignada, saltar a ella en el carrusel
    if (variant.color && product.fotos && product.fotos.length > 0) {
      const matchIdx = product.fotos.findIndex(
        (f) => f.varianteColor?.trim().toLowerCase() === variant.color?.trim().toLowerCase()
      );
      if (matchIdx >= 0) {
        setActiveMediaIdx(matchIdx);
      }
    }
  };

  // Manejar selección de foto/video desde miniaturas o flechas del carrusel
  const handleSelectMedia = (idx: number) => {
    setActiveMediaIdx(idx);

    // Si la foto seleccionada tiene una variante de color asociada, sincronizar también la variante
    const photo = product.fotos?.[idx];
    if (photo?.varianteColor) {
      const matchingVariant = variants.find(
        (v) => v.color?.trim().toLowerCase() === photo.varianteColor?.trim().toLowerCase()
      );
      if (matchingVariant && matchingVariant.sku !== selectedSku) {
        setSelectedSku(matchingVariant.sku);
        const vMinMayor = matchingVariant.minMayor || product.minMayor || 50;
        const vMinGranMayor = matchingVariant.minGranMayor || product.minGranMayor || 0;
        const vPriceGranMayor = matchingVariant.precioGranMayorUsd ?? 0;
        const existingQty = getItemQuantity(matchingVariant.sku);
        const nextQty = existingQty > 0 ? existingQty : vMinMayor;
        setSelectedQuantity(nextQty);
        setSelectedTier(
          vPriceGranMayor > 0 && vMinGranMayor > 0 && nextQty >= vMinGranMayor
            ? "gran_mayor"
            : "mayor"
        );
        setStockAlertMessage(null);
      }
    }
  };

  const existingCartQty = getItemQuantity(activeVariant.sku);

  // Selección de Tarifa: "mayor" | "gran_mayor"
  const [selectedTier, setSelectedTier] = useState<"mayor" | "gran_mayor">(() => {
    const initQty = existingCartQty > 0 ? existingCartQty : minMayor;
    return priceGranMayor > 0 && minGranMayor > 0 && initQty >= minGranMayor ? "gran_mayor" : "mayor";
  });

  // Cantidad de unidades seleccionadas (sincronizada con lo que ya está en el carrito si existe)
  const [selectedQuantity, setSelectedQuantity] = useState<number>(() =>
    existingCartQty > 0 ? existingCartQty : minMayor
  );

  const navigateBackSafely = () => {
    if (typeof window === "undefined") return;
    let isInternalReferrer = false;
    try {
      if (document.referrer) {
        isInternalReferrer = new URL(document.referrer).origin === window.location.origin;
      }
    } catch { }
    if (isInternalReferrer && window.history.length > 1) {
      router.back();
    } else {
      router.push("/#catalogo");
    }
  };
  const [comentarios, setComentarios] = useState<string>("");
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [stockAlertMessage, setStockAlertMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Cálculo unificado de escala y tarifa
  const wholesaleLine = resolveWholesaleLine(product, activeVariant, selectedQuantity);
  const totalUnits = selectedQuantity;
  const totalUsd = wholesaleLine.subtotalUsd;
  const effectiveTier = wholesaleLine.tarifa;

  const maxStock = activeVariant.stock > 0 ? activeVariant.stock : 999999;

  const handleAddToCart = () => {
    if (!activeVariant.isAvailable) return;

    // Si intenta agregar más del stock disponible
    if (activeVariant.stock > 0 && totalUnits > activeVariant.stock) {
      setStockAlertMessage(`Solo quedan ${activeVariant.stock} unidades disponibles de este producto.`);
      setTimeout(() => setStockAlertMessage(null), 4000);
      return;
    }

    // Guarda en el carrito con su SKU único de variante (así ROJA y DORADA se guardan como productos separados)
    updateQuantity(activeVariant.sku, totalUnits, effectiveTier, comentarios, totalUsd);
    setAddedFeedback(true);
    setStockAlertMessage(null);

    // Devuelve automáticamente al usuario a la sección del catálogo sin sacarlo del dominio
    if (typeof window !== "undefined") {
      setTimeout(() => {
        navigateBackSafely();
      }, 400);
    }
  };

  const handleIncrement = () => {
    const nextQty = getNextWholesaleQuantity(selectedQuantity, minMayor, minGranMayor);

    // Si excede el stock
    if (activeVariant.stock > 0 && nextQty > activeVariant.stock) {
      setStockAlertMessage(`Solo quedan ${activeVariant.stock} unidades disponibles de este producto.`);
      setTimeout(() => setStockAlertMessage(null), 4000);
      return;
    }

    setSelectedQuantity(nextQty);
    if (priceGranMayor > 0 && minGranMayor > 0 && nextQty >= minGranMayor) {
      setSelectedTier("gran_mayor");
    }
    setStockAlertMessage(null);
  };

  const handleDecrement = () => {
    const prevQty = getPrevWholesaleQuantity(selectedQuantity, minMayor, minGranMayor);
    if (prevQty < minMayor) return;

    setSelectedQuantity(prevQty);
    if (prevQty < minGranMayor) {
      setSelectedTier("mayor");
    }
    setStockAlertMessage(null);
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${product.nombre} al Mayor | Sumilisto`,
          text: `Mira este suministro en Sumilisto: ${product.nombre} (${activeVariant.color})`,
          url: window.location.href,
        });
        return;
      } catch { }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappNum = normalizeWhatsAppPhone(theme.whatsappNumber || "584227864547");
  const whatsappInquiryUrl = `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
    `Hola Sumilisto, quisiera consultar sobre el producto: ${product.nombre} (Color: ${activeVariant.color}, SKU: ${activeVariant.sku}, Modalidad: ${effectiveTier === "gran_mayor" ? "Gran Mayor" : "Mayor"} de ${totalUnits} unds)`
  )}`;

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-xs max-w-5xl mx-auto">
      {/* Botón Volver al catálogo */}
      <div className="mb-4">
        <button
          type="button"
          onClick={navigateBackSafely}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand transition-colors py-1.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 touch-target cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al catálogo</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">

        {/* Título y SKU - Primero en móvil */}
        <div className="flex flex-col gap-1 md:hidden">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-snug">
            {product.nombre}
          </h1>
          <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
            <span>SKU: <strong className="text-slate-700">{activeVariant.sku}</strong></span>
            {!activeVariant.isAvailable && (
              <>
                <span>·</span>
                <span className="text-rose-600 font-semibold">Agotado temporalmente</span>
              </>
            )}
          </div>
        </div>

        {/* Columna Izquierda: Galería */}
        <div className="flex flex-col gap-4">
          <ProductGallery
            photos={product.fotos}
            videoUrl={product.videoUrl}
            activeIdx={activeMediaIdx}
            onSelectIndex={handleSelectMedia}
            productName={product.nombre}
            status={activeVariant.status}
          />
        </div>

        {/* Columna Derecha: Título (solo desktop), precio, botones */}
        <div className="flex flex-col gap-6">
          {/* Título y SKU - Solo visible en desktop */}
          <div className="hidden md:block">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
              {product.nombre}
            </h1>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-2 flex-wrap">
              <span>SKU: <strong className="text-slate-700">{activeVariant.sku}</strong></span>
              {!activeVariant.isAvailable && (
                <>
                  <span>·</span>
                  <span className="text-rose-600 font-semibold">Agotado temporalmente</span>
                </>
              )}
            </div>
          </div>

          {/* Selector de Color */}
          {variants.length > 1 && (
            <div className="pt-1">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5 flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-brand" />
                <span>SELECCIONA LA VARIANTE ({variants.length} disponibles):</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {variants.map((v) => {
                  const isSelected = v.sku === selectedSku;
                  const isColor = isColorName(v.color);
                  const swatch = isColor ? getColorSwatch(v.color) : null;
                  return (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => handleSelectVariant(v)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border touch-target cursor-pointer ${isSelected
                        ? "bg-brand text-white border-brand shadow-sm scale-105"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-white"
                        }`}
                    >
                      {isColor && swatch && (
                        <span
                          style={{
                            background: swatch.background,
                            borderColor: swatch.borderColor || "rgba(0,0,0,0.15)",
                          }}
                          className={`w-3.5 h-3.5 rounded-[4px] border flex-shrink-0 transition-transform ${isSelected ? "ring-2 ring-white/90 scale-110" : ""
                            }`}
                        />
                      )}
                      <span>{v.color}</span>
                      {!v.isAvailable && (
                        <span className={`text-[10px] font-normal ${isSelected ? "text-rose-200" : "text-rose-500"}`}>(Agotado)</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Descripción */}
          {product.descripcionLarga && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-600 leading-relaxed">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Descripción del Producto
              </h2>
              <p className="whitespace-pre-line text-xs sm:text-sm text-slate-600">{product.descripcionLarga}</p>
            </div>
          )}

          {/* Beneficio Delivery Gratis */}
          <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-emerald-50/90 border border-emerald-200/90 text-emerald-950 text-xs font-semibold shadow-xs">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-emerald-900">Delivery GRATIS</span> en Caracas, Guarenas y Guatire en pedidos mayores a $50.
            </div>
          </div>

          {/* Selector de Modalidad */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-200">
            {/* Opción MAYOR */}
            <label
              onClick={() => {
                setSelectedTier("mayor");
                setSelectedQuantity(minMayor);
                setStockAlertMessage(null);
              }}
              style={{
                backgroundColor: effectiveTier === "mayor" ? (theme.softBgColor || "#f0fdf4") : undefined,
              }}
              className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${effectiveTier !== "mayor" ? "hover:bg-slate-50" : ""
                }`}
            >
              <div>
                <div className="text-sm font-black text-slate-900 uppercase">
                  MAYOR: {minMayor} unds
                </div>
                <div className="text-base font-bold text-brand mt-0.5 flex items-baseline gap-2 flex-wrap">
                  {discountPct > 0 && rawPriceMayor > priceMayor && (
                    <span className="text-xs font-semibold text-slate-400 line-through">
                      $ {rawPriceMayor.toFixed(2).replace(".", ",")}
                    </span>
                  )}
                  <span>$ {priceMayor.toFixed(2).replace(".", ",")}</span>
                  {discountPct > 0 && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-600 text-white">
                      -{discountPct}% OFF
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500">
                    ({formatVes(calculateVesTotal(priceMayor, bcvRate))})
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-center">
                <input
                  type="radio"
                  name="tierSelection"
                  checked={effectiveTier === "mayor"}
                  onChange={() => {
                    setSelectedTier("mayor");
                    setSelectedQuantity(minMayor);
                    setStockAlertMessage(null);
                  }}
                  className="w-5 h-5 text-brand focus:ring-brand cursor-pointer accent-brand"
                />
              </div>
            </label>

            {/* Opción GRAN MAYOR */}
            {priceGranMayor > 0 && minGranMayor > 0 && (
              <label
                onClick={() => {
                  setSelectedTier("gran_mayor");
                  setSelectedQuantity(minGranMayor);
                  setStockAlertMessage(null);
                }}
                style={{
                  backgroundColor: effectiveTier === "gran_mayor" ? (theme.softBgColor || "#f0fdf4") : undefined,
                }}
                className={`flex items-center justify-between p-4 cursor-pointer transition-colors ${effectiveTier !== "gran_mayor" ? "hover:bg-slate-50" : ""
                  }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900 uppercase">
                      GRAN MAYOR: {minGranMayor} unds
                    </span>
                    {(() => {
                      const regularEquivalent = minMayor > 0 ? (priceMayor / minMayor) * minGranMayor : priceMayor;
                      const savings = regularEquivalent - priceGranMayor;
                      if (savings > 0.05) {
                        return (
                          <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg text-center shrink-0">
                            <span className="text-[10px] font-bold text-amber-800">
                              Ahorras
                            </span>
                            <span className="text-[11px] font-black text-amber-950">
                              ${savings.toFixed(2).replace(".", ",")}
                            </span>
                          </div>
                        );
                      }
                      return (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900">
                          Tarifa especial
                        </span>
                      );
                    })()}
                  </div>
                  <div className="text-base font-bold text-brand mt-0.5 flex items-baseline gap-2 flex-wrap">
                    {discountPct > 0 && rawPriceGranMayor > priceGranMayor && (
                      <span className="text-xs font-semibold text-slate-400 line-through">
                        $ {rawPriceGranMayor.toFixed(2).replace(".", ",")}
                      </span>
                    )}
                    <span>$ {priceGranMayor.toFixed(2).replace(".", ",")}</span>
                    {discountPct > 0 && (
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-600 text-white">
                        -{discountPct}% OFF
                      </span>
                    )}
                    <span className="text-xs font-medium text-slate-500">
                      ({formatVes(calculateVesTotal(priceGranMayor, bcvRate))})
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <input
                    type="radio"
                    name="tierSelection"
                    checked={effectiveTier === "gran_mayor"}
                    onChange={() => {
                      setSelectedTier("gran_mayor");
                      setSelectedQuantity(minGranMayor);
                      setStockAlertMessage(null);
                    }}
                    className="w-5 h-5 text-brand focus:ring-brand cursor-pointer accent-brand"
                  />
                </div>
              </label>
            )}
          </div>

          {/* Comentarios */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Comentarios
            </label>
            <input
              type="text"
              value={comentarios}
              onChange={(e) => setComentarios(e.target.value)}
              placeholder="(Opcional)"
              className="w-full h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>

          {stockAlertMessage && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold animate-shake">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>{stockAlertMessage}</span>
            </div>
          )}

          {/* Controles Agregar al Carrito */}
          <div className="pt-2">
            {activeVariant.isAvailable ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-xl bg-slate-100 border border-slate-200 p-1">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={selectedQuantity <= minMayor}
                    className="w-11 h-11 flex items-center justify-center rounded-lg bg-white text-slate-700 disabled:opacity-30 hover:bg-slate-200 transition-colors shadow-xs touch-target font-bold text-lg"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="px-3 text-center font-black text-slate-900 text-sm sm:text-base min-w-[5.5rem]">
                    {selectedQuantity}{' '}
                    <span className="text-[11px] font-normal text-slate-500">unds</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={activeVariant.stock > 0 && selectedQuantity >= activeVariant.stock}
                    className="w-11 h-11 flex items-center justify-center rounded-lg bg-white text-brand disabled:opacity-30 hover:bg-slate-200 transition-colors shadow-xs touch-target font-bold text-lg"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`flex-1 h-13 px-6 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-sm hover:shadow-md active:scale-[0.99] transition-all touch-target ${addedFeedback
                    ? "bg-emerald-600 text-white"
                    : "bg-brand hover:bg-brand-hover active:bg-brand-active text-white"
                    }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>¡Agregado!</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {existingCartQty > 0 ? "Actualizar" : "Agregar"} $ {totalUsd.toFixed(2).replace(".", ",")}
                      </span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-13 flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm shadow-sm transition-colors touch-target"
              >
                <WhatsAppIcon className="w-5 h-5" />
                <span>Consultar por WhatsApp</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-2 text-xs text-slate-500 border-t border-slate-100 mt-2">
            <a
              href={whatsappInquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-emerald-700 hover:underline font-semibold"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Consultar asesor</span>
            </a>

            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-1 hover:text-slate-900 font-medium"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? "Copiado" : "Compartir"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
