import { CategoryInfo, StoreConfig } from "@/types/store";

export const BRAND_COLORS = {
  primary: "#166534",
  primaryHover: "#14532D",
  primaryLight: "#f0fdf4",
  accent: "#d97706",
  white: "#ffffff",
  surface: "#ffffff",
  background: "#f8fafc",
  textMain: "#0f172a",
  textMuted: "#64748b",
} as const;

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  storeName: "Sumilisto",
  whatsappNumber: "584227894547",
  whatsappLastModifiedAt: new Date().toISOString(),
  deliveryZones: ["Caracas", "Guarenas", "Guatire", "Envíos Nacionales (Cobro en destino)"],
  schedule: "Lunes a Viernes de 8:00 AM a 5:00 PM · Sábados de 8:00 AM a 1:00 PM",
  minOrderUsd: 10.00,
  lowStockThreshold: 10,
  showExactStock: false,
  paymentMethods: [
    "Pago Móvil / Transferencia Bancaria (Banesco / Mercantil)",
    "Dólares en Efectivo (Contra entrega o retiro)",
    "Binance Pay (USDT)",
  ],
};

export const STORE_CATEGORIES: CategoryInfo[] = [
  {
    id: "bolsas",
    nombre: "Bolsas",
    slug: "bolsas",
    icono: "ShoppingBag",
    descripcion: "Bolsas herméticas, pouches para café, bolsas kraft y empaques resistentes al mayor y gran mayor.",
  },
  {
    id: "cajas",
    nombre: "Cajas",
    slug: "cajas",
    icono: "Package",
    descripcion: "Cajas de cartón para postres, pizzas, tortas, combos y empaques de despacho al mayor.",
  },
  {
    id: "vasos",
    nombre: "Vasos",
    slug: "vasos",
    icono: "CupSoda",
    descripcion: "Vasos plásticos transparentes, térmicos, con tapa domo o plana y pitillos al mayor.",
  },
  {
    id: "moldes",
    nombre: "Moldes",
    slug: "moldes",
    icono: "CakeSlice",
    descripcion: "Moldes para hornear, capacillos de repostería, moldes navideños para panetón y budín al mayor.",
  },
  {
    id: "cubiertos",
    nombre: "Cubiertos",
    slug: "cubiertos",
    icono: "Utensils",
    descripcion: "Cubiertos descartables, kits individuales y artículos para eventos y comercios al mayor.",
  },
  {
    id: "envases",
    nombre: "Envases",
    slug: "envases",
    icono: "Boxes",
    descripcion: "Envases, contenedores térmicos, domos y potes de alta resistencia al mayor.",
  },
  {
    id: "tinas",
    nombre: "Tinas",
    slug: "tinas",
    icono: "Soup",
    descripcion: "Tinas salseras, potes con tapa bisagra y contenedores para porciones al mayor.",
  },
  {
    id: "bandejas",
    nombre: "Bandejas",
    slug: "bandejas",
    icono: "Inbox",
    descripcion: "Bandejas de aluminio rectangulares y charolas descartables para alimentos y catering al mayor.",
  },
  {
    id: "papel",
    nombre: "Papel",
    slug: "papel",
    icono: "Scroll",
    descripcion: "Papel antigrasa, servilletas, rollos de aluminio y películas plásticas al mayor.",
  },
  {
    id: "navidad",
    nombre: "Navidad",
    slug: "navidad",
    icono: "TreePine",
    descripcion: "Línea especial navideña: moldes para torta negra, capacillos festivos y empaques de temporada.",
  },
  {
    id: "virutas",
    nombre: "Virutas",
    slug: "virutas",
    icono: "Sparkles",
    descripcion: "Viruta de relleno decorativa en diversos colores para cajas de regalos, anchetas y empaques.",
  },
];
