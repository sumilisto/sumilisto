export type ProductCategory = "Envases" | "Bolsas" | "Cubiertos" | "Papel" | string;

export type ProductStockStatus = "disponible" | "ultimas_unidades" | "agotado" | "no_disponible";

export interface ProductPhoto {
  url: string;
  publicId?: string;
  alt: string;
  isPrimary?: boolean;
  varianteColor?: string; // Color de la variante a la que corresponde (o undefined si es general)
}

export interface ProductVariant {
  id?: string;
  sku: string;
  color?: string;
  presentacion: string;
  costoMayorUsd?: number;
  costoGranMayorUsd?: number;
  precioMayorUsd?: number;
  minMayor: number;
  precioGranMayorUsd?: number;
  minGranMayor?: number;
  descuentoPorcentaje?: number;
  stock: number;
  activo?: boolean;
  status: ProductStockStatus;
  isAvailable: boolean;
  fotos: ProductPhoto[];
}

export interface Product {
  id?: string;
  sku: string;
  nombre: string;
  slug: string;
  categoria: ProductCategory;
  subcategoria?: string;
  marca?: string;
  color?: string;
  presentacion: string;           // Ej: "Roja", "Dorada", "50 Unidades"
  unidadVenta: string;            // Ej: "50 Unidades", "100 Unidades"
  costoMayorUsd?: number;         // Costo base mayorista en USD
  costoGranMayorUsd?: number;     // Costo gran mayor en USD
  precioMayorUsd?: number;        // Precio base al mayor en USD
  minMayor: number;               // Cantidad mínima para compra al mayor (def: 1)
  precioGranMayorUsd?: number;    // Precio con descuento por volumen
  minGranMayor?: number;          // Cantidad mínima para gran mayor
  descuentoPorcentaje?: number;   // Porcentaje de descuento promocional (0-99)
  stock: number;
  activo: boolean;
  destacado?: boolean;
  etiquetas?: string[];
  fotos: ProductPhoto[];
  videoUrl?: string;              // URL del video de demostración (hasta 1 video)
  descripcionLarga?: string;
  // Campos calculados para UI
  status: ProductStockStatus;
  isAvailable: boolean;           // False si no tiene precio o stock <= 0
  variantes?: ProductVariant[];   // Lista de colores / variantes
}

export interface ProductFilterOptions {
  categoria?: string;
  subcategoria?: string;
  busqueda?: string;
  soloDestacados?: boolean;
}
