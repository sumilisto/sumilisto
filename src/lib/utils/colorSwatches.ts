/**
 * Utilidad para mapear nombres de colores y variantes de productos a estilos CSS
 * (fondo, gradientes, bordes) para mostrar muestras visuales (swatches).
 */

export interface ColorSwatchStyle {
  background: string;
  borderColor?: string;
  isLight?: boolean;
}

// Diccionario de colores comunes para empaques e insumos (en minúsculas, sin acentos)
const COLOR_MAP: Record<string, ColorSwatchStyle> = {
  // Kraft / Cartón
  kraft: { background: "#c59b6d", borderColor: "#a77d4f" },
  carton: { background: "#c59b6d", borderColor: "#a77d4f" },
  "marron kraft": { background: "#c59b6d", borderColor: "#a77d4f" },

  // Neutros
  negro: { background: "#18181b", borderColor: "#09090b" },
  negra: { background: "#18181b", borderColor: "#09090b" },
  black: { background: "#18181b", borderColor: "#09090b" },
  blanco: { background: "#ffffff", borderColor: "#cbd5e1", isLight: true },
  blanca: { background: "#ffffff", borderColor: "#cbd5e1", isLight: true },
  white: { background: "#ffffff", borderColor: "#cbd5e1", isLight: true },
  gris: { background: "#64748b", borderColor: "#475569" },
  gray: { background: "#64748b", borderColor: "#475569" },
  grey: { background: "#64748b", borderColor: "#475569" },
  beige: { background: "#e7e5e4", borderColor: "#d6d3d1", isLight: true },

  // Metálicos / Premium
  dorado: {
    background: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
    borderColor: "#b45309",
  },
  dorada: {
    background: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
    borderColor: "#b45309",
  },
  gold: {
    background: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
    borderColor: "#b45309",
  },
  oro: {
    background: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
    borderColor: "#b45309",
  },
  plata: {
    background: "linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 50%, #94a3b8 100%)",
    borderColor: "#94a3b8",
    isLight: true,
  },
  plateado: {
    background: "linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 50%, #94a3b8 100%)",
    borderColor: "#94a3b8",
    isLight: true,
  },
  plateada: {
    background: "linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 50%, #94a3b8 100%)",
    borderColor: "#94a3b8",
    isLight: true,
  },
  silver: {
    background: "linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 50%, #94a3b8 100%)",
    borderColor: "#94a3b8",
    isLight: true,
  },
  cobre: { background: "#b45309", borderColor: "#92400e" },
  copper: { background: "#b45309", borderColor: "#92400e" },

  // Rojos y Rosas
  rojo: { background: "#dc2626", borderColor: "#b91c1c" },
  roja: { background: "#dc2626", borderColor: "#b91c1c" },
  red: { background: "#dc2626", borderColor: "#b91c1c" },
  vino: { background: "#881337", borderColor: "#4c0519" },
  vinotinto: { background: "#881337", borderColor: "#4c0519" },
  burdeos: { background: "#881337", borderColor: "#4c0519" },
  rosado: { background: "#f472b6", borderColor: "#db2777" },
  rosada: { background: "#f472b6", borderColor: "#db2777" },
  rosa: { background: "#f472b6", borderColor: "#db2777" },
  pink: { background: "#f472b6", borderColor: "#db2777" },
  fucsia: { background: "#ec4899", borderColor: "#be185d" },

  // Azules y Morados
  azul: { background: "#2563eb", borderColor: "#1d4ed8" },
  blue: { background: "#2563eb", borderColor: "#1d4ed8" },
  "azul oscuro": { background: "#1e3a8a", borderColor: "#172554" },
  marino: { background: "#1e3a8a", borderColor: "#172554" },
  navy: { background: "#1e3a8a", borderColor: "#172554" },
  celeste: { background: "#38bdf8", borderColor: "#0284c7" },
  turquesa: { background: "#06b6d4", borderColor: "#0891b2" },
  morado: { background: "#7c3aed", borderColor: "#6d28d9" },
  morada: { background: "#7c3aed", borderColor: "#6d28d9" },
  purple: { background: "#7c3aed", borderColor: "#6d28d9" },
  violeta: { background: "#8b5cf6", borderColor: "#7c3aed" },
  lila: { background: "#c084fc", borderColor: "#a855f7" },

  // Verdes
  verde: { background: "#15803d", borderColor: "#166534" },
  green: { background: "#15803d", borderColor: "#166534" },
  "verde oscuro": { background: "#14532d", borderColor: "#052e16" },
  oliva: { background: "#65a30d", borderColor: "#4d7c0f" },
  menta: { background: "#34d399", borderColor: "#059669" },
  esmeralda: { background: "#10b981", borderColor: "#047857" },

  // Amarillos y Naranjas
  amarillo: { background: "#eab308", borderColor: "#ca8a04", isLight: true },
  amarilla: { background: "#eab308", borderColor: "#ca8a04", isLight: true },
  yellow: { background: "#eab308", borderColor: "#ca8a04", isLight: true },
  mostaza: { background: "#ca8a04", borderColor: "#a16207" },
  naranja: { background: "#ea580c", borderColor: "#c2410c" },
  orange: { background: "#ea580c", borderColor: "#c2410c" },

  // Marrones
  marron: { background: "#78350f", borderColor: "#451a03" },
  brown: { background: "#78350f", borderColor: "#451a03" },
  cafe: { background: "#5a2d0c", borderColor: "#3d1b04" },
  chocolate: { background: "#451a03", borderColor: "#291002" },

  // Transparente / Natural
  transparente: {
    background: "linear-gradient(135deg, rgba(241,245,249,0.9) 0%, rgba(226,232,240,0.5) 100%)",
    borderColor: "#cbd5e1",
    isLight: true,
  },
  natural: {
    background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
    borderColor: "#cbd5e1",
    isLight: true,
  },
  cristal: {
    background: "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(203,213,225,0.4) 100%)",
    borderColor: "#94a3b8",
    isLight: true,
  },
  clear: {
    background: "linear-gradient(135deg, rgba(241,245,249,0.9) 0%, rgba(226,232,240,0.5) 100%)",
    borderColor: "#cbd5e1",
    isLight: true,
  },

  // Motivos Navideños y Diseños
  rayas: {
    background: "repeating-linear-gradient(45deg, #dc2626, #dc2626 4px, #ffffff 4px, #ffffff 8px)",
    borderColor: "#b91c1c",
  },
  santa: { background: "#b91c1c", borderColor: "#991b1b" },
  navidad: { background: "#b91c1c", borderColor: "#15803d" },
  navideno: { background: "#b91c1c", borderColor: "#15803d" },
  navidena: { background: "#b91c1c", borderColor: "#15803d" },
  reno: { background: "#854d0e", borderColor: "#5a2d0c" },
  oso: { background: "#854d0e", borderColor: "#5a2d0c" },
  "muneco de nieve": {
    background: "linear-gradient(135deg, #ffffff 50%, #38bdf8 100%)",
    borderColor: "#0284c7",
    isLight: true,
  },
  autobus: { background: "#0284c7", borderColor: "#0369a1" },
  tren: { background: "#0284c7", borderColor: "#0369a1" },
  "carro verde": { background: "#15803d", borderColor: "#166534" },
  "camioneta roja": { background: "#b91c1c", borderColor: "#991b1b" },

  // Estándar por defecto
  estandar: { background: "#166534", borderColor: "#14532d" },
  unidad: { background: "#166534", borderColor: "#14532d" },
};

