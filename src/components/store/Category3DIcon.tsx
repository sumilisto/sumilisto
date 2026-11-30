import React from "react";
import { normalizeCategoryText } from "@/lib/utils/categoryIcons";

interface Category3DIconProps {
  category: string;
  className?: string;
  size?: number;
}

export const Category3DIcon: React.FC<Category3DIconProps> = ({
  category,
  className = "w-12 h-12 sm:w-14 sm:h-14",
  size = 64,
}) => {
  const norm = normalizeCategoryText(category);

  // 1. Todo / Catálogo
  if (/(todo|catalogo|general)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <filter id="shadow-todo" x="4" y="38" width="56" height="22" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="3" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.08 0 0 0 0 0.39 0 0 0 0 0.2 0 0 0 0.28 0" />
          </filter>
          <linearGradient id="wall-grad" x1="12" y1="20" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F8FAFC" />
            <stop offset="1" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="roof-grad-1" x1="8" y1="12" x2="56" y2="24" gradientUnits="userSpaceOnUse">
            <stop stopColor="#166534" />
            <stop offset="0.5" stopColor="#15803D" />
            <stop offset="1" stopColor="#166534" />
          </linearGradient>
          <linearGradient id="roof-stripe" x1="0" y1="12" x2="0" y2="24" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="door-grad" x1="26" y1="34" x2="38" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#166534" />
            <stop offset="1" stopColor="#14532D" />
          </linearGradient>
          <linearGradient id="win-glass" x1="14" y1="30" x2="24" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" stopOpacity="0.8" />
            <stop offset="1" stopColor="#0284C7" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        {/* Soft ground shadow */}
        <ellipse cx="32" cy="49" rx="24" ry="7" fill="black" fillOpacity="0.15" />
        {/* Building body */}
        <rect x="12" y="22" width="40" height="28" rx="5" fill="url(#wall-grad)" />
        <rect x="12" y="22" width="40" height="28" rx="5" stroke="#CBD5E1" strokeWidth="1" />
        {/* Store windows */}
        <rect x="15" y="30" width="10" height="13" rx="2" fill="url(#win-glass)" />
        <path d="M16 32 L23 39" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7" />
        <rect x="39" y="30" width="10" height="13" rx="2" fill="url(#win-glass)" />
        <path d="M40 32 L47 39" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.7" />
        {/* Door */}
        <rect x="27" y="32" width="10" height="18" rx="2" fill="url(#door-grad)" />
        <circle cx="35" cy="42" r="1.2" fill="#FDE68A" />
        {/* 3D Awning with scallop curves */}
        <path
          d="M8 20 C8 15 12 13 16 13 L48 13 C52 13 56 15 56 20 L54 26 C54 27.5 52 28.5 50 27 L48 26 C46 27.5 44 28.5 42 27 L40 26 C38 27.5 36 28.5 34 27 L32 26 C30 27.5 28 28.5 26 27 L24 26 C22 27.5 20 28.5 18 27 L16 26 C14 27.5 12 28.5 10 27 Z"
          fill="url(#roof-grad-1)"
        />
        {/* Awning stripes */}
        <path d="M16 13 L14 26 C16 28 18 27 20 26 L22 13 Z" fill="url(#roof-stripe)" opacity="0.9" />
        <path d="M30 13 L28 26 C30 28 32 27 34 26 L36 13 Z" fill="url(#roof-stripe)" opacity="0.9" />
        <path d="M44 13 L42 26 C44 28 46 27 48 26 L50 13 Z" fill="url(#roof-stripe)" opacity="0.9" />
        {/* Store Sign */}
        <rect x="22" y="8" width="20" height="7" rx="2" fill="#166534" stroke="#FDE68A" strokeWidth="1" />
        <text x="32" y="13.2" fontSize="4.5" fontWeight="900" fill="#FFFFFF" textAnchor="middle" letterSpacing="0.3">
          SUMI
        </text>
      </svg>
    );
  }

  // 2. Ofertas / Descuentos / Promos (Estilo etiqueta 3D amarilla de MercadoLibre)
  if (/(oferta|descuento|promo|liquidacion)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="tag-grad-front" x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBBF24" />
            <stop offset="0.6" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="tag-grad-side" x1="10" y1="16" x2="46" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B45309" />
            <stop offset="1" stopColor="#78350F" />
          </linearGradient>
          <linearGradient id="tag-shine" x1="18" y1="12" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FEF3C7" stopOpacity="0.8" />
            <stop offset="1" stopColor="#FEF3C7" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Ground shadow */}
        <ellipse cx="33" cy="52" rx="18" ry="5" fill="black" fillOpacity="0.18" />
        {/* Tag String / Cordón 3D */}
        <path
          d="M23 12 C18 6 12 10 16 16 C18 19 22 17 23 14"
          stroke="#E2E8F0"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M23 12 C18 6 12 10 16 16 C18 19 22 17 23 14"
          stroke="#94A3B8"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* 3D Tag Extrusion (Grosor 3D) */}
        <path
          d="M25 10 L48 33 C50 35 50 39 47 42 L38 51 C35 54 31 54 29 51 L12 34 C10 32 10 28 12 25 L19 14 C21 11 23 10 25 10 Z"
          fill="url(#tag-grad-side)"
          transform="translate(2, 3)"
        />
        {/* 3D Tag Front Body */}
        <path
          d="M25 10 L48 33 C50 35 50 39 47 42 L38 51 C35 54 31 54 29 51 L12 34 C10 32 10 28 12 25 L19 14 C21 11 23 10 25 10 Z"
          fill="url(#tag-grad-front)"
        />
        {/* Glossy top bevel reflection */}
        <path
          d="M25 11 L46 32 C47.5 33.5 47 35.5 45 37 L33 25 L21 13 C22.5 11.5 24 11 25 11 Z"
          fill="url(#tag-shine)"
        />
        {/* Silver Eyelet (Ojal metálico) */}
        <circle cx="21" cy="18" r="3.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="21" cy="18" r="2" fill="#78350F" />
        {/* 3D Bold Percentage Symbol "%" in white with depth */}
        <g transform="translate(22, 24) rotate(-15)">
          {/* Shadow of % */}
          <text x="6" y="15" fontSize="17" fontWeight="900" fill="#92400E" textAnchor="middle" opacity="0.6">
            %
          </text>
          {/* Main White % */}
          <text x="5" y="14" fontSize="17" fontWeight="900" fill="#FFFFFF" textAnchor="middle">
            %
          </text>
        </g>
      </svg>
    );
  }

  // 3. Bolsas (Kraft, Doypack, Pouches, etc.)
  if (/(bolsa|kraft|doypack|pouch|empaque)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="kraft-front" x1="16" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E0B589" />
            <stop offset="0.4" stopColor="#CCA073" />
            <stop offset="1" stopColor="#B38659" />
          </linearGradient>
          <linearGradient id="kraft-side" x1="42" y1="18" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#A4774B" />
            <stop offset="1" stopColor="#875E37" />
          </linearGradient>
          <linearGradient id="seal-bar" x1="16" y1="13" x2="48" y2="13" gradientUnits="userSpaceOnUse">
            <stop stopColor="#D4A373" />
            <stop offset="0.5" stopColor="#FFE0B8" />
            <stop offset="1" stopColor="#B38659" />
          </linearGradient>
        </defs>
        {/* Soft shadow */}
        <ellipse cx="32" cy="53" rx="19" ry="5.5" fill="black" fillOpacity="0.16" />
        {/* 3D Doypack Stand-up Body */}
        <path
          d="M17 14 L47 14 C48.5 14 50 15.5 49 18 L46 48 C45.5 51 43 53 39 53 L25 53 C21 53 18.5 51 18 48 L15 18 C14 15.5 15.5 14 17 14 Z"
          fill="url(#kraft-front)"
        />
        {/* Right side depth & volume crease */}
        <path
          d="M47 14 L49 18 L46 48 C45.5 51 43 53 39 53 L38 53 L41 47 L44 18 C44.5 16 46 14 47 14 Z"
          fill="url(#kraft-side)"
          opacity="0.65"
        />
        {/* Heat Seal Top Bar with grip lines */}
        <rect x="15.5" y="13" width="33" height="4" rx="1" fill="url(#seal-bar)" stroke="#875E37" strokeWidth="0.5" />
        <line x1="17" y1="14.5" x2="47" y2="14.5" stroke="#875E37" strokeWidth="0.6" strokeDasharray="1.5 1" />
        <line x1="17" y1="16" x2="47" y2="16" stroke="#875E37" strokeWidth="0.6" strokeDasharray="1.5 1" />
        {/* Tear notch (Abre fácil) */}
        <polygon points="15,19 18,20 15,21" fill="#875E37" />
        <polygon points="49,19 46,20 49,21" fill="#875E37" />
        {/* Transparent window or Sumilisto Badge */}
        <rect x="22" y="27" width="20" height="15" rx="3" fill="#FFFFFF" fillOpacity="0.85" stroke="#CCA073" strokeWidth="1" />
        <path d="M25 32 L39 32" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M27 36 L37 36" stroke="#94A3B8" strokeWidth="1" strokeLinecap="round" />
        {/* Natural kraft fold lines */}
        <path d="M19 47 C24 50 40 50 45 47" stroke="#875E37" strokeWidth="0.8" strokeLinecap="round" opacity="0.6" />
      </svg>
    );
  }

  // 4. Cajas (Cartón, Postres, Tortas, Pizza, Envíos)
  if (/(caja|carton|embalaje|bulto|estuche)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="box-top" x1="16" y1="16" x2="48" y2="30" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E9C49B" />
            <stop offset="1" stopColor="#D4A373" />
          </linearGradient>
          <linearGradient id="box-left" x1="12" y1="28" x2="32" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#C89766" />
            <stop offset="1" stopColor="#A87747" />
          </linearGradient>
          <linearGradient id="box-right" x1="32" y1="28" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B68352" />
            <stop offset="1" stopColor="#8C5C2E" />
          </linearGradient>
          <linearGradient id="tape-grad" x1="16" y1="20" x2="48" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" />
            <stop offset="1" stopColor="#D97706" />
          </linearGradient>
        </defs>
        {/* Cast shadow */}
        <polygon points="32,56 54,44 48,38 26,48 10,42" fill="black" fillOpacity="0.16" />
        {/* Isometric 3D Box: Left Face */}
        <polygon points="12,28 32,38 32,52 12,41" fill="url(#box-left)" />
        {/* Isometric 3D Box: Right Face */}
        <polygon points="32,38 52,28 52,41 32,52" fill="url(#box-right)" />
        {/* Isometric 3D Box: Top Face */}
        <polygon points="32,15 52,25 32,36 12,26" fill="url(#box-top)" />
        {/* Center fold crease */}
        <line x1="32" y1="15" x2="32" y2="36" stroke="#B68352" strokeWidth="1" strokeDasharray="2 1" />
        {/* Packaging Tape in Brand Green / Amber */}
        <polygon points="28,17 36,21 36,34 28,30" fill="url(#tape-grad)" opacity="0.9" />
        <polygon points="28,30 36,34 36,52 28,48" fill="#B45309" opacity="0.75" />
        {/* Shipping Label on Side */}
        <polygon points="16,33 26,38 26,45 16,40" fill="#FFFFFF" fillOpacity="0.9" />
        <line x1="18" y1="36" x2="24" y2="39" stroke="#166534" strokeWidth="1" />
        <line x1="18" y1="39" x2="23" y2="41.5" stroke="#64748B" strokeWidth="0.8" />
      </svg>
    );
  }

  // 5. Vasos (Plásticos, Térmicos, Domos, Bebidas)
  if (/(vaso|bebida|cafe|copa|taza|pitillo|sorbete|jugo)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="cup-body" x1="18" y1="24" x2="46" y2="54" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E0F2FE" stopOpacity="0.85" />
            <stop offset="0.6" stopColor="#BAE6FD" stopOpacity="0.7" />
            <stop offset="1" stopColor="#7DD3FC" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="drink-liquid" x1="20" y1="32" x2="44" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" />
            <stop offset="0.5" stopColor="#D97706" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="dome-lid" x1="16" y1="16" x2="48" y2="24" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F0F9FF" stopOpacity="0.95" />
            <stop offset="1" stopColor="#BAE6FD" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        {/* Ground shadow */}
        <ellipse cx="32" cy="54" rx="14" ry="4.5" fill="black" fillOpacity="0.16" />
        {/* Straw (Pitillo saliendo de la tapa) */}
        <path d="M34 10 L39 4 L45 7 L39 16" fill="#166534" stroke="#14532D" strokeWidth="0.8" />
        {/* Cup Body Transparent */}
        <path
          d="M19 23 L45 23 L40 51 C39.5 53 37.5 54 35 54 L29 54 C26.5 54 24.5 53 24 51 L19 23 Z"
          fill="url(#cup-body)"
          stroke="#7DD3FC"
          strokeWidth="0.8"
        />
        {/* Drink Liquid inside */}
        <path
          d="M20.8 32 L43.2 32 L39.5 50.5 C39 52 37.5 53 35 53 L29 53 C26.5 53 25 52 24.5 50.5 L20.8 32 Z"
          fill="url(#drink-liquid)"
          opacity="0.85"
        />
        {/* Ice Cubes floating inside */}
        <rect x="25" y="34" width="6" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.6" transform="rotate(15 28 37)" />
        <rect x="33" y="36" width="5" height="5" rx="1" fill="#FFFFFF" fillOpacity="0.6" transform="rotate(-20 35 38)" />
        {/* Cup specular highlights */}
        <path d="M22 25 L25 49" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.8" />
        {/* 3D Dome Lid (Tapa Domo Cristal) */}
        <path
          d="M17 23 C17 15 23 14 32 14 C41 14 47 15 47 23 Z"
          fill="url(#dome-lid)"
          stroke="#38BDF8"
          strokeWidth="0.8"
        />
        {/* Dome lid rim */}
        <rect x="15" y="21.5" width="34" height="3" rx="1.5" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="0.8" />
        {/* Straw Hole */}
        <ellipse cx="32" cy="15" rx="2.5" ry="1.2" fill="#0284C7" />
      </svg>
    );
  }

  // 6. Moldes (Repostería, Budín, Panetón, Cupcakes, Capacillos)
  if (/(molde|reposteria|budin|paneton|cupcake|capacillo|torta|dulce|pastel)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="cake-sponge" x1="16" y1="18" x2="48" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FBBF24" />
            <stop offset="0.5" stopColor="#D97706" />
            <stop offset="1" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id="mold-paper" x1="18" y1="30" x2="46" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#78350F" />
            <stop offset="0.5" stopColor="#92400E" />
            <stop offset="1" stopColor="#451A03" />
          </linearGradient>
          <linearGradient id="sugar-glaze" x1="20" y1="16" x2="44" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#F1F5F9" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="53" rx="17" ry="5.5" fill="black" fillOpacity="0.16" />
        {/* Fluted Paper Mold Bottom Body */}
        <path
          d="M17 32 L47 32 L43 51 C42.5 52.5 40 53 37 53 L27 53 C24 53 21.5 52.5 21 51 L17 32 Z"
          fill="url(#mold-paper)"
        />
        {/* Fluted vertical accordion lines */}
        <line x1="22" y1="32" x2="24" y2="52" stroke="#FDE68A" strokeWidth="0.8" opacity="0.6" />
        <line x1="27" y1="32" x2="28" y2="53" stroke="#FDE68A" strokeWidth="0.8" opacity="0.6" />
        <line x1="32" y1="32" x2="32" y2="53" stroke="#FDE68A" strokeWidth="0.8" opacity="0.7" />
        <line x1="37" y1="32" x2="36" y2="53" stroke="#FDE68A" strokeWidth="0.8" opacity="0.6" />
        <line x1="42" y1="32" x2="40" y2="52" stroke="#FDE68A" strokeWidth="0.8" opacity="0.6" />
        {/* Baked Cake Fluffy Sponge Dome (Torta/Budín subido) */}
        <path
          d="M15 32 C13 22 21 16 32 16 C43 16 51 22 49 32 Z"
          fill="url(#cake-sponge)"
        />
        {/* Sugar Glaze Dripping (Nevado de azúcar) */}
        <path
          d="M20 28 C22 24 26 21 32 21 C38 21 42 24 44 28 C42 30 40 28 38 31 C36 29 34 32 32 30 C30 33 28 29 26 31 C24 28 22 30 20 28 Z"
          fill="url(#sugar-glaze)"
          opacity="0.95"
        />
        {/* Cherry or festive red berry on top */}
        <circle cx="32" cy="16" r="3.2" fill="#DC2626" />
        <circle cx="31" cy="15" r="1" fill="#FECACA" />
      </svg>
    );
  }

  // 7. Cubiertos (Tenedores, Cucharas, Cuchillos, Kits)
  if (/(cubierto|tenedor|cuchara|cuchillo|cubiertos)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="cutlery-spoon" x1="16" y1="12" x2="36" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#334155" />
            <stop offset="0.5" stopColor="#1E293B" />
            <stop offset="1" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="cutlery-fork" x1="28" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#166534" />
            <stop offset="0.5" stopColor="#15803D" />
            <stop offset="1" stopColor="#14532D" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="52" rx="16" ry="5" fill="black" fillOpacity="0.16" />
        {/* Fork (Tenedor elegante en verde Sumilisto / grafito) */}
        <g transform="translate(4, 0)">
          {/* Handle */}
          <path d="M36 26 L38 50 C38 52 36 53 35 53 C34 53 32 52 32 50 L34 26 Z" fill="url(#cutlery-fork)" />
          {/* Fork Prongs */}
          <path
            d="M30 14 L30 22 C30 25 32 27 35 27 C38 27 40 25 40 22 L40 14 L38.5 14 L38.5 21 L36.5 21 L36.5 14 L35 14 L35 21 L33.5 21 L33.5 14 Z"
            fill="url(#cutlery-fork)"
          />
          {/* Metallic highlight */}
          <line x1="33" y1="28" x2="34" y2="48" stroke="#86EFAC" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
        </g>
        {/* Spoon (Cuchara en grafito premium cruzada) */}
        <g transform="translate(-4, 0)">
          {/* Handle */}
          <path d="M26 26 L24 50 C24 52 26 53 27 53 C28 53 30 52 30 50 L28 26 Z" fill="url(#cutlery-spoon)" />
          {/* Spoon Bowl */}
          <ellipse cx="27" cy="18" rx="6" ry="8" fill="url(#cutlery-spoon)" />
          <ellipse cx="26" cy="17" rx="4" ry="6" fill="#475569" opacity="0.6" />
          <path d="M24 14 C23 16 23 20 24 22" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
        </g>
      </svg>
    );
  }

  // 8. Envases / Contenedores térmicos
  if (/(envase|contenedor|anime|termico|aluminio|domo)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="container-body" x1="14" y1="24" x2="50" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="container-top" x1="14" y1="16" x2="50" y2="28" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F8FAFC" />
            <stop offset="1" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="51" rx="20" ry="6" fill="black" fillOpacity="0.16" />
        {/* Base container */}
        <polygon points="15,31 49,31 45,49 19,49" fill="url(#container-body)" stroke="#94A3B8" strokeWidth="0.8" />
        {/* Hinged Lid */}
        <polygon points="12,23 52,23 49,32 15,32" fill="url(#container-top)" stroke="#94A3B8" strokeWidth="0.8" />
        {/* Top Dome embossed ridges */}
        <rect x="18" y="16" width="28" height="8" rx="2" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="0.8" />
        <line x1="22" y1="18" x2="22" y2="22" stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="28" y1="18" x2="28" y2="22" stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="34" y1="18" x2="34" y2="22" stroke="#94A3B8" strokeWidth="0.8" />
        <line x1="40" y1="18" x2="40" y2="22" stroke="#94A3B8" strokeWidth="0.8" />
        {/* Snap clasp in front */}
        <rect x="29" y="30" width="6" height="3" rx="1" fill="#166534" />
      </svg>
    );
  }

  // 9. Tinas / Salseras
  if (/(tina|salsera|porcion|tarrina|pote|salsa)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="sauce-tub" x1="18" y1="26" x2="46" y2="50" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F8FAFC" stopOpacity="0.9" />
            <stop offset="0.7" stopColor="#E2E8F0" stopOpacity="0.8" />
            <stop offset="1" stopColor="#CBD5E1" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="sauce-red" x1="20" y1="32" x2="44" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#EF4444" />
            <stop offset="0.6" stopColor="#DC2626" />
            <stop offset="1" stopColor="#991B1B" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="51" rx="16" ry="5" fill="black" fillOpacity="0.16" />
        {/* Tub body */}
        <path
          d="M17 26 L47 26 L42 48 C41.5 50 39 51 36 51 L28 51 C25 51 22.5 50 22 48 L17 26 Z"
          fill="url(#sauce-tub)"
          stroke="#94A3B8"
          strokeWidth="0.8"
        />
        {/* Delicious Sauce inside */}
        <path
          d="M19 32 L45 32 L41.5 47.5 C41 49 39 50 36 50 L28 50 C25 50 23 49 22.5 47.5 L19 32 Z"
          fill="url(#sauce-red)"
        />
        <ellipse cx="32" cy="33" rx="12" ry="2.5" fill="#F87171" />
        {/* Snap-on clear lid with hinge tab */}
        <ellipse cx="32" cy="26" rx="16" ry="4" fill="#F1F5F9" fillOpacity="0.8" stroke="#94A3B8" strokeWidth="0.8" />
        <rect x="46" y="24" width="4" height="3" rx="1" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.6" />
        {/* Glass reflection */}
        <path d="M22 28 L24 46" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  }

  // 10. Bandejas (Aluminio, Charolas, Catering)
  if (/(bandeja|charola|aluminio|platter)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="alu-rim" x1="8" y1="22" x2="56" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F1F5F9" />
            <stop offset="0.3" stopColor="#E2E8F0" />
            <stop offset="0.6" stopColor="#94A3B8" />
            <stop offset="1" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="alu-inner" x1="16" y1="28" x2="48" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#CBD5E1" />
            <stop offset="0.5" stopColor="#94A3B8" />
            <stop offset="1" stopColor="#64748B" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="50" rx="23" ry="7" fill="black" fillOpacity="0.18" />
        {/* 3D Rectangular Aluminum Tray Bottom */}
        <polygon points="12,30 52,30 46,47 18,47" fill="#64748B" />
        {/* Inner floor */}
        <polygon points="16,33 48,33 43,45 21,45" fill="url(#alu-inner)" />
        {/* Bottom corrugated ribs */}
        <line x1="25" y1="35" x2="26" y2="43" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
        <line x1="32" y1="35" x2="32" y2="43" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
        <line x1="39" y1="35" x2="38" y2="43" stroke="#CBD5E1" strokeWidth="1" strokeLinecap="round" />
        {/* Crimped Edge Outer Rim (Borde plisado característico de bandeja de aluminio) */}
        <polygon points="10,25 54,25 50,32 14,32" fill="url(#alu-rim)" stroke="#94A3B8" strokeWidth="0.8" />
        {/* Rim bevel shine */}
        <line x1="12" y1="26" x2="52" y2="26" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  // 11. Papel (Antigrasa, Rollos, Film, Servilletas)
  if (/(papel|rollo|antigrasa|film|envoplast|servilleta)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="paper-roll" x1="14" y1="18" x2="48" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F8FAFC" />
            <stop offset="0.5" stopColor="#E2E8F0" />
            <stop offset="1" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="paper-sheet" x1="18" y1="28" x2="46" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F1F5F9" />
            <stop offset="1" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="52" rx="20" ry="6" fill="black" fillOpacity="0.16" />
        {/* Unrolled Sheet curling in front */}
        <path
          d="M18 28 L48 28 L42 50 C40 52 38 52 34 50 L14 46 C12 44 14 40 18 28 Z"
          fill="url(#paper-sheet)"
          stroke="#94A3B8"
          strokeWidth="0.8"
        />
        {/* Print pattern on greaseproof paper (Checkered / deli squares) */}
        <g opacity="0.25">
          <rect x="22" y="32" width="4" height="4" fill="#166534" />
          <rect x="30" y="32" width="4" height="4" fill="#166534" />
          <rect x="38" y="32" width="4" height="4" fill="#166534" />
          <rect x="26" y="38" width="4" height="4" fill="#166534" />
          <rect x="34" y="38" width="4" height="4" fill="#166534" />
        </g>
        {/* 3D Paper Cylinder Roll */}
        <rect x="14" y="16" width="34" height="15" rx="3" fill="url(#paper-roll)" stroke="#94A3B8" strokeWidth="0.8" />
        {/* Roll cylinder left circular cap */}
        <ellipse cx="14" cy="23.5" rx="4" ry="7.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" />
        <ellipse cx="14" cy="23.5" rx="1.8" ry="3.5" fill="#78350F" />
        {/* Green Sumilisto Band / Sticker */}
        <rect x="28" y="16" width="6" height="15" fill="#166534" />
        <circle cx="31" cy="23.5" r="1.5" fill="#FEF08A" />
      </svg>
    );
  }

  // 12. Navidad (Temporada navideña, Panetón, Diciembre)
  if (/(navidad|navideno|navidena|diciembre|temporada)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="tree-grad-1" x1="20" y1="14" x2="44" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#15803D" />
            <stop offset="0.6" stopColor="#166534" />
            <stop offset="1" stopColor="#14532D" />
          </linearGradient>
          <linearGradient id="star-grad" x1="30" y1="6" x2="34" y2="14" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FDE047" />
            <stop offset="1" stopColor="#EAB308" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="54" rx="16" ry="5" fill="black" fillOpacity="0.16" />
        {/* Tree Trunk */}
        <rect x="29" y="46" width="6" height="8" rx="1" fill="#78350F" />
        {/* Bottom Foliage Tier */}
        <polygon points="32,32 49,46 15,46" fill="url(#tree-grad-1)" />
        {/* Middle Foliage Tier */}
        <polygon points="32,22 45,36 19,36" fill="url(#tree-grad-1)" />
        {/* Top Foliage Tier */}
        <polygon points="32,12 40,25 24,25" fill="url(#tree-grad-1)" />
        {/* Festive Baubles / Esferas */}
        <circle cx="25" cy="42" r="2.2" fill="#DC2626" />
        <circle cx="39" cy="40" r="2.2" fill="#F59E0B" />
        <circle cx="28" cy="30" r="2" fill="#3B82F6" />
        <circle cx="36" cy="28" r="2" fill="#DC2626" />
        <circle cx="32" cy="20" r="1.8" fill="#F59E0B" />
        {/* Golden Star on Top */}
        <polygon
          points="32,6 34,11 39,11 35,14 36.5,19 32,16 27.5,19 29,14 25,11 30,11"
          fill="url(#star-grad)"
        />
      </svg>
    );
  }

  // 13. Virutas (Virutas decorativas, Relleno de regalos)
  if (/(viruta|relleno|confeti|regalo|obsequio)/.test(norm)) {
    return (
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id="box-present" x1="16" y1="28" x2="48" y2="52" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F59E0B" />
            <stop offset="0.6" stopColor="#D97706" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="32" cy="53" rx="17" ry="5.5" fill="black" fillOpacity="0.16" />
        {/* Gift Box Base */}
        <rect x="18" y="30" width="28" height="22" rx="3" fill="url(#box-present)" stroke="#B45309" strokeWidth="0.8" />
        {/* Gift ribbon on box */}
        <rect x="30" y="30" width="4" height="22" fill="#DC2626" />
        {/* Crinkle Paper Strips (Viruta saliendo en 3D en espirales alegres) */}
        <path d="M20 30 C18 22 24 16 22 10" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M26 30 C28 20 22 14 27 8" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M32 30 C30 18 36 12 33 6" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M38 30 C36 20 42 14 39 8" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M44 30 C46 22 40 16 43 10" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
        {/* Additional curly shreds */}
        <path d="M24 28 C26 24 30 25 32 21" stroke="#FDE047" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M34 28 C36 23 40 25 42 20" stroke="#86EFAC" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // Fallback 3D Package (Por defecto)
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="def-top" x1="16" y1="16" x2="48" y2="30" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F1F5F9" />
          <stop offset="1" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id="def-left" x1="12" y1="28" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#15803D" />
          <stop offset="1" stopColor="#166534" />
        </linearGradient>
        <linearGradient id="def-right" x1="32" y1="28" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#14532D" />
          <stop offset="1" stopColor="#0F3E22" />
        </linearGradient>
      </defs>
      <polygon points="32,56 54,44 48,38 26,48 10,42" fill="black" fillOpacity="0.16" />
      <polygon points="12,28 32,38 32,52 12,41" fill="url(#def-left)" />
      <polygon points="32,38 52,28 52,41 32,52" fill="url(#def-right)" />
      <polygon points="32,15 52,25 32,36 12,26" fill="url(#def-top)" />
      <polygon points="28,17 36,21 36,52 28,48" fill="#F59E0B" opacity="0.9" />
    </svg>
  );
};
