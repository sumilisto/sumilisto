"use client";

import React, { useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { STORE_CATEGORIES } from "@/lib/constants/brand";
import { DEFAULT_SETTINGS } from "@/lib/constants/settings";
import { cn } from "@/lib/utils";
import { Category3DIcon } from "@/components/store/Category3DIcon";
import { useTheme } from "@/lib/theme/ThemeContext";

interface CategoryChipsProps {
  activeCategory?: string;
}

interface CategoryChipItem {
  id: string;
  nombre: string;
  slug: string;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({ activeCategory }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const deleted = (theme?.deletedCategories || []).map((c) => c.toLowerCase());

  // Asegura que al cargar o cambiar categoría, el scroll inicie desde el principio (scrollLeft = 0)
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }
  }, [activeCategory]);

  // Lista unificada ordenada según la configuración de Ajustes (theme.categoryOrder)
  const categories = useMemo(() => {
    const map = new Map<string, CategoryChipItem>();

    // 1. Categorías base del sistema
    STORE_CATEGORIES.forEach((cat) => {
      const isDeleted =
        deleted.includes(cat.slug.toLowerCase()) ||
        deleted.includes(cat.nombre.toLowerCase());
      if (!isDeleted) {
        map.set(cat.slug.toLowerCase(), {
          id: cat.id,
          nombre: cat.nombre,
          slug: cat.slug,
        });
      }
    });

    // 2. Categorías personalizadas activas
    (theme?.customCategories || []).forEach((rawName) => {
      const cleanName = rawName.trim();
      if (!cleanName) return;
      const slug = cleanName.toLowerCase().replace(/\s+/g, "-");
      const isDeleted =
        deleted.includes(cleanName.toLowerCase()) ||
        deleted.includes(slug);
      if (!isDeleted && !map.has(slug)) {
        map.set(slug, {
          id: slug,
          nombre: cleanName,
          slug: slug,
        });
      }
    });

    // 3. Orden configurado en Ajustes (o DEFAULT_SETTINGS.categoryOrder o A-Z)
    const customOrder =
      theme?.categoryOrder && theme.categoryOrder.length > 0
        ? theme.categoryOrder
        : DEFAULT_SETTINGS.categoryOrder || [];

    const ordered: CategoryChipItem[] = [];
    customOrder.forEach((slugOrName) => {
      const key = slugOrName.toLowerCase().replace(/\s+/g, "-");
      if (map.has(key)) {
        ordered.push(map.get(key)!);
        map.delete(key);
      }
    });

    // Agregar las restantes ordenadas alfabéticamente
    const remaining = Array.from(map.values()).sort((a, b) =>
      a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
    );

    return [...ordered, ...remaining];
  }, [deleted, theme?.customCategories, theme?.categoryOrder]);

  return (
    <div
      ref={scrollRef}
      className="w-full overflow-x-auto scrollbar-none py-3 px-4 sm:px-6"
    >
      <div className="flex items-start gap-4 sm:gap-6 min-w-max pb-1 pl-0">
        {/* Opción 1: Todos / Todo el Catálogo */}
        <Link
          href="/"
          className="flex flex-col items-center justify-center min-w-[68px] sm:min-w-[76px] max-w-[88px] group transition-all cursor-pointer relative py-1 touch-target select-none"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 active:scale-95">
            <Category3DIcon category="todo" className="w-full h-full object-contain" />
          </div>
          <span
            className={cn(
              "text-[11px] sm:text-xs text-center leading-tight truncate w-full mt-1.5 transition-colors font-medium",
              !activeCategory
                ? "text-brand font-bold"
                : "text-slate-700 group-hover:text-slate-950"
            )}
          >
            Todos
          </span>
          {!activeCategory ? (
            <span className="w-5 h-1 bg-brand rounded-full mt-1 transition-all" />
          ) : (
            <span className="w-5 h-1 bg-transparent rounded-full mt-1" />
          )}
        </Link>

        {/* Categorías Ordenadas */}
        {categories.map((cat) => {
          const isActive =
            activeCategory?.toLowerCase() === cat.slug.toLowerCase() ||
            activeCategory?.toLowerCase() === cat.nombre.toLowerCase();

          return (
            <Link
              key={cat.id}
              href={`/categoria/${cat.slug}`}
              className="flex flex-col items-center justify-center min-w-[68px] sm:min-w-[76px] max-w-[88px] group transition-all cursor-pointer relative py-1 touch-target select-none"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 active:scale-95">
                <Category3DIcon
                  category={cat.nombre || cat.slug}
                  className="w-full h-full object-contain"
                />
              </div>
              <span
                className={cn(
                  "text-[11px] sm:text-xs text-center leading-tight truncate w-full mt-1.5 transition-colors font-medium capitalize",
                  isActive
                    ? "text-brand font-bold"
                    : "text-slate-700 group-hover:text-slate-950"
                )}
              >
                {cat.nombre}
              </span>
              {isActive ? (
                <span className="w-5 h-1 bg-brand rounded-full mt-1 transition-all" />
              ) : (
                <span className="w-5 h-1 bg-transparent rounded-full mt-1" />
              )}
            </Link>
          );
        })}

        {/* Categoría activa si no coincide con las registradas */}
        {activeCategory &&
          !categories.some(
            (c) =>
              c.slug.toLowerCase() === activeCategory.toLowerCase() ||
              c.nombre.toLowerCase() === activeCategory.toLowerCase() ||
              c.slug.toLowerCase() === activeCategory.toLowerCase().replace(/\s+/g, "-")
          ) && (() => {
            const label = decodeURIComponent(activeCategory).replace(/-/g, " ");
            return (
              <span className="flex flex-col items-center justify-center min-w-[68px] sm:min-w-[76px] max-w-[88px] py-1 select-none">
                <div className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
                  <Category3DIcon category={label} className="w-full h-full object-contain" />
                </div>
                <span className="text-[11px] sm:text-xs text-center leading-tight truncate w-full mt-1.5 font-bold text-brand capitalize">
                  {label}
                </span>
                <span className="w-5 h-1 bg-brand rounded-full mt-1" />
              </span>
            );
          })()}
      </div>
    </div>
  );
};
