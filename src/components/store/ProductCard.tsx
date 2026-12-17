"use client";

// ProductCard layout: Photo -> Variants -> Category -> Title -> Pricing

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product, ProductVariant } from "@/types/product";
import { Badge } from "@/components/ui/Badge";
import { formatUsd, normalizeWhatsAppPhone } from "@/lib/currency/format";
import { useCart } from "@/lib/cart/CartContext";
import { useTheme } from "@/lib/theme/ThemeContext";
import { Plus, Minus, AlertCircle } from "lucide-react";
import { WhatsAppIcon } from "@/components/common/WhatsAppIcon";
import { getNextWholesaleQuantity, getPrevWholesaleQuantity, applyDiscount } from "@/lib/pricing/pricing";
import { getColorSwatch, isColorName } from "@/lib/utils/colorSwatches";

interface ProductCardProps {
  product: Product;
  bcvRate?: number;
}

function formatUnitPrice(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "$0,00";
  if (amount < 0.01) {
    return `$${amount.toFixed(3).replace(".", ",")}`;
  }
  return formatUsd(amount);
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  bcvRate = 880.12,
}) => {
  const { getItemQuantity, addItem, updateQuantity, removeItem } = useCart();
  const { theme } = useTheme();

  // Foto oficial de Portada del producto (la marcada con ⭐ Portada en el admin)
  const portadaPhoto = useMemo(() => {
    return (
      product.fotos.find((f) => f.isPrimary)?.url ||
      product.fotos[0]?.url ||
      "https://images.unsplash.com/photo-1584278860047-22db9ff82bed?auto=format&fit=crop&w=600&q=80"
    );
  }, [product.fotos]);

  // Variante seleccionada activamente por el usuario al hacer clic en un color
  const [userSelectedVariantSku, setUserSelectedVariantSku] = useState<string | null>(null);

  const activeVariant = useMemo(() => {
    if (userSelectedVariantSku) {
      const found = product.variantes?.find((v) => v.sku === userSelectedVariantSku);
      if (found) return found;
    }
    return product.variantes?.find((v) => v.isAvailable) || product.variantes?.[0] || product;
  }, [userSelectedVariantSku, product]);

  const currentSku = activeVariant.sku;
  const quantity = getItemQuantity(currentSku);

  const rawPriceMayor = activeVariant.precioMayorUsd ?? product.precioMayorUsd ?? 0;
  const rawPriceGranMayor = activeVariant.precioGranMayorUsd ?? product.precioGranMayorUsd ?? 0;
  const discountPct = Math.max(0, Math.min(99, Math.round(Number(activeVariant.descuentoPorcentaje ?? product.descuentoPorcentaje ?? 0) || 0)));
  const priceMayor = applyDiscount(rawPriceMayor, discountPct);
  const priceGranMayor = applyDiscount(rawPriceGranMayor, discountPct);
  const minGranMayor = activeVariant.minGranMayor ?? product.minGranMayor ?? 0;
  const minMayor = activeVariant.minMayor ?? product.minMayor ?? 1;

  // Variantes de color cuando aplique: estrictamente cuando las variantes representen COLORES
  // (ej: Azul, Rosado, Blanco, Kraft, Negro). NO aplica para cubiertos (Tenedor, Cuchara) ni motivos (Oso, Santa, Tren).
  const colorVariants = useMemo(() => {
    if (!product.variantes || product.variantes.length <= 1) return [];

    // Validar que las variantes sean efectivamente colores reales
    const areColorVariants = product.variantes.every((v) => isColorName(v.color));
    if (!areColorVariants) return [];

    const seen = new Set<string>();
    const list: ProductVariant[] = [];
    for (const v of product.variantes) {
      if (!v.isAvailable) continue;
      const color = (v.color || "").trim();
      if (!color) continue;
      const key = color.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(v);
      }
    }
    return list.length > 1 ? list : [];
  }, [product.variantes]);

  // Foto a mostrar en la tarjeta:
  // - SIEMPRE la foto de Portada oficial por defecto (la marcada con ⭐ Portada en el admin).
  // - Solo si el usuario hizo clic en un swatch de color de un producto con variantes de color:
  //   muestra la foto asociada a ese color (si existe en la galería).
  const displayPhoto = useMemo(() => {
    if (
      userSelectedVariantSku &&
      colorVariants.length > 1 &&
      activeVariant.color &&
      isColorName(activeVariant.color)
    ) {
      const match = product.fotos.find(
        (f) => f.varianteColor?.trim().toLowerCase() === activeVariant.color?.trim().toLowerCase()
      );
      if (match?.url) return match.url;
    }
    return portadaPhoto;
  }, [userSelectedVariantSku, colorVariants.length, activeVariant.color, product.fotos, portadaPhoto]);

  const MAX_VISIBLE_SWATCHES = 5;
  const visibleSwatches = colorVariants.slice(0, MAX_VISIBLE_SWATCHES);
  const remainingCount = colorVariants.length - MAX_VISIBLE_SWATCHES;

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!activeVariant.isAvailable) return;
    const maxStock = activeVariant.stock > 0 ? activeVariant.stock : 999999;
    const nextQty = getNextWholesaleQuantity(quantity, minMayor, minGranMayor);
    if (nextQty > maxStock) return;
    updateQuantity(currentSku, nextQty);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nextQty = getPrevWholesaleQuantity(quantity, minMayor, minGranMayor);
    if (nextQty <= 0) {
      removeItem(currentSku);
    } else {
      updateQuantity(currentSku, nextQty);
    }
  };

  const whatsappNum = normalizeWhatsAppPhone(theme.whatsappNumber);
  const whatsappInquiryUrl = `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
    `Hola Sumilisto, quisiera consultar disponibilidad y precio del producto: ${product.nombre} (SKU: ${currentSku})`
  )}`;

  const categorySize = theme.cardCategoryFontSize || "11px";
  const titleSize = theme.cardTitleFontSize || "13px";
  const mayorSize = theme.cardMayorFontSize || "18px";
  const granMayorSize = theme.cardGranMayorFontSize || "18px";
  const padY = theme.cardPaddingY || "4px";
  const padX = theme.cardPaddingX || "10px";
  const lineSpacing = theme.cardLineSpacing || "3px";

  const productHref = userSelectedVariantSku
    ? `/producto/${product.slug}?sku=${currentSku}`
    : `/producto/${product.slug}`;

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.025)] hover:border-slate-200 hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 active:scale-[0.985] transition-all duration-200 overflow-hidden">
      {/* Contenedor de la Imagen con Botón '+' o Píldora [- 50 +] */}
      <div className="relative aspect-square w-full bg-slate-50/60 overflow-hidden">
        <Link href={productHref} className="absolute inset-0 block">
          <Image
            src={displayPhoto}
            alt={`${product.nombre} - ${activeVariant.color ? `${activeVariant.color} · ` : ""}Venta al Mayor y Gran Mayor en Venezuela | Sumilisto`}
            fill
            unoptimized={true}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>

        {/* Badge de estado superpuesto */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start pointer-events-none">
          <Badge status={activeVariant.status} />
          {discountPct > 0 && activeVariant.isAvailable && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-black bg-rose-600 text-white shadow-sm">
              -{discountPct}% OFF
            </span>
          )}
          {product.destacado && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand text-white shadow-sm">
              Destacado
            </span>
          )}
        </div>

        {/* Botón '+' redondo cuando quantity===0 o Píldora [- 50 +] compacta cuando quantity>0 */}
        {activeVariant.isAvailable ? (
          quantity > 0 ? (
            <div
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="absolute bottom-2 right-2 z-20 bg-brand text-white rounded-xl p-0.5 shadow-md flex items-center gap-1 border border-white/20"
            >
              <button
                type="button"
                onClick={handleDecrement}
                aria-label={`Disminuir cantidad de ${product.nombre}`}
                className="w-7 h-7 rounded-lg hover:bg-white/20 active:scale-90 flex items-center justify-center transition-all text-white"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
              <span className="text-xs font-black min-w-[1.4rem] px-0.5 text-center select-none leading-none text-white">
                {quantity}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                aria-label={`Aumentar cantidad de ${product.nombre}`}
                className="w-7 h-7 rounded-lg hover:bg-white/20 active:scale-90 flex items-center justify-center transition-all text-white"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          ) : (
            <Link
              href={productHref}
              aria-label={`Seleccionar opciones y agregar ${product.nombre}`}
              className="absolute bottom-2 right-2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-brand text-white shadow-md hover:bg-brand-hover active:scale-90 transition-all flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
            </Link>
          )
        ) : (
          <a
            href={whatsappInquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Consultar por WhatsApp"
            className="absolute bottom-2 right-2 z-20 w-8 h-8 rounded-xl bg-white/90 text-brand shadow-md hover:bg-white flex items-center justify-center"
          >
            <WhatsAppIcon className="w-4 h-4 text-brand" />
          </a>
        )}
      </div>

      {/* Información del producto según diseño de imagen y configuración de theme */}
      <div
        style={{
          paddingTop: padY,
          paddingBottom: padY,
          paddingLeft: padX,
          paddingRight: padX,
        }}
        className="flex flex-col flex-1 justify-between"
      >
        <div>
          {/* 1. Variantes de Color (se reserva altura mínima de 24px para alinear Categoría y Título entre todas las tarjetas) */}
          <div
            aria-hidden={colorVariants.length <= 1 || undefined}
            className="flex items-center gap-1.5 pb-1.5 flex-wrap min-h-[24px]"
            onClick={
              colorVariants.length > 1
                ? (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                : undefined
            }
          >
            {colorVariants.length > 1 && (
              <>
                {visibleSwatches.map((v) => {
                  const isSelected = v.sku === userSelectedVariantSku;
                  const swatch = getColorSwatch(v.color);
                  return (
                    <button
                      key={v.sku}
                      type="button"
                      title={v.color}
                      aria-label={`Color ${v.color}`}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setUserSelectedVariantSku(v.sku);
                      }}
                      style={{
                        background: swatch.background,
                        borderColor: swatch.borderColor || "rgba(0,0,0,0.12)",
                      }}
                      className={`w-[18px] h-[18px] rounded-[5px] border cursor-pointer transition-all duration-150 flex-shrink-0 ${
                        isSelected
                          ? "ring-2 ring-brand ring-offset-1 scale-105 shadow-2xs"
                          : "hover:scale-110 opacity-90 hover:opacity-100"
                      }`}
                    />
                  );
                })}
                {remainingCount > 0 && (
                  <Link
                    href={`/producto/${product.slug}?sku=${currentSku}`}
                    onClick={(e) => e.stopPropagation()}
                    title={`Ver ${remainingCount} colores más`}
                    className="text-[11px] font-extrabold text-brand hover:underline transition-colors px-0.5 leading-none"
                  >
                    +{remainingCount}
                  </Link>
                )}
              </>
            )}
          </div>

          {/* 2. Categoría en gris neutro sutil para no competir con el verde de acción */}
          {product.categoria && (
            <p
              style={{ fontSize: categorySize }}
              className="font-semibold text-slate-500 leading-tight truncate uppercase tracking-wider"
            >
              {product.categoria.split(",").map((c) => c.trim()).filter(Boolean).join(" · ")}
            </p>
          )}

          {/* 3. Nombre del producto completo en negrita (line-clamp-4 para no recortar gramos, medidas ni especificaciones clave) */}
          <Link href={productHref} className="block">
            <h3
              style={{ fontSize: titleSize, marginTop: lineSpacing }}
              className="font-bold text-slate-900 leading-snug line-clamp-4 min-h-[2.4em] hover:text-brand transition-colors"
            >
              {product.nombre}
            </h3>
          </Link>
        </div>

        {/* Bloque de Precios y Escala */}
        <div
          style={{ marginTop: lineSpacing, paddingTop: lineSpacing }}
          className="border-t border-slate-100"
        >
          {activeVariant.isAvailable && priceMayor > 0 ? (
            <div style={{ gap: lineSpacing }} className="flex flex-col">
              {/* 3. Sección Mayor */}
              <div>
                <span className="text-[11.5px] sm:text-xs font-bold text-slate-600 block leading-tight">
                  Mayor: {minMayor} Und
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5 flex-wrap">
                  {discountPct > 0 && rawPriceMayor > priceMayor && (
                    <span className="text-xs font-semibold text-slate-400 line-through leading-tight">
                      {formatUsd(rawPriceMayor)}
                    </span>
                  )}
                  <span
                    style={{ fontSize: mayorSize }}
                    className="text-lg sm:text-xl font-black text-brand leading-tight"
                  >
                    {formatUsd(priceMayor)}
                  </span>
                  {minMayor > 0 && (
                    <span className="text-[11.5px] sm:text-xs font-normal text-slate-500 leading-tight">
                      ({formatUnitPrice(priceMayor / minMayor)} Und)
                    </span>
                  )}
                </div>
              </div>

              {/* 4. Sección Gran Mayor con fondo suave y borde casi invisible */}
              {priceGranMayor > 0 && minGranMayor > 0 && (
                <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50/50 border border-emerald-100/60 w-full overflow-hidden">
                  <span className="text-[11.5px] sm:text-xs font-bold text-slate-800 leading-tight block mb-0.5">
                    Gran Mayor: {minGranMayor} Und
                  </span>
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    {discountPct > 0 && rawPriceGranMayor > priceGranMayor && (
                      <span className="text-xs font-semibold text-slate-400 line-through leading-tight">
                        {formatUsd(rawPriceGranMayor)}
                      </span>
                    )}
                    <span
                      style={{ fontSize: granMayorSize }}
                      className="text-lg sm:text-xl font-black text-brand leading-tight"
                    >
                      {formatUsd(priceGranMayor)}
                    </span>
                    <span className="text-[11.5px] sm:text-xs font-normal text-slate-600 leading-tight">
                      ({formatUnitPrice(priceGranMayor / minGranMayor)} Und)
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium bg-slate-50 p-2 rounded-lg border border-slate-200">
              <AlertCircle className="w-4 h-4 text-slate-500 flex-shrink-0" />
              <span>Precio a consultar</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