/**
 * Paleta de colores de respaldo determinista para colores no mapeados explícitamente
 */
const FALLBACK_PALETTE: ColorSwatchStyle[] = [
  { background: "#0284c7", borderColor: "#0369a1" },
  { background: "#7c3aed", borderColor: "#6d28d9" },
  { background: "#059669", borderColor: "#047857" },
  { background: "#d97706", borderColor: "#b45309" },
  { background: "#db2777", borderColor: "#be185d" },
  { background: "#475569", borderColor: "#334155" },
];

/**
 * Normaliza una cadena quitando tildes, diacríticos y espacios sobrantes
 */
export function normalizeColorKey(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Obtiene el estilo de swatch para un nombre de color o variante
 */
export function getColorSwatch(colorName?: string): ColorSwatchStyle {
  if (!colorName) {
    return { background: "#166534", borderColor: "#14532d" };
  }

  const clean = normalizeColorKey(colorName);

  // Búsqueda directa
  if (COLOR_MAP[clean]) {
    return COLOR_MAP[clean];
  }

  // Búsqueda por palabras clave contenidas
  for (const [key, swatch] of Object.entries(COLOR_MAP)) {
    if (clean.includes(key)) {
      return swatch;
    }
  }

  // Si no coincide con ninguna palabra clave, asignar color determinista según hash
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash << 5) - hash + clean.charCodeAt(i);
    hash |= 0;
  }
  const idx = Math.abs(hash) % FALLBACK_PALETTE.length;
  return FALLBACK_PALETTE[idx];
}
