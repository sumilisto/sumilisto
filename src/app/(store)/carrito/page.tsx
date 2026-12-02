'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Trash2, Plus, Minus, MapPin, ArrowLeft,
  Navigation, ExternalLink, AlertCircle, Check, X,
  Package, Truck,
} from 'lucide-react';
import { WhatsAppIcon } from '@/components/common/WhatsAppIcon';
import { useCart } from '@/lib/cart/CartContext';
import { useProducts } from '@/lib/products/ProductsContext';
import { useTheme } from '@/lib/theme/ThemeContext';
import { formatUsd, formatVes, calculateVesTotal, normalizeWhatsAppPhone } from '@/lib/currency/format';
import { resolveWholesaleLine, getNextWholesaleQuantity, getPrevWholesaleQuantity } from '@/lib/pricing/pricing';
import { LocationPickerModal } from '@/components/cart/LocationPickerModal';
import { generateOrderCode } from '@/lib/orders/orderCode';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1584278860047-22db9ff82bed?auto=format&fit=crop&w=600&q=80';

interface Line {
  sku: string;
  nombre: string;
  presentacion: string;
  foto: string;
  cantidad: number; // unidades
  step: number; // unidades que suben o bajan con + y -
  minMayor: number;
  minGranMayor: number;
  maxStock: number;
  precioPaquete: number; // precio de un paquete completo
  unidadesPorPaquete: number;
  subtotal: number;
  nivel: 'mayor' | 'gran_mayor';
}

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, markAsSentWhatsApp } = useCart();
  const { products, bcvRate: initialBcvRate } = useProducts();
  const { theme } = useTheme();

  // Tasa BCV en vivo (se refresca automáticamente al abrir el carrito)
  const [liveBcvRate, setLiveBcvRate] = useState<number>(initialBcvRate || 0);
  const [bcvNotice, setBcvNotice] = useState<string | null>(null);

  // Formulario
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [zonaEntrega, setZonaEntrega] = useState('');
  const [metodoPago, setMetodoPago] = useState('');
  const [notas, setNotas] = useState('');

  // GPS, Mapa y validación
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [customMapsUrl, setCustomMapsUrl] = useState('');
  const [showManualMapsInput, setShowManualMapsInput] = useState(false);
  const [errorValidacion, setErrorValidacion] = useState('');
  const [sessionId, setSessionId] = useState<string>('');
  const [assignedOrderCode, setAssignedOrderCode] = useState<string>('');

  useEffect(() => {
    // Pre-cargar un código de pedido garantizado único desde el servidor
    fetch('/api/orders/code')
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && data.code) {
          setAssignedOrderCode(data.code);
        }
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      let currentSession = localStorage.getItem('sumilisto_cart_session_id');
      if (!currentSession) {
        currentSession = 'cart_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
        localStorage.setItem('sumilisto_cart_session_id', currentSession);
      }
      setSessionId(currentSession);
    }
  }, []);

  // Une el carrito (sku + cantidad en unidades) con los datos del producto
  const lines: Line[] = useMemo(() => {
    const result: Line[] = [];
    for (const item of items) {
      if (item.cantidad <= 0) continue;

      let product = products.find((p) => p.sku === item.sku);
      let variant = product?.variantes?.find((v) => v.sku === item.sku);

      if (!product) {
        product = products.find((p) => p.variantes?.some((v) => v.sku === item.sku));
        variant = product?.variantes?.find((v) => v.sku === item.sku);
      }
      if (!product) continue;

      const resolved = resolveWholesaleLine(product, variant, item.cantidad);
      const stock = variant?.stock ?? product.stock ?? 0;
      const presentacion = variant?.presentacion ?? product.presentacion ?? '';
      const color = variant?.color ?? '';

      result.push({
        sku: item.sku,
        nombre: product.nombre,
        presentacion: [color, presentacion].filter(Boolean).join(' - '),
        foto: variant?.fotos?.[0]?.url || product.fotos?.[0]?.url || FALLBACK_IMAGE,
        cantidad: item.cantidad,
        step: resolved.minMayor,
        minMayor: resolved.minMayor,
        minGranMayor: resolved.minGranMayor,
        maxStock: stock > 0 ? stock : 999999,
        precioPaquete: resolved.precioPaquete,
        unidadesPorPaquete: resolved.unidadesPorPaquete,
        subtotal: resolved.subtotalUsd,
        nivel: resolved.tarifa,
      });
    }
    return result;
  }, [items, products]);

  // Purgar SKUs fantasma si el producto ya no existe en el catálogo activo
  useEffect(() => {
    if (products.length === 0 || items.length === 0) return;
    for (const item of items) {
      const exists = products.some(
        (p) => p.sku === item.sku || p.variantes?.some((v) => v.sku === item.sku)
      );
      if (!exists) {
        removeItem(item.sku);
      }
    }
  }, [items, products, removeItem]);

  useEffect(() => {
    // Consulta la tasa oficial más reciente al entrar al carrito
    fetch('/api/bcv')
      .then((res) => res.json())
      .then((data) => {
        if (data?.ok && data.rate && data.rate > 0) {
          setLiveBcvRate((prev) => {
            if (prev > 0 && Math.abs(prev - data.rate) > 0.01) {
              setBcvNotice(`Tasa BCV actualizada a Bs. ${data.rate.toLocaleString('es-VE', { minimumFractionDigits: 2 })}`);
            }
            return data.rate;
          });
        }
      })
      .catch(() => { });
  }, []);

  const totalUsd = Math.round(lines.reduce((acc, l) => acc + l.subtotal, 0) * 100) / 100;
  const currentBcvRate = liveBcvRate || initialBcvRate || 0;
  const totalVes = calculateVesTotal(totalUsd, currentBcvRate);

  const FREE_DELIVERY_THRESHOLD = 50;
  const qualifiesForFreeDelivery = totalUsd >= FREE_DELIVERY_THRESHOLD;
  const amountNeededForFreeDelivery = Math.max(0, Math.round((FREE_DELIVERY_THRESHOLD - totalUsd) * 100) / 100);
  const freeDeliveryProgress = Math.min(100, Math.round((totalUsd / FREE_DELIVERY_THRESHOLD) * 100));

  // Auto-guardado en segundo plano de carrito para recuperación de abandonados
  useEffect(() => {
    if (!sessionId || lines.length === 0) return;
    if (!telefono.trim() && !nombre.trim()) return;

    const timer = setTimeout(() => {
      fetch('/api/cart/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          nombre,
          telefono,
          zonaEntrega,
          direccion,
          metodoPago,
          items: lines.map((l) => ({
            sku: l.sku,
            nombre: l.nombre,
            presentacion: l.presentacion,
            cantidad: l.cantidad,
            subtotal: l.subtotal,
            nivel: l.nivel,
          })),
          totalUsd,
        }),
      }).catch((e) => console.error('Error auto-guardando carrito:', e));
    }, 1200);

    return () => clearTimeout(timer);
  }, [sessionId, nombre, telefono, zonaEntrega, direccion, metodoPago, lines, totalUsd]);

  const handleGetLocation = () => {
    setGpsError('');

    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsError('Tu navegador o dispositivo no tiene activada la función de geolocalización. Puedes ubicar tu dirección en el mapa interactivo.');
      setShowManualMapsInput(true);
      return;
    }

    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setGpsError('La geolocalización requiere conexión segura HTTPS. Puedes marcar tu dirección en el mapa interactivo.');
      setShowManualMapsInput(true);
      return;
    }

    setGpsLoading(true);

    const onSuccess = (position: GeolocationPosition) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      setGpsLocation({ lat, lng });
      setCustomMapsUrl(`https://maps.google.com/?q=${lat},${lng}`);
      setGpsLoading(false);
      setGpsError('');
    };

    const onError = (error: GeolocationPositionError) => {
      setGpsLoading(false);
      if (error.code === error.PERMISSION_DENIED) {
        setGpsError('Permiso de ubicación bloqueado. Toca el ícono 🔒 en la barra de direcciones de tu navegador y activa "Ubicación", o marca tu punto en el mapa interactivo.');
      } else if (error.code === error.TIMEOUT) {
        setGpsError('Tiempo de espera agotado buscando tu señal GPS. Verifica tener la ubicación encendida en tu teléfono o marca tu punto en el mapa interactivo.');
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        setGpsError('Señal de ubicación no disponible en tu dispositivo en este momento. Puedes marcar tu punto fácilmente en el mapa interactivo.');
      } else {
        setGpsError('No se pudo obtener la ubicación automática. Puedes marcar tu punto directamente en el mapa.');
      }
      setShowManualMapsInput(true);
    };

    // Intentar primero con red/wifi/celular (rápido y compatible con PC y móviles bajo techo)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSuccess(pos);
        // Intentar afinar con alta precisión satelital si el dispositivo lo soporta
        navigator.geolocation.getCurrentPosition(
          (precisePos) => onSuccess(precisePos),
          () => { },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
      },
      (fastErr) => {
        // Si el usuario denegó el permiso, no volver a preguntar
        if (fastErr.code === fastErr.PERMISSION_DENIED) {
          onError(fastErr);
          return;
        }
        // Si fue por timeout o red, intentar una vez más con alta precisión y mayor tiempo
        navigator.geolocation.getCurrentPosition(
          onSuccess,
          onError,
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handleClearLocation = () => {
    setGpsLocation(null);
    setCustomMapsUrl('');
    setGpsError('');
  };

  const handleSendOrder = async () => {
    // Sanitización básica de cadenas para remover caracteres de control
    const cleanStr = (val: string) => val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
    const isSafeHttpUrl = (val: string) => /^https?:\/\//i.test(val.trim());
    const cleanNombre = cleanStr(nombre);
    const cleanTelefono = cleanStr(telefono);
    const cleanZona = cleanStr(zonaEntrega);
    const cleanDireccion = cleanStr(direccion);
    const cleanMetodo = cleanStr(metodoPago);
    const cleanNotas = cleanStr(notas);

    if (!cleanNombre || !cleanTelefono || !cleanZona || !cleanDireccion || !cleanMetodo) {
      setErrorValidacion(
        'Por favor completa todos los campos obligatorios (*): Nombre, Teléfono, Zona de Entrega, Dirección y Método de Pago.'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Validar que las cantidades de productos sean enteros positivos mayores a 0
    if (lines.length === 0) {
      setErrorValidacion('Tu pedido no tiene productos.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const hasInvalidQty = lines.some((l) => !Number.isInteger(l.cantidad) || l.cantidad <= 0);
    if (hasInvalidQty) {
      setErrorValidacion('Las cantidades de todos los productos deben ser enteros positivos mayores a 0.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrorValidacion('');

    const orderCode = assignedOrderCode || generateOrderCode();
    let message = `_*SUMILISTO*_\n`;
    message += `🛒 Resumen de su pedido *${orderCode}*\n\n`;
    message += `Cliente: _*${cleanNombre}*_\n`;
    message += `Teléfono: ${cleanTelefono}\n`;
    message += `Zona de Entrega: ${cleanZona}\n`;
    const formattedDireccion = cleanDireccion.replace(/[\r\n]+/g, ' ').replace(/[*_]/g, '').trim();
    message += `Dirección: _*${formattedDireccion}*_\n`;

    const rawCustomUrl = cleanStr(customMapsUrl);
    const mapsLink = gpsLocation
      ? `https://maps.google.com/?q=${gpsLocation.lat},${gpsLocation.lng}`
      : isSafeHttpUrl(rawCustomUrl)
        ? rawCustomUrl
        : null;

    if (mapsLink) {
      message += `Ubicación GPS: ${mapsLink}\n`;
    }
    message += `Método de Pago: ${cleanMetodo}\n`;
    if (cleanNotas) message += `Notas: ${cleanNotas}\n`;

    message += `\nDETALLES DEL PEDIDO:\n`;
    lines.forEach((l, index) => {
      const cleanProdNombre = cleanStr(l.nombre);
      const detalle = l.presentacion ? ` (${cleanStr(l.presentacion)})` : '';
      const tarifa = l.nivel === 'gran_mayor' ? 'Gran Mayor' : 'Mayor';
      message += `${index + 1}. ${cleanProdNombre}${detalle} - _*${l.cantidad} unds (${tarifa}) = ${formatUsd(
        l.subtotal
      )}*_\n`;
    });

    const isEnvioNacional = cleanZona.toLowerCase().includes('nacional');
    if (isEnvioNacional) {
      message += `\nDESPACHO: Cobro en destino (Envío Nacional por Tealca / Zoom / MRW)\n`;
    } else if (qualifiesForFreeDelivery) {
      message += `\nDESPACHO: ¡DELIVERY GRATIS APLICADO! (Compra mayor a $50 en Caracas, Guarenas o Guatire)\n`;
    } else {
      message += `\nDESPACHO: Tarifa acordada con el asesor (Delivery GRATIS a partir de $50)\n`;
    }

    const bcvFormatted = currentBcvRate.toLocaleString('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    message += `\nTotal a pagar (BCV ${bcvFormatted}): _*${formatUsd(totalUsd)} = ${formatVes(totalVes)}*_`;

    const whatsappNumber = normalizeWhatsAppPhone(theme.whatsappNumber);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    // Marcar como completado y esperar brevemente (máx 1.2s) para no perder la orden al abrir WhatsApp en móvil
    if (sessionId) {
      const completeReq = fetch('/api/cart/complete', {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          orderCode,
          nombre: cleanNombre,
          telefono: cleanTelefono,
          zonaEntrega: cleanZona,
          direccion: cleanDireccion,
          metodoPago: cleanMetodo,
          items: lines.map((l) => ({
            sku: l.sku,
            nombre: l.nombre,
            presentacion: l.presentacion,
            cantidad: l.cantidad,
            precioUnitarioUsd: l.precioPaquete,
            subtotalUsd: l.subtotal,
            tarifa: l.nivel,
          })),
          totalUsd,
          totalVes,
          tasaBcv: currentBcvRate,
        }),
      }).catch(() => { });

      await Promise.race([
        completeReq,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    }

    // Rotar sessionId y código de pedido para evitar colisiones si el usuario envía otro pedido luego
    if (typeof window !== 'undefined') {
      const nextSession = 'cart_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
      try {
        localStorage.setItem('sumilisto_cart_session_id', nextSession);
      } catch {}
      setSessionId(nextSession);
      setAssignedOrderCode('');
    }

    // En navegadores móviles y webviews (Instagram, Facebook), window.open es bloqueado frecuentemente.
    // window.location.href garantiza apertura de la app nativa de WhatsApp sin perder el pedido.
    const isMobileOrInApp = typeof window !== 'undefined' && (/Android|iPhone|iPad|iPod|Instagram|FBAN|FBAV/i.test(navigator.userAgent));
    if (isMobileOrInApp) {
      window.location.href = whatsappUrl;
    } else {
      window.open(whatsappUrl, '_blank');
    }
    markAsSentWhatsApp();
  };

  if (lines.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Tu carrito está vacío</h2>
        <p className="text-slate-500 mb-6">Aún no has agregado productos mayoristas a tu pedido.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-xl font-semibold shadow-md hover:bg-[#20bd5a] transition-all"
        >
          <ArrowLeft className="w-5 h-5" /> Volver a la tienda
        </Link>
      </div>
    );
  }

  const inputClass =
    'w-full h-11 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-6">Resumen de tu Pedido Mayorista</h1>

      {/* Banner de Delivery Gratis */}
      <div className={`mb-6 p-4 rounded-2xl border transition-all ${qualifiesForFreeDelivery
        ? "bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 border-emerald-300 shadow-xs"
        : "bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-amber-200 shadow-xs"
        }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg shrink-0 ${qualifiesForFreeDelivery ? "bg-emerald-600 text-white shadow-xs" : "bg-amber-500 text-white shadow-xs"
              }`}>
              {qualifiesForFreeDelivery ? "🎉" : "🛵"}
            </div>
            <div>
              <h2 className={`text-sm sm:text-base font-black ${qualifiesForFreeDelivery ? "text-emerald-950" : "text-amber-950"
                }`}>
                {qualifiesForFreeDelivery
                  ? "¡Felicidades! Calificas para DELIVERY GRATIS"
                  : `¡Te faltan ${formatUsd(amountNeededForFreeDelivery)} para DELIVERY GRATIS!`}
              </h2>
              <p className="text-xs text-slate-600">
                {qualifiesForFreeDelivery
                  ? "Tu pedido supera los $50. Entrega gratuita en Caracas, Guarenas y Guatire."
                  : "Agrega más productos y ahórrate el costo de envío (compras mayores a $50 en Caracas, Guarenas y Guatire)."}
              </p>
            </div>
          </div>

          <span className={`self-start sm:self-auto text-xs font-black px-2.5 py-1 rounded-full shrink-0 ${qualifiesForFreeDelivery ? "bg-emerald-200 text-emerald-900" : "bg-amber-200 text-amber-900"
            }`}>
            {freeDeliveryProgress}%
          </span>
        </div>

        <div className="w-full h-2.5 bg-white/80 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
          <div
            className={`h-full rounded-full transition-all duration-500 ${qualifiesForFreeDelivery ? "bg-emerald-500" : "bg-amber-500"
              }`}
            style={{ width: `${freeDeliveryProgress}%` }}
          />
        </div>
      </div>

      {errorValidacion && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium animate-pulse">
          ⚠️ {errorValidacion}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LISTA DE PRODUCTOS */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <span className="font-bold text-slate-700">
              Artículos en el pedido ({lines.length})
            </span>
            <button
              type="button"
              onClick={clearCart}
              className="text-red-600 hover:text-red-700 text-sm font-semibold flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Vaciar pedido
            </button>
          </div>

          {lines.map((l) => (
            <div
              key={l.sku}
              className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="relative w-20 h-20 flex-shrink-0 rounded-xl border border-slate-100 overflow-hidden bg-slate-50">
                  <Image
                    src={l.foto}
                    alt={l.nombre}
                    fill
                    unoptimized={true}
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm sm:text-base">{l.nombre}</h3>
                  {l.presentacion && (
                    <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                      {l.presentacion}
                    </span>
                  )}
                  <p className="text-slate-500 text-sm mt-1">
                    {formatUsd(l.precioPaquete)} por {l.unidadesPorPaquete} unds
                  </p>
                  {l.nivel === 'gran_mayor' && (
                    <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded inline-block mt-1">
                      Precio Gran Mayor aplicado
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-4">
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    type="button"
                    onClick={() => {
                      const prevQty = getPrevWholesaleQuantity(l.cantidad, l.minMayor, l.minGranMayor);
                      if (prevQty <= 0) {
                        removeItem(l.sku);
                      } else {
                        updateQuantity(l.sku, prevQty);
                      }
                    }}
                    className="p-2 text-slate-600 hover:bg-slate-200 rounded-l-xl transition-colors"
                    aria-label="Disminuir cantidad"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 font-bold text-slate-800 text-sm min-w-[4.5rem] text-center">
                    {l.cantidad}{' '}
                    <span className="text-[10px] font-normal text-slate-500">unds</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextQty = getNextWholesaleQuantity(l.cantidad, l.minMayor, l.minGranMayor);
                      if (nextQty > l.maxStock) return;
                      updateQuantity(l.sku, nextQty);
                    }}
                    className="p-2 text-slate-600 hover:bg-slate-200 rounded-r-xl transition-colors"
                    aria-label="Aumentar cantidad"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="font-extrabold text-slate-900">{formatUsd(l.subtotal)}</p>
                  <button
                    type="button"
                    onClick={() => removeItem(l.sku)}
                    className="text-red-500 hover:text-red-700 text-xs mt-1 flex items-center gap-0.5 ml-auto"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Link
              href="/"
              className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm inline-flex items-center gap-1"
            >
              ← Seguir agregando productos
            </Link>
          </div>
        </div>

        {/* FORMULARIO DE DESPACHO */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit space-y-5">
          <h2 className="text-lg font-bold text-slate-900 border-b pb-3 flex items-center gap-2">
            📍 DATOS PARA EL DESPACHO
          </h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nombre, Negocio o Empresa <span className="text-red-600 font-bold">*</span>
            </label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Inversiones Caracas / Juan Pérez"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Número de Teléfono <span className="text-red-600 font-bold">*</span>
            </label>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: 0412-1234567"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Zona de Entrega <span className="text-red-600 font-bold">*</span>
            </label>
            <select
              value={zonaEntrega}
              onChange={(e) => setZonaEntrega(e.target.value)}
              className={inputClass}
              required
            >
              <option value="">Selecciona una zona...</option>
              <option value="Caracas">Caracas</option>
              <option value="Guarenas">Guarenas</option>
              <option value="Guatire">Guatire</option>
              <option value="Envío Nacional (Cobro en Destino)">Envío Nacional (Cobro en Destino)</option>
            </select>
          </div>

          {zonaEntrega && zonaEntrega.toLowerCase().includes('nacional') && (
            <div className="p-3.5 bg-blue-50/90 border border-blue-200 rounded-2xl flex items-start gap-2.5 text-xs text-blue-900 animate-in fade-in">
              <Package className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Envíos Nacionales: Cobro en Destino</p>
                <p className="text-[11px] text-blue-800/80 mt-0.5 leading-relaxed">
                  Despachamos por Tealca, Zoom o MRW a cualquier estado del país. Cancelas el costo de encomienda directamente al retirar en tu agencia receptora.
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {zonaEntrega && zonaEntrega.toLowerCase().includes('nacional')
                ? "Ciudad, Estado y Agencia Receptora (Tealca / Zoom / MRW)"
                : "Dirección Escrita / Referencia"}{" "}
              <span className="text-red-600 font-bold">*</span>
            </label>
            <textarea
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              rows={2}
              placeholder={
                zonaEntrega && zonaEntrega.toLowerCase().includes('nacional')
                  ? "Ej: Maracay, Edo. Aragua. Agencia Tealca Calle Mariño..."
                  : "Calle, edificio, local o punto de referencia exacto"
              }
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              required
            />
          </div>

          {zonaEntrega && !zonaEntrega.toLowerCase().includes('nacional') && (
            <div className="p-4 bg-emerald-50/60 border border-emerald-200/90 rounded-2xl space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  Ubicación Exacta de Entrega
                </span>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Para el Delivery
                </span>
              </div>

              {!gpsLocation && !customMapsUrl ? (
                <div className="space-y-2.5">
                  <p className="text-[11px] text-slate-600">
                    Comparte tu ubicación para que el repartidor llegue directo a tu dirección sin retrasos.
                  </p>

                  {/* Botón principal: Pide el permiso de ubicación al navegador */}
                  <button
                    type="button"
                    onClick={handleGetLocation}
                    disabled={gpsLoading}
                    className="w-full py-3 px-4 bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-60"
                  >
                    <Navigation className={`w-4 h-4 text-white ${gpsLoading ? 'animate-spin' : ''}`} />
                    <span>
                      {gpsLoading ? 'Solicitando permiso de ubicación...' : '📍 Compartir mi ubicación actual'}
                    </span>
                  </button>

                  {/* Botón secundario: Abrir mapa interactivo */}
                  <button
                    type="button"
                    onClick={() => setIsMapModalOpen(true)}
                    className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 active:scale-98 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-2xs"
                  >
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>O seleccionar punto en el mapa interactivo</span>
                  </button>

                  <div className="text-center pt-0.5">
                    <button
                      type="button"
                      onClick={() => setShowManualMapsInput(!showManualMapsInput)}
                      className="text-[11px] font-semibold text-emerald-800 underline hover:text-emerald-950 transition-colors"
                    >
                      {showManualMapsInput ? 'Ocultar opción manual' : '¿O prefieres pegar un enlace de Google Maps?'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-white border border-emerald-300 rounded-xl space-y-2.5 shadow-2xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600 stroke-[3]" /> Ubicación compartida con éxito
                    </span>
                    <button
                      type="button"
                      onClick={handleClearLocation}
                      className="text-[11px] font-bold text-slate-400 hover:text-red-600 transition-colors"
                    >
                      Quitar
                    </button>
                  </div>

                  {gpsLocation && (
                    <p className="text-[11px] text-slate-600 font-mono">
                      📍 Coordenadas: <strong>{gpsLocation.lat.toFixed(5)}, {gpsLocation.lng.toFixed(5)}</strong>
                    </p>
                  )}

                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsMapModalOpen(true)}
                      className="flex-1 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Ajustar en el mapa</span>
                    </button>

                    <a
                      href={
                        gpsLocation
                          ? `https://maps.google.com/?q=${gpsLocation.lat},${gpsLocation.lng}`
                          : /^https?:\/\//i.test(customMapsUrl.trim())
                            ? customMapsUrl.trim()
                            : "#"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Verificar</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  </div>
                </div>
              )}

              {/* Mensaje si ocurre algún inconveniente con el GPS */}
              {gpsError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5 animate-in fade-in">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1 space-y-1">
                      <p className="font-semibold">{gpsError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGpsError('')}
                      className="text-amber-500 hover:text-amber-700 text-xs font-bold"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="pt-0.5">
                    <button
                      type="button"
                      onClick={() => setIsMapModalOpen(true)}
                      className="text-[11px] font-bold text-emerald-800 underline hover:text-emerald-950"
                    >
                      👉 Marcar punto directamente en el mapa interactivo
                    </button>
                  </div>
                </div>
              )}

              {/* Input manual de enlace de Google Maps */}
              {showManualMapsInput && !gpsLocation && (
                <div className="p-3 bg-white border border-emerald-200 rounded-xl space-y-2">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Pega aquí el enlace de Google Maps o pin compartido:
                  </label>
                  <input
                    type="url"
                    value={customMapsUrl}
                    onChange={(e) => setCustomMapsUrl(e.target.value)}
                    placeholder="https://maps.app.goo.gl/... o https://maps.google.com/?q=..."
                    className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <p className="text-[10px] text-slate-500">
                    Abre Google Maps en tu móvil o PC, mantén presionado el punto de tu local y dale &quot;Compartir enlace&quot;.
                  </p>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Método de Pago <span className="text-red-600 font-bold">*</span>
            </label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              className={inputClass}
            >
              <option value="">Selecciona método de pago...</option>
              <option value="Pago Móvil / Transferencia Bs (Tasa BCV)">
                Pago Móvil / Transferencia Bs (Tasa BCV)
              </option>
              <option value="Dólares en Efectivo">Dólares en Efectivo</option>
              <option value="Binance USDT">Binance USDT</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notas u Observaciones</label>
            <input
              type="text"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Instrucciones especiales para el pedido"
              className={inputClass}
            />
          </div>

          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between items-center text-slate-600 text-sm">
              <span>Subtotal Productos:</span>
              <span className="font-bold text-slate-900 text-sm">{formatUsd(totalUsd)}</span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-600">Costo de Despacho:</span>
              {qualifiesForFreeDelivery ? (
                <span className="font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-xs uppercase">
                  ¡GRATIS! (+$50)
                </span>
              ) : (
                <span className="font-medium text-slate-500 text-xs">
                  Tarifa reducida a coordinar
                </span>
              )}
            </div>

            <div className="flex justify-between items-center text-slate-900 text-base pt-2 border-t border-slate-100 font-black">
              <span>Total en Dólares:</span>
              <span className="font-extrabold text-emerald-700 text-lg">{formatUsd(totalUsd)}</span>
            </div>
            {currentBcvRate > 0 && (
              <div className="flex justify-between items-center text-slate-600 text-sm">
                <span>Bolívares (BCV):</span>
                <span className="font-bold text-slate-700">
                  {formatVes(totalVes)}
                </span>
              </div>
            )}
            {bcvNotice && (
              <p className="text-[11px] text-emerald-700 font-medium bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1 text-center animate-in fade-in">
                🟢 {bcvNotice}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSendOrder}
            className="w-full h-12 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99]"
          >
            <WhatsAppIcon className="w-5 h-5" />
            Enviar Pedido por WhatsApp
          </button>

          <p className="text-[11px] text-slate-400 text-center leading-tight">
            Al enviar tu pedido, nuestro asesor confirmará existencias y coordinará el despacho contigo
            inmediatamente.
          </p>
        </div>
      </div>

      {/* Modal interactivo de selección de ubicación */}
      <LocationPickerModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        initialLat={gpsLocation?.lat}
        initialLng={gpsLocation?.lng}
        initialZone={zonaEntrega}
        onConfirm={({ lat, lng }) => {
          setGpsLocation({ lat, lng });
          setCustomMapsUrl(`https://maps.google.com/?q=${lat},${lng}`);
        }}
      />
    </div>
  );
}