"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useTheme } from "@/lib/theme/ThemeContext";
import { DEFAULT_SETTINGS, HeroSlide } from "@/lib/constants/settings";
import { STORE_CATEGORIES } from "@/lib/constants/brand";
import { Category3DIcon } from "@/components/store/Category3DIcon";
import { Product } from "@/types/product";
import { loginAdmin, logoutAdmin, isAdminAuthenticated } from "@/lib/actions/auth";
import {
  Save, RefreshCcw, Image as ImageIcon, Palette, Phone, Lock,
  User, LogOut, CheckCircle2, Layout, Truck, Plus, X, Link as LinkIcon,
  Coins, ExternalLink, TrendingUp, AlertTriangle, Package, Activity, Star, ArrowUp, ArrowDown, Check, GripVertical,
  Download, ShieldCheck,
} from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";



const HEIGHT_OPTIONS = [
  { value: "sm", label: "Compacto / Delgado (Recomendado)" },
  { value: "md", label: "Mediano" },
  { value: "lg", label: "Amplio" },
];

export default function AdminSettingsPage() {
  const { theme, updateTheme, resetTheme } = useTheme();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [saved, setSaved] = useState(false);

  // Local state mirrors
  const [colors, setColors] = useState<Record<string, string>>({});
  const [logoUrl, setLogoUrl] = useState(theme.logoUrl || "");
  const [whatsappNumber, setWhatsappNumber] = useState(theme.whatsappNumber || "");
  const [instagramHandle, setInstagramHandle] = useState(theme.instagramHandle || DEFAULT_SETTINGS.instagramHandle || "sumilisto_");
  const [instagramUrl, setInstagramUrl] = useState(theme.instagramUrl || DEFAULT_SETTINGS.instagramUrl || "https://www.instagram.com/sumilisto_/");
  const [heroTitle, setHeroTitle] = useState(theme.heroTitle || "");
  const [heroSubtitle, setHeroSubtitle] = useState(theme.heroSubtitle || "");
  const [heroHeight, setHeroHeight] = useState<"sm"|"md"|"lg"|"xl">(theme.heroHeight || "md");
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(theme.heroSlides || []);
  const [despachoText, setDespachoText] = useState(theme.despachoText || "");
  const [allStoreProducts, setAllStoreProducts] = useState<Product[]>([]);
  const [featuredProductIds, setFeaturedProductIds] = useState<string[]>(theme.featuredProductIds || []);
  const [categoryOrder, setCategoryOrder] = useState<string[]>(theme.categoryOrder || DEFAULT_SETTINGS.categoryOrder || []);

  // Footer settings state
  const [footerDescription, setFooterDescription] = useState(theme.footerDescription || DEFAULT_SETTINGS.footerDescription);
  const [footerSchedule, setFooterSchedule] = useState(theme.footerSchedule || DEFAULT_SETTINGS.footerSchedule);
  const [footerDeliveryText, setFooterDeliveryText] = useState(theme.footerDeliveryText || DEFAULT_SETTINGS.footerDeliveryText);
  const [footerBgColor, setFooterBgColor] = useState(theme.footerBgColor || DEFAULT_SETTINGS.footerBgColor);
  const [footerTextColor, setFooterTextColor] = useState(theme.footerTextColor || DEFAULT_SETTINGS.footerTextColor);

  // Barra Inferior Móvil settings state
  const [bottomNavBgColor, setBottomNavBgColor] = useState(theme.bottomNavBgColor || DEFAULT_SETTINGS.bottomNavBgColor);
  const [bottomNavTextColor, setBottomNavTextColor] = useState(theme.bottomNavTextColor || DEFAULT_SETTINGS.bottomNavTextColor);
  const [bottomNavActiveColor, setBottomNavActiveColor] = useState(theme.bottomNavActiveColor || DEFAULT_SETTINGS.bottomNavActiveColor);
  const [navLabelInicio, setNavLabelInicio] = useState(theme.navLabelInicio || DEFAULT_SETTINGS.navLabelInicio);
  const [navLabelCategorias, setNavLabelCategorias] = useState(theme.navLabelCategorias || DEFAULT_SETTINGS.navLabelCategorias);
  const [navLabelCarrito, setNavLabelCarrito] = useState(theme.navLabelCarrito || DEFAULT_SETTINGS.navLabelCarrito);
  const [navLabelBuscar, setNavLabelBuscar] = useState(theme.navLabelBuscar || DEFAULT_SETTINGS.navLabelBuscar);
  const [navLabelDespachos, setNavLabelDespachos] = useState(theme.navLabelDespachos || DEFAULT_SETTINGS.navLabelDespachos);

  // Tipografía y Márgenes de Tarjetas de Producto
  const [cardCategoryFontSize, setCardCategoryFontSize] = useState(theme.cardCategoryFontSize || DEFAULT_SETTINGS.cardCategoryFontSize || "11px");
  const [cardTitleFontSize, setCardTitleFontSize] = useState(theme.cardTitleFontSize || DEFAULT_SETTINGS.cardTitleFontSize || "13px");
  const [cardMayorFontSize, setCardMayorFontSize] = useState(theme.cardMayorFontSize || DEFAULT_SETTINGS.cardMayorFontSize || "15px");
  const [cardGranMayorFontSize, setCardGranMayorFontSize] = useState(theme.cardGranMayorFontSize || DEFAULT_SETTINGS.cardGranMayorFontSize || "14px");
  const [cardPaddingY, setCardPaddingY] = useState(theme.cardPaddingY || DEFAULT_SETTINGS.cardPaddingY || "4px");
  const [cardPaddingX, setCardPaddingX] = useState(theme.cardPaddingX || DEFAULT_SETTINGS.cardPaddingX || "10px");
  const [cardLineSpacing, setCardLineSpacing] = useState(theme.cardLineSpacing || DEFAULT_SETTINGS.cardLineSpacing || "3px");

  // Estado para Tasa BCV (Exclusivamente de https://www.bcv.org.ve/)
  const [bcvRate, setBcvRate] = useState<number>(880.12);
  const [bcvManualInput, setBcvManualInput] = useState<string>("880.12");
  const [bcvFechaValor, setBcvFechaValor] = useState<string | null>(null);
  const [isOfficialOnline, setIsOfficialOnline] = useState<boolean>(true);
  const [syncingBcv, setSyncingBcv] = useState(false);
  const [bcvStatusMsg, setBcvStatusMsg] = useState("");
  const [bcvErrorMsg, setBcvErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/bcv")
      .then((res) => res.json())
      .then((data) => {
        if (data.ok && data.rate) {
          setBcvRate(data.rate);
          setBcvManualInput(String(data.rate));
          if (data.fechaValor) setBcvFechaValor(data.fechaValor);
          setIsOfficialOnline(data.isOfficialOnline ?? true);
          if (data.notice && !data.isOfficialOnline) {
            setBcvErrorMsg(data.notice);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleSyncBcv = async () => {
    setSyncingBcv(true);
    setBcvStatusMsg("");
    setBcvErrorMsg("");
    try {
      const res = await fetch("/api/bcv?refresh=true");
      const data = await res.json();
      if (data.ok && data.rate) {
        setBcvRate(data.rate);
        setBcvManualInput(String(data.rate));
        if (data.fechaValor) setBcvFechaValor(data.fechaValor);
        setIsOfficialOnline(data.isOfficialOnline ?? true);

        if (data.isOfficialOnline) {
          setBcvStatusMsg(`¡Sincronizado exitosamente desde bcv.org.ve! Tasa oficial: Bs. ${data.rate.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} (${data.fechaValor || 'Hoy'})`);
        } else {
          setBcvErrorMsg(data.notice || "⚠️ La página oficial https://www.bcv.org.ve/ está caída o inaccesible. Se mantiene la última actualización guardada.");
        }
      } else {
        setBcvErrorMsg("⚠️ No se pudo obtener respuesta del portal oficial. Se mantiene la última tasa registrada.");
      }
    } catch {
      setBcvErrorMsg("⚠️ Error de conexión intentando alcanzar la página oficial del BCV.");
    } finally {
      setSyncingBcv(false);
    }
  };

  const handleManualBcvSave = async () => {
    const num = parseFloat(bcvManualInput.replace(",", "."));
    if (isNaN(num) || num <= 0) {
      alert("Por favor ingresa un número válido para la tasa.");
      return;
    }
    setSyncingBcv(true);
    setBcvStatusMsg("");
    setBcvErrorMsg("");
    try {
      const res = await fetch("/api/bcv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rate: num }),
      });
      const data = await res.json();
      if (data.ok) {
        setBcvRate(num);
        setBcvFechaValor("Fijada manualmente");
        setBcvStatusMsg(`Tasa manual guardada correctamente: Bs. ${num.toFixed(2)}`);
      } else {
        alert(data.error || "Error guardando la tasa.");
      }
    } catch {
      alert("Error de conexión guardando la tasa.");
    } finally {
      setSyncingBcv(false);
    }
  };

  useEffect(() => {
    setLogoUrl(theme.logoUrl || "");
    setWhatsappNumber(theme.whatsappNumber || "");
    setInstagramHandle(theme.instagramHandle || DEFAULT_SETTINGS.instagramHandle || "sumilisto_");
    setInstagramUrl(theme.instagramUrl || DEFAULT_SETTINGS.instagramUrl || "https://www.instagram.com/sumilisto_/");
    setHeroTitle(theme.heroTitle || DEFAULT_SETTINGS.heroTitle);
    setHeroSubtitle(theme.heroSubtitle || DEFAULT_SETTINGS.heroSubtitle);
    setHeroHeight(theme.heroHeight || "md");
    setHeroSlides(theme.heroSlides || []);
    setDespachoText(theme.despachoText || DEFAULT_SETTINGS.despachoText);
    setFeaturedProductIds(theme.featuredProductIds || []);
    setCategoryOrder(theme.categoryOrder || DEFAULT_SETTINGS.categoryOrder || []);

    setFooterDescription(theme.footerDescription || DEFAULT_SETTINGS.footerDescription);
    setFooterSchedule(theme.footerSchedule || DEFAULT_SETTINGS.footerSchedule);
    setFooterDeliveryText(theme.footerDeliveryText || DEFAULT_SETTINGS.footerDeliveryText);
    setFooterBgColor(theme.footerBgColor || DEFAULT_SETTINGS.footerBgColor);
    setFooterTextColor(theme.footerTextColor || DEFAULT_SETTINGS.footerTextColor);

    setBottomNavBgColor(theme.bottomNavBgColor || DEFAULT_SETTINGS.bottomNavBgColor);
    setBottomNavTextColor(theme.bottomNavTextColor || DEFAULT_SETTINGS.bottomNavTextColor);
    setBottomNavActiveColor(theme.bottomNavActiveColor || DEFAULT_SETTINGS.bottomNavActiveColor);
    setNavLabelInicio(theme.navLabelInicio || DEFAULT_SETTINGS.navLabelInicio);
    setNavLabelCategorias(theme.navLabelCategorias || DEFAULT_SETTINGS.navLabelCategorias);
    setNavLabelCarrito(theme.navLabelCarrito || DEFAULT_SETTINGS.navLabelCarrito);
    setNavLabelBuscar(theme.navLabelBuscar || DEFAULT_SETTINGS.navLabelBuscar);
    setNavLabelDespachos(theme.navLabelDespachos || DEFAULT_SETTINGS.navLabelDespachos);

    setCardCategoryFontSize(theme.cardCategoryFontSize || DEFAULT_SETTINGS.cardCategoryFontSize || "11px");
    setCardTitleFontSize(theme.cardTitleFontSize || DEFAULT_SETTINGS.cardTitleFontSize || "13px");
    setCardMayorFontSize(theme.cardMayorFontSize || DEFAULT_SETTINGS.cardMayorFontSize || "15px");
    setCardGranMayorFontSize(theme.cardGranMayorFontSize || DEFAULT_SETTINGS.cardGranMayorFontSize || "14px");
    setCardPaddingY(theme.cardPaddingY || DEFAULT_SETTINGS.cardPaddingY || "4px");
    setCardPaddingX(theme.cardPaddingX || DEFAULT_SETTINGS.cardPaddingX || "10px");
    setCardLineSpacing(theme.cardLineSpacing || DEFAULT_SETTINGS.cardLineSpacing || "3px");
  }, [theme]);

  // Verifica con el servidor si ya hay una sesión de administrador válida
  useEffect(() => {
    let active = true;
    isAdminAuthenticated()
      .then((ok) => {
        if (active) {
          setIsAuthenticated(ok);
          setAuthChecked(true);
          if (ok) {
            fetch("/api/products")
              .then((r) => (r.ok ? r.json() : []))
              .then((prods) => {
                if (active && Array.isArray(prods)) {
                  setAllStoreProducts(prods);
                }
              })
              .catch(() => {});
          }
        }
      })
      .catch(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError("");
    try {
      const res = await loginAdmin(usernameInput, passwordInput);
      if (res.ok) {
        setIsAuthenticated(true);
        setPasswordInput("");
        fetch("/api/products")
          .then((r) => (r.ok ? r.json() : []))
          .then((prods) => {
            if (Array.isArray(prods)) setAllStoreProducts(prods);
          })
          .catch(() => {});
      } else {
        setAuthError(res.error || "Usuario o contraseña incorrectos");
      }
    } catch {
      setAuthError("No se pudo iniciar sesión. Intenta de nuevo.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } finally {
      setIsAuthenticated(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateTheme({
      logoUrl: logoUrl.trim() === "" ? null : logoUrl.trim(),
      whatsappNumber: whatsappNumber.trim().replace(/[^0-9]/g, ""),
      instagramHandle: instagramHandle.trim().replace(/^@/, ""),
      instagramUrl: instagramUrl.trim(),
      heroTitle: heroTitle.trim(),
      heroSubtitle: heroSubtitle.trim(),
      heroHeight,
      heroSlides,
      despachoText: despachoText.trim(),
      featuredProductIds,
      categoryOrder,
      // Footer
      footerDescription: footerDescription.trim(),
      footerSchedule: footerSchedule.trim(),
      footerDeliveryText: footerDeliveryText.trim(),
      footerBgColor,
      footerTextColor,
      // Barra Inferior
      bottomNavBgColor,
      bottomNavTextColor,
      bottomNavActiveColor,
      navLabelInicio: navLabelInicio.trim(),
      navLabelCategorias: navLabelCategorias.trim(),
      navLabelCarrito: navLabelCarrito.trim(),
      navLabelBuscar: navLabelBuscar.trim(),
      navLabelDespachos: navLabelDespachos.trim(),
      // Tipografía y Márgenes de Tarjetas
      cardCategoryFontSize: cardCategoryFontSize.trim(),
      cardTitleFontSize: cardTitleFontSize.trim(),
      cardMayorFontSize: cardMayorFontSize.trim(),
      cardGranMayorFontSize: cardGranMayorFontSize.trim(),
      cardPaddingY: cardPaddingY.trim(),
      cardPaddingX: cardPaddingX.trim(),
      cardLineSpacing: cardLineSpacing.trim(),
    } as any);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => { if (typeof reader.result === "string") setLogoUrl(reader.result); };
    reader.readAsDataURL(file);
  };

  const toggleFeaturedProduct = (idOrSku: string) => {
    setFeaturedProductIds((prev) => {
      if (prev.includes(idOrSku)) {
        return prev.filter((id) => id !== idOrSku);
      } else {
        return [...prev, idOrSku];
      }
    });
  };

  const moveFeaturedProduct = (index: number, direction: "up" | "down") => {
    setFeaturedProductIds((prev) => {
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const orderedCategories = useMemo(() => {
    const deleted = new Set((theme?.deletedCategories || []).map((c) => c.toLowerCase()));
    const allCatsMap = new Map<string, { id: string; nombre: string; slug: string; totalProds: number }>();

    // 1. Categorías base del sistema
    STORE_CATEGORIES.forEach((c) => {
      if (!deleted.has(c.slug.toLowerCase()) && !deleted.has(c.nombre.toLowerCase())) {
        allCatsMap.set(c.slug.toLowerCase(), { id: c.id, nombre: c.nombre, slug: c.slug, totalProds: 0 });
      }
    });

    // 2. Categorías personalizadas activas
    (theme?.customCategories || []).forEach((c) => {
      const clean = c.trim();
      if (!clean) return;
      const slug = clean.toLowerCase().replace(/\s+/g, "-");
      if (!deleted.has(clean.toLowerCase()) && !deleted.has(slug) && !allCatsMap.has(slug)) {
        allCatsMap.set(slug, { id: slug, nombre: clean, slug, totalProds: 0 });
      }
    });

    // 3. De productos
    allStoreProducts.forEach((p) => {
      if (p.categoria) {
        p.categoria.split(",").forEach((raw) => {
          const clean = raw.trim();
          if (!clean) return;
          const slug = clean.toLowerCase().replace(/\s+/g, "-");
          if (!deleted.has(clean.toLowerCase()) && !deleted.has(slug)) {
            if (!allCatsMap.has(slug)) {
              allCatsMap.set(slug, { id: slug, nombre: clean, slug, totalProds: 1 });
            } else {
              allCatsMap.get(slug)!.totalProds += 1;
            }
          }
        });
      }
    });

    // 4. Ordenar según categoryOrder actual
    const currentOrder =
      categoryOrder.length > 0 ? categoryOrder : DEFAULT_SETTINGS.categoryOrder || [];

    const result: { id: string; nombre: string; slug: string; totalProds: number }[] = [];
    currentOrder.forEach((slugOrName) => {
      const key = slugOrName.toLowerCase().replace(/\s+/g, "-");
      if (allCatsMap.has(key)) {
        result.push(allCatsMap.get(key)!);
        allCatsMap.delete(key);
      }
    });

    // Restantes
    Array.from(allCatsMap.values())
      .sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" }))
      .forEach((item) => {
        result.push(item);
      });

    return result;
  }, [categoryOrder, allStoreProducts, theme?.deletedCategories, theme?.customCategories]);

  const moveCategory = (index: number, direction: "up" | "down") => {
    const list = orderedCategories.map((c) => c.slug);
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= list.length) return;
    const temp = list[index];
    list[index] = list[target];
    list[target] = temp;
    setCategoryOrder(list);
  };

  const resetCategoryOrder = () => {
    setCategoryOrder(DEFAULT_SETTINGS.categoryOrder || []);
  };

  const addSlide = () => setHeroSlides(prev => [...prev, { imageUrl: "", linkUrl: "", buttonText: "VER OFERTAS" }]);
  const removeSlide = (idx: number) => setHeroSlides(prev => prev.filter((_, i) => i !== idx));
  const updateSlide = (idx: number, field: keyof HeroSlide, val: string) =>
    setHeroSlides(prev => prev.map((s, i) => i === idx ? { ...s, [field]: val } : s));

  const handleSlideFileUpload = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        updateSlide(idx, "imageUrl", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Mientras el servidor confirma la sesión, no se muestra nada
  if (!authChecked) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center text-sm text-slate-400">
        Verificando acceso...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLoginForm onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNav onLogout={() => setIsAuthenticated(false)} />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Ajustes y Configuración</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Personaliza la tasa oficial BCV, estética, banners, logos, footer y botones de la tienda.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-8">



        {/* ── TASA OFICIAL BCV ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-wider">
                <Coins className="w-4 h-4 text-brand" /> Tasa Oficial del Dólar BCV
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                La tienda sincroniza automáticamente la tasa con el portal oficial del Banco Central de Venezuela (<a href="https://www.bcv.org.ve/" target="_blank" rel="noopener noreferrer" className="text-brand font-semibold underline inline-flex items-center gap-0.5">bcv.org.ve <ExternalLink className="w-3 h-3" /></a>) cada 5 minutos.
              </p>
            </div>
            <button
              type="button"
              disabled={syncingBcv}
              onClick={handleSyncBcv}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-white text-xs font-bold hover:bg-brand-hover active:scale-95 transition-all shadow-sm disabled:opacity-50"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${syncingBcv ? "animate-spin" : ""}`} />
              <span>{syncingBcv ? "Sincronizando..." : "Sincronizar con BCV ahora"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Tasa Activa en Tienda</span>
                <div className="text-2xl font-black text-slate-900 mt-0.5 flex items-baseline gap-1">
                  <span>Bs.</span>
                  <span>{bcvRate.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</span>
                </div>
                {bcvFechaValor && (
                  <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                    Fecha Valor: <strong className="text-slate-700">{bcvFechaValor}</strong>
                  </span>
                )}
                <div className="mt-2">
                  {isOfficialOnline ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Conectado a bcv.org.ve
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      Página oficial caída — Última actualización en uso
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Ajuste o Sobreescritura Manual
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Bs.</span>
                    <input
                      type="text"
                      value={bcvManualInput}
                      onChange={(e) => setBcvManualInput(e.target.value)}
                      placeholder="880.12"
                      className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={syncingBcv}
                    onClick={handleManualBcvSave}
                    className="h-10 px-4 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-900 active:scale-95 transition-all disabled:opacity-50"
                  >
                    Fijar
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">Usa esta opción solo si deseas congelar un valor específico.</p>
              </div>
            </div>
          </div>

          {bcvErrorMsg && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-bold block">Notificación del sistema BCV:</span>
                <span>{bcvErrorMsg}</span>
              </div>
            </div>
          )}

          {bcvStatusMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{bcvStatusMsg}</span>
            </div>
          )}
        </section>

        {/* ── LOGO Y CONTACTO ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-wider">
            <ImageIcon className="w-4 h-4 text-brand" /> Logo y Contacto
          </h2>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Número de WhatsApp</label>
            <input type="text" value={whatsappNumber}
              onChange={e => setWhatsappNumber(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20"
              placeholder="584XXXXXXXXX" />
            <p className="text-[11px] text-slate-400 mt-1">Con código de país, sin símbolo + ni espacios.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Usuario de Instagram</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">@</span>
                <input type="text" value={instagramHandle}
                  onChange={e => {
                    const handle = e.target.value.replace(/^@/, "");
                    setInstagramHandle(handle);
                    setInstagramUrl(`https://www.instagram.com/${handle}/`);
                  }}
                  className="w-full h-11 pl-8 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20"
                  placeholder="sumilisto_" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Nombre de usuario sin el símbolo @.</p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Enlace directo a Instagram</label>
              <input type="url" value={instagramUrl}
                onChange={e => setInstagramUrl(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20"
                placeholder="https://www.instagram.com/sumilisto_/" />
              <p className="text-[11px] text-slate-400 mt-1">Enlace completo que se abrirá al hacer clic.</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Logotipo</label>
            {logoUrl && <img src={logoUrl} alt="Preview" className="h-12 mb-3 object-contain" />}
            <input type="file" accept="image/*" onChange={handleLogoUpload}
              className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-brand/10 file:text-brand hover:file:bg-brand/20 mb-2" />
            <input type="url" value={logoUrl} onChange={e => setLogoUrl(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-brand/20"
              placeholder="https://i.imgur.com/tu-logo.png" />
            <p className="text-[11px] text-slate-400 mt-1">O pega un enlace público de imagen (Supabase Storage, Imgur…) — funcionará en todos los dispositivos.</p>
          </div>
        </section>

        {/* ── HERO SECTION ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-wider">
            <Layout className="w-4 h-4 text-brand" /> Sección Principal (Banner/Hero)
          </h2>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Título principal</label>
            <input type="text" value={heroTitle} onChange={e => setHeroTitle(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20" />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Subtítulo / descripción</label>
            <textarea value={heroSubtitle} onChange={e => setHeroSubtitle(e.target.value)} rows={3}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/20" />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Texto de Despachos (info rápida)</label>
            <input type="text" value={despachoText} onChange={e => setDespachoText(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20"
              placeholder="Despacho Caracas / Guarenas / Guatire" />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Altura del banner</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {HEIGHT_OPTIONS.map(opt => (
                <button key={opt.value} type="button"
                  onClick={() => setHeroHeight(opt.value as any)}
                  className={`h-10 rounded-xl text-xs font-bold border transition-all ${heroHeight === opt.value ? "bg-brand text-white border-brand" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"}`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Carrusel de multimedia */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block">Multimedia del Carrusel</label>
                <p className="text-[11px] text-slate-400">Soporta Imágenes (JPG, PNG), GIFs animados y Videos (.mp4, .webm).</p>
              </div>
              <button type="button" onClick={addSlide}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand/10 text-brand text-xs font-bold hover:bg-brand/20">
                <Plus className="w-3.5 h-3.5" /> Agregar slide
              </button>
            </div>
            {heroSlides.length === 0 && (
              <p className="text-xs text-slate-400 bg-slate-50 rounded-xl p-4 text-center">
                Sin multimedia — el banner mostrará el degradado con el color de marca.
              </p>
            )}
            <div className="space-y-4">
              {heroSlides.map((slide, idx) => {
                const isVideo = slide.imageUrl && slide.imageUrl.match(/\.(mp4|webm|ogg)($|\?)/i);
                return (
                  <div key={idx} className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
                        Slide {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSlide(idx)}
                        className="text-slate-400 hover:text-rose-500 text-xs font-bold flex items-center gap-1"
                      >
                        <X className="w-4 h-4" /> Eliminar
                      </button>
                    </div>

                    {/* Previsualización multimedia */}
                    {slide.imageUrl && (
                      <div className="relative w-full h-32 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                        {isVideo ? (
                          <video
                            src={slide.imageUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <img
                            src={slide.imageUrl}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        )}
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold">
                          {isVideo ? "Video" : "Imagen / GIF"}
                        </span>
                      </div>
                    )}

                    {/* Archivo o URL */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                        Subir archivo (Imagen, GIF o Video)
                      </label>
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        onChange={(e) => handleSlideFileUpload(idx, e)}
                        className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand/10 file:text-brand hover:file:bg-brand/20 mb-2"
                      />
                      <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                        O pega la URL directa del archivo
                      </label>
                      <input
                        type="url"
                        value={slide.imageUrl}
                        onChange={(e) => updateSlide(idx, "imageUrl", e.target.value)}
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-brand/20"
                        placeholder="https://... URL de Imagen, GIF animado o Video .mp4"
                      />
                    </div>

                    {/* Botón de acción y Redirección */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                          Texto del Botón de la Oferta
                        </label>
                        <input
                          type="text"
                          value={slide.buttonText ?? "VER OFERTAS"}
                          onChange={(e) => updateSlide(idx, "buttonText", e.target.value)}
                          className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand/20"
                          placeholder="Ej: VER OFERTAS, COMPRAR AHORA"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                          Enlace de Redirección
                        </label>
                        <div className="flex items-center gap-1.5">
                          <LinkIcon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <input
                            type="text"
                            value={slide.linkUrl || ""}
                            onChange={(e) => updateSlide(idx, "linkUrl", e.target.value)}
                            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-brand/20"
                            placeholder="Ej: /categoria/envases o link"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── SECCIÓN CARRUSEL: RECOMENDADO PARA TI ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                  Carrusel: Recomendado para ti
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Elige qué productos mostrar en el carrusel de la página de inicio y define el orden exacto en que se presentarán.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 self-start sm:self-auto">
              {featuredProductIds.length} seleccionados
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Lista ordenada de productos seleccionados */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Orden de aparición en el carrusel
                </span>
                {featuredProductIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFeaturedProductIds([])}
                    className="text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Quitar todos
                  </button>
                )}
              </div>

              {featuredProductIds.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500">
                  <Star className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">No hay productos en Recomendado para ti</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Selecciona productos del listado de la derecha para agregarlos al carrusel. Si está vacío, la sección se oculta de la tienda.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {featuredProductIds.map((idOrSku, idx) => {
                    const prod = allStoreProducts.find(
                      (p) => String(p.id) === String(idOrSku) || p.sku.toLowerCase() === String(idOrSku).toLowerCase()
                    );
                    const prodName = prod ? prod.nombre : `SKU: ${idOrSku}`;
                    const prodImg = prod?.fotos?.[0]?.url || "https://placehold.co/100x100?text=Sumi";
                    const isFirst = idx === 0;
                    const isLast = idx === featuredProductIds.length - 1;

                    return (
                      <div
                        key={idOrSku}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-900 text-xs font-black flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                            <img src={prodImg} alt={prodName} className="w-full h-full object-contain" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">{prodName}</p>
                            <p className="text-[10px] text-slate-400 truncate">{prod?.categoria || "Sin categoría"}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={isFirst}
                            onClick={() => moveFeaturedProduct(idx, "up")}
                            title="Mover antes"
                            className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isLast}
                            onClick={() => moveFeaturedProduct(idx, "down")}
                            title="Mover después"
                            className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleFeaturedProduct(idOrSku)}
                            title="Eliminar del carrusel"
                            className="w-7 h-7 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center ml-1"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selector para añadir productos del catálogo */}
            <div className="lg:col-span-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Catálogo disponible para añadir
              </span>
              <div className="max-h-[360px] overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                {allStoreProducts.map((p) => {
                  const idOrSku = String(p.id || p.sku);
                  const isSelected = featuredProductIds.some(
                    (id) => String(id) === idOrSku || String(id).toLowerCase() === p.sku.toLowerCase()
                  );
                  const img = p.fotos?.[0]?.url || "https://placehold.co/100x100?text=Sumi";

                  return (
                    <button
                      key={p.sku}
                      type="button"
                      onClick={() => toggleFeaturedProduct(idOrSku)}
                      className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-amber-50/70 border-amber-300 text-amber-950"
                          : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-white border border-slate-100 shrink-0">
                          <img src={img} alt={p.nombre} className="w-full h-full object-contain" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate leading-tight">{p.nombre}</p>
                          <p className="text-[10px] text-slate-400 truncate leading-tight mt-0.5">{p.categoria}</p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isSelected ? (
                          <span className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        ) : (
                          <span className="w-6 h-6 rounded-full border border-slate-200 bg-white text-slate-400 flex items-center justify-center text-xs hover:border-brand hover:text-brand">
                            <Plus className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── ORDEN DE CATEGORÍAS EN TIENDA ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-wider">
                <Layout className="w-4 h-4 text-brand" /> Orden de Categorías en Tienda
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Organiza la secuencia exacta en que los clientes verán las categorías en la vitrina (carrusel 3D superior).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-brand bg-brand/10 px-3 py-1.5 rounded-xl">
                {orderedCategories.length} Categorías
              </span>
              <button
                type="button"
                onClick={resetCategoryOrder}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCcw className="w-3.5 h-3.5" /> Restablecer Orden
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {orderedCategories.map((cat, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === orderedCategories.length - 1;

              return (
                <div
                  key={cat.slug}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-brand/10 text-brand text-xs font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center shrink-0 p-1">
                      <Category3DIcon category={cat.nombre || cat.slug} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate capitalize">{cat.nombre}</p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {cat.totalProds > 0 ? `${cat.totalProds} productos` : "Categoría de catálogo"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={isFirst}
                      onClick={() => moveCategory(idx, "up")}
                      title="Mover antes"
                      className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isLast}
                      onClick={() => moveCategory(idx, "down")}
                      title="Mover después"
                      className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── PIE DE PÁGINA (FOOTER) ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-wider">
            <Layout className="w-4 h-4 text-brand" /> Pie de Página (Footer)
          </h2>
          <p className="text-xs text-slate-500">
            Personaliza el texto informativo, horarios, cobertura y colores del final de la página.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Color de Fondo del Footer</label>
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-slate-200 cursor-pointer flex-shrink-0">
                  <input type="color" value={footerBgColor}
                    onChange={e => setFooterBgColor(e.target.value)}
                    className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" />
                </div>
                <input type="text" value={footerBgColor}
                  onChange={e => setFooterBgColor(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Color del Texto del Footer</label>
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-slate-200 cursor-pointer flex-shrink-0">
                  <input type="color" value={footerTextColor}
                    onChange={e => setFooterTextColor(e.target.value)}
                    className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" />
                </div>
                <input type="text" value={footerTextColor}
                  onChange={e => setFooterTextColor(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 mb-1 block">Descripción / Mensaje de la Empresa</label>
            <textarea value={footerDescription} onChange={e => setFooterDescription(e.target.value)} rows={3}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/20"
              placeholder="Descripción que aparece debajo del logo en el pie de página..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Horario de Atención (Multilínea)</label>
              <textarea value={footerSchedule} onChange={e => setFooterSchedule(e.target.value)} rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand/20"
                placeholder={"Lunes a Viernes: 8:00 AM - 5:00 PM\nSábados: 8:00 AM - 1:00 PM"} />
              <p className="text-[11px] text-slate-400 mt-1">Presiona Enter para saltar de línea.</p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 mb-1 block">Texto de Zonas de Entrega</label>
              <input type="text" value={footerDeliveryText} onChange={e => setFooterDeliveryText(e.target.value)}
                className="w-full h-11 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20"
                placeholder="Despachos en Caracas, Guarenas y Guatire..." />
            </div>
          </div>
        </section>

        {/* ── BARRA INFERIOR MÓVIL ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-wider">
            <Layout className="w-4 h-4 text-brand" /> Barra Inferior Móvil (Navegación)
          </h2>
          <p className="text-xs text-slate-500">
            Personaliza los títulos y colores de los botones que ven los clientes en su celular.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Color de Fondo</label>
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-slate-200 cursor-pointer flex-shrink-0">
                  <input type="color" value={bottomNavBgColor}
                    onChange={e => setBottomNavBgColor(e.target.value)}
                    className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" />
                </div>
                <input type="text" value={bottomNavBgColor}
                  onChange={e => setBottomNavBgColor(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Color Texto / Íconos Inactivos</label>
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-slate-200 cursor-pointer flex-shrink-0">
                  <input type="color" value={bottomNavTextColor}
                    onChange={e => setBottomNavTextColor(e.target.value)}
                    className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" />
                </div>
                <input type="text" value={bottomNavTextColor}
                  onChange={e => setBottomNavTextColor(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Color Ícono Activo</label>
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-slate-200 cursor-pointer flex-shrink-0">
                  <input type="color" value={bottomNavActiveColor}
                    onChange={e => setBottomNavActiveColor(e.target.value)}
                    className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" />
                </div>
                <input type="text" value={bottomNavActiveColor}
                  onChange={e => setBottomNavActiveColor(e.target.value)}
                  className="flex-1 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-brand/20" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Botón 1 (Inicio)</label>
              <input type="text" value={navLabelInicio} onChange={e => setNavLabelInicio(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Botón 2 (Categorías)</label>
              <input type="text" value={navLabelCategorias} onChange={e => setNavLabelCategorias(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Botón 3 (Carrito)</label>
              <input type="text" value={navLabelCarrito} onChange={e => setNavLabelCarrito(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Botón 4 (Buscar)</label>
              <input type="text" value={navLabelBuscar} onChange={e => setNavLabelBuscar(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="text-[11px] font-bold text-slate-600 block mb-1">Botón 5 (Despachos)</label>
              <input type="text" value={navLabelDespachos} onChange={e => setNavLabelDespachos(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand/20" />
            </div>
          </div>
        </section>

        {/* ── COPIAS DE SEGURIDAD Y RESPALDOS ── */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-black text-slate-800 uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-emerald-700" /> Copia de Seguridad y Respaldo de Base de Datos
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Respaldo completo de productos, variantes, fotos, pedidos, configuración, carritos y estadísticas.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Cron Automático Activo
            </span>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-slate-800">Descarga Inmediata de Snapshot Completo (.JSON)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Genera un archivo JSON descargable listo para restauración de emergencia o auditoría sin exponer claves.
              </p>
            </div>
            <a
              href="/api/admin/backup"
              download
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-all shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Descargar Respaldo JSON</span>
            </a>
          </div>
        </section>

        {/* ── BOTONES ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <button type="button" onClick={resetTheme}
            className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors">
            <RefreshCcw className="w-3.5 h-3.5" /> Restaurar Valores por Defecto
          </button>
          <button type="submit"
            className="w-full sm:w-auto flex items-center justify-center gap-2 h-12 px-7 rounded-xl bg-brand text-white font-black text-sm shadow-sm hover:bg-brand-hover active:bg-brand-active transition-all">
            {saved ? (
              <><CheckCircle2 className="w-4 h-4" /><span>¡Guardado!</span></>
            ) : (
              <><Save className="w-4 h-4" /><span>Guardar Cambios</span></>
            )}
          </button>
        </div>
      </form>
    </div>
  </div>
  );
}