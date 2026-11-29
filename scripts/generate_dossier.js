const fs = require("fs");
const path = require("path");
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  Header,
  Footer,
  PageNumber,
} = require("docx");

async function generateDossier() {
  const brandGreen = "064E3B"; // Verde bosque Sumilisto
  const lightGreen = "E6F4EA";
  const darkSlate = "1E293B";
  const lightSlate = "F8FAFC";
  const borderGray = "CBD5E1";
  const amberColor = "B45309";
  const amberBg = "FEF3C7";

  const tableBorder = {
    top: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    bottom: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    left: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
    right: { style: BorderStyle.SINGLE, size: 1, color: borderGray },
  };

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Calibri",
            size: 22, // 11pt
            color: darkSlate,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440, // 1 inch
              bottom: 1440,
              left: 1440,
              right: 1440,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "SUMILISTO · Dossier de Inversión y Capital de Trabajo",
                    size: 18,
                    color: "64748B",
                    italics: true,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.SPACE_BETWEEN,
                children: [
                  new TextRun({
                    text: "Confidencial · Para uso exclusivo de evaluación de inversión",
                    size: 16,
                    color: "94A3B8",
                  }),
                  new TextRun({
                    text: "    Página ",
                    size: 16,
                    color: "94A3B8",
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    size: 16,
                    color: "94A3B8",
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          // ── PORTADA / TÍTULO PRINCIPAL ──
          new Paragraph({
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: "SUMILISTO",
                bold: true,
                size: 48,
                color: brandGreen,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: "INSUMOS, ENVASES Y EMPAQUES AL MAYOR",
                bold: true,
                size: 24,
                color: "047857",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 400 },
            children: [
              new TextRun({
                text: "DOSSIER ESTRATÉGICO Y FINANCIERO DE INVERSIÓN",
                bold: true,
                size: 32,
                color: darkSlate,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 400 },
            children: [
              new TextRun({
                text: "Plan de Expansión Logística: Transición de Cross-Docking a Stock Propio de Alta Rotación",
                italics: true,
                size: 22,
                color: "475569",
              }),
            ],
          }),

          // Caja informativa de portada
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: lightGreen },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 2, color: brandGreen },
                      bottom: { style: BorderStyle.SINGLE, size: 2, color: brandGreen },
                      left: { style: BorderStyle.SINGLE, size: 8, color: brandGreen },
                      right: { style: BorderStyle.SINGLE, size: 2, color: brandGreen },
                    },
                    margins: { top: 200, bottom: 200, left: 250, right: 250 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Empresa: ", bold: true, color: brandGreen }),
                          new TextRun("Sumilisto (www.sumilisto.com)\n"),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Área de Cobertura: ", bold: true, color: brandGreen }),
                          new TextRun("Caracas, Guarenas, Guatire y Envíos a Nivel Nacional (Venezuela)\n"),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Propósito: ", bold: true, color: brandGreen }),
                          new TextRun("Adquisición de Capital de Trabajo para inventario propio de alta demanda.\n"),
                        ],
                      }),
                      new Paragraph({
                        children: [
                          new TextRun({ text: "Fecha: ", bold: true, color: brandGreen }),
                          new TextRun("Noviembre 2026"),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 400, after: 200 } }),

          // ── SECCIÓN 1: DIAGNÓSTICO EJECUTIVO ──
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 300, after: 150 },
            children: [
              new TextRun({
                text: "1. Diagnóstico Ejecutivo: ¿Por qué financiar Stock Propio?",
                bold: true,
                size: 28,
                color: brandGreen,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 150 },
            children: [
              new TextRun({
                text: "Actualmente, Sumilisto opera con un modelo logístico de ",
              }),
              new TextRun({ text: "Just-In-Time / Cross-Docking", bold: true }),
              new TextRun(
                ": los pedidos son confirmados y cobrados por tienda web o WhatsApp, y posteriormente se realiza el retiro de la mercancía con los proveedores mayoristas para su consolidación y despacho. Si bien este modelo eliminó el riesgo de capital muerto en la etapa de validación, hoy representa el principal cuello de botella para escalar la facturación."
              ),
            ],
          }),

          // Tabla Comparativa de Modelos
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: tableBorder,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: brandGreen },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: "Dimensión", bold: true, color: "FFFFFF" })],
                      }),
                    ],
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: brandGreen },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: "Modelo Actual (A Pedido)", bold: true, color: "FFFFFF" })],
                      }),
                    ],
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: brandGreen },
                    margins: { top: 120, bottom: 120, left: 150, right: 150 },
                    children: [
                      new Paragraph({
                        children: [new TextRun({ text: "Modelo con Inversión (Stock)", bold: true, color: "FFFFFF" })],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph({ children: [new TextRun({ text: "Logística Diaria", bold: true })] })],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph("Traslados continuos a proveedores ($5+ flete y horas en calle).")],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    shading: { type: ShadingType.CLEAR, fill: lightGreen },
                    children: [new Paragraph("Despacho inmediato desde bodega en 2h a 24h.")],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph({ children: [new TextRun({ text: "Margen de Compra", bold: true })] })],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph("Precio mayorista estándar (escalón 1, cajas sueltas).")],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    shading: { type: ShadingType.CLEAR, fill: lightGreen },
                    children: [new Paragraph("Precio distribuidor directo (+12% a +18% de margen extra).")],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph({ children: [new TextRun({ text: "Tasa de Conversión", bold: true })] })],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph("Se pierden pedidos de clientes que exigen entrega el mismo día.")],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    shading: { type: ShadingType.CLEAR, fill: lightGreen },
                    children: [new Paragraph("Captura de urgencias con entrega Express y despacho el mismo día.")],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph({ children: [new TextRun({ text: "Riesgo de Quiebre", bold: true })] })],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    children: [new Paragraph("Dependencia de existencias ajenas (riesgo de vender sin stock).")],
                  }),
                  new TableCell({
                    margins: { top: 100, bottom: 100, left: 150, right: 150 },
                    shading: { type: ShadingType.CLEAR, fill: lightGreen },
                    children: [new Paragraph("Control absoluto de inventario sincronizado en tienda web.")],
                  }),
                ],
              }),
            ],
          }),

          // Llamado de atención: Ley de Pareto
          new Paragraph({ spacing: { before: 200, after: 150 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: amberBg },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 1, color: amberColor },
                      bottom: { style: BorderStyle.SINGLE, size: 1, color: amberColor },
                      left: { style: BorderStyle.SINGLE, size: 6, color: amberColor },
                      right: { style: BorderStyle.SINGLE, size: 1, color: amberColor },
                    },
                    margins: { top: 150, bottom: 150, left: 200, right: 200 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "REGLA DE ORO DE INVENTARIO (LEY DE PARETO 80/20): ", bold: true, color: amberColor }),
                          new TextRun(
                            "La inversión NO se destina a comprar todo el catálogo. Se financia exclusivamente el inventario Tipo A (los 5 a 10 productos estrella que rotan en menos de 15 días). Los productos de baja rotación o diseños atípicos se continuarán manejando bajo pedido sin riesgo."
                          ),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          // ── SECCIÓN 2: REPORTES CLAVE A PRESENTAR ──
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 350, after: 150 },
            children: [
              new TextRun({
                text: "2. Los 5 Reportes que se deben presentar al Inversionista",
                bold: true,
                size: 28,
                color: brandGreen,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 150 },
            children: [
              new TextRun(
                "Un inversionista profesional en el sector mayorista busca tres factores esenciales: seguridad del capital, demanda real comprobada y velocidad de rotación. Estos son los cinco reportes que Sumilisto entrega con total transparencia desde su sistema:"
              ),
            ],
          }),

          // Reporte 1
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({ text: "Reporte 1: Historial de Ventas y Tracción Real (#SUMI-XXXX)", bold: true, size: 24, color: darkSlate }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun("• "),
              new TextRun({ text: "Objetivo: ", bold: true }),
              new TextRun("Demostrar que Sumilisto no es un proyecto teórico, sino una empresa en marcha con clientes que recompran.\n"),
              new TextRun("• "),
              new TextRun({ text: "Métricas auditadas: ", bold: true }),
              new TextRun("Volumen total facturado en USD, número total de pedidos cerrados con correlativos de 4 dígitos (#SUMI-XXXX), ticket promedio ($45 - $90 USD) y distribución de clientes por zonas (Caracas, Guarenas, Guatire e interior del país)."),
            ],
          }),

          // Reporte 2
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({ text: "Reporte 2: Matriz ABC de Productos y Rotación (Top Movers)", bold: true, size: 24, color: darkSlate }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun("• "),
              new TextRun({ text: "Objetivo: ", bold: true }),
              new TextRun("Probar que el dinero del inversionista se destina a productos de alta liquidez que se venden solos.\n"),
              new TextRun("• "),
              new TextRun({ text: "Métricas auditadas: ", bold: true }),
              new TextRun("Ranking de los 10 productos con mayor volumen de unidades despachadas y mayor tráfico en tienda web (cajas loncheras, domos de repostería, moldes, bolsas kraft). El 100% de los fondos financiará este grupo élite."),
            ],
          }),

          // Reporte 3
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({ text: "Reporte 3: Salto de Margen por Compra en Volumen (Spread de Ganancia)", bold: true, size: 24, color: darkSlate }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun("• "),
              new TextRun({ text: "Objetivo: ", bold: true }),
              new TextRun("Evidenciar el origen matemático del rendimiento que pagará la inversión.\n"),
              new TextRun("• "),
              new TextRun({ text: "Ejemplo de Economía Unitaria: ", bold: true }),
            ],
          }),

          // Tabla Spread Unitario
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: tableBorder,
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: darkSlate },
                    children: [new Paragraph({ children: [new TextRun({ text: "Escenario", bold: true, color: "FFFFFF" })] })],
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: darkSlate },
                    children: [new Paragraph({ children: [new TextRun({ text: "Costo de Compra", bold: true, color: "FFFFFF" })] })],
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: darkSlate },
                    children: [new Paragraph({ children: [new TextRun({ text: "PVP al Mayor", bold: true, color: "FFFFFF" })] })],
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: darkSlate },
                    children: [new Paragraph({ children: [new TextRun({ text: "Margen Bruto", bold: true, color: "FFFFFF" })] })],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph("Compra actual por paquete suelto")] }),
                  new TableCell({ children: [new Paragraph("$18.15 USD")] }),
                  new TableCell({ children: [new Paragraph("$25.90 USD")] }),
                  new TableCell({ children: [new Paragraph("30.0% ($7.75)")] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: lightGreen }, children: [new Paragraph({ children: [new TextRun({ text: "Compra por bulto/paleta con inversión", bold: true })] })] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: lightGreen }, children: [new Paragraph({ children: [new TextRun({ text: "$14.20 USD", bold: true })] })] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: lightGreen }, children: [new Paragraph("$25.90 USD")] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: lightGreen }, children: [new Paragraph({ children: [new TextRun({ text: "45.2% ($11.70)", bold: true, color: brandGreen })] })] }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 100, after: 150 }, children: [new TextRun({ text: "Resultado: ", bold: true }), new TextRun("La compra por volumen genera un margen extra de +15.2% limpio que cubre con holgura los intereses del capital.")] }),

          // Reporte 4 y 5
          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({ text: "Reporte 4: Ahorro Operativo en Fletes y Horas-Hombre", bold: true, size: 24, color: darkSlate }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun(
                "Salir a buscar mercancía todos los días genera un costo directo de $100 a $200 USD mensuales en flete de retiro ($5 por salida) y más de 40 horas al mes perdidas en tráfico y esperas. Con stock en bodega, ese costo se reduce a cero en la operación diaria y se recupera el 100% del tiempo para ventas y marketing."
              ),
            ],
          }),

          new Paragraph({
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({ text: "Reporte 5: Plan de Despliegue de Fondos (Use of Funds)", bold: true, size: 24, color: darkSlate }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun("• "),
              new TextRun({ text: "75% - Inventario Crítico: ", bold: true }),
              new TextRun("Compra directa de bultos cerrados de los Top 8 SKUs.\n"),
              new TextRun("• "),
              new TextRun({ text: "15% - Colchón de Tesorería USDT: ", bold: true }),
              new TextRun("Resguardo digital para reposiciones inmediatas sin fricción cambiaria.\n"),
              new TextRun("• "),
              new TextRun({ text: "10% - Acondicionamiento Logístico: ", bold: true }),
              new TextRun("Estantería modular de bodega, material de embalaje reforzado y precintos de seguridad."),
            ],
          }),

          // ── SECCIÓN 3: ESTRATEGIA Y % A OFRECER ──
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 350, after: 150 },
            children: [
              new TextRun({
                text: "3. Estrategia de Negociación: ¿Qué porcentaje (%) ofrecer?",
                bold: true,
                size: 28,
                color: brandGreen,
              }),
            ],
          }),

          // Alerta crítica de Equity
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: "FEE2E2" },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 1, color: "DC2626" },
                      bottom: { style: BorderStyle.SINGLE, size: 1, color: "DC2626" },
                      left: { style: BorderStyle.SINGLE, size: 6, color: "DC2626" },
                      right: { style: BorderStyle.SINGLE, size: 1, color: "DC2626" },
                    },
                    margins: { top: 150, bottom: 150, left: 200, right: 200 },
                    children: [
                      new Paragraph({
                        children: [
                          new TextRun({ text: "ADVERTENCIA FINANCIERA CRÍTICA: ", bold: true, color: "991B1B" }),
                          new TextRun(
                            "El inventario NUNCA se financia con acciones de la empresa (Equity permanente). El inventario es un activo líquido que se vende y recupera en 2 a 4 semanas. Ceder el 20%, 30% o 40% de Sumilisto por dinero que se transforma en cajas es hipotecar de por vida tus utilidades futuras."
                          ),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 200, after: 100 } }),

          // Las 3 Opciones
          new Paragraph({
            children: [
              new TextRun({
                text: "OPCIÓN A (LA MÁS RECOMENDADA): Préstamo Comercial con Interés Fijo en USD (Mutuo)",
                bold: true,
                size: 24,
                color: brandGreen,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun("• "),
              new TextRun({ text: "Cómo opera: ", bold: true }),
              new TextRun("El inversionista aporta un capital líquido (ej. $3,000 a $10,000 USD / USDT). Se acuerda un interés mensual fijo.\n"),
              new TextRun("• "),
              new TextRun({ text: "Tasa sugerida: ", bold: true }),
              new TextRun({ text: "18% a 24% anual en USD (1.5% a 2.0% mensual).", bold: true, color: brandGreen }),
              new TextRun("\n• "),
              new TextRun({ text: "Plazo y Pago: ", bold: true }),
              new TextRun("Pago de intereses mes a mes (ej. sobre $5,000 al 2% mensual = $100 USD al mes). El capital principal se devuelve íntegro a los 6 o 12 meses, o se renueva.\n"),
              new TextRun("• "),
              new TextRun({ text: "Por qué es la mejor opción para ambas partes: ", bold: true }),
              new TextRun("Para el inversionista representa un retorno 4 veces superior al de cualquier banco en el mundo, respaldado por mercancía física vendible. Para Sumilisto, conservas el 100% de las acciones, marca y utilidades crecientes."),
            ],
          }),

          new Paragraph({
            spacing: { before: 150 },
            children: [
              new TextRun({
                text: "OPCIÓN B: Participación en Margen por Lote (Stock Pool / Revenue Share)",
                bold: true,
                size: 24,
                color: darkSlate,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun("• "),
              new TextRun({ text: "Cómo opera: ", bold: true }),
              new TextRun("El inversionista financia la compra de un lote específico de productos identificables.\n"),
              new TextRun("• "),
              new TextRun({ text: "Porcentaje a ofrecer: ", bold: true }),
              new TextRun({ text: "25% al 35% de la ganancia bruta que genere ese lote específico.", bold: true }),
              new TextRun("\n• "),
              new TextRun({ text: "Tope de Retorno (Cap): ", bold: true }),
              new TextRun("El inversionista cobra su porcentaje hasta alcanzar un tope acordado de "),
              new TextRun({ text: "1.20x a 1.25x su capital", bold: true }),
              new TextRun(" (ejemplo: invierte $4,000 y se retira al cobrar $5,000 en total). Una vez alcanzado el tope, el contrato finaliza y el inventario restante es 100% de Sumilisto."),
            ],
          }),

          new Paragraph({
            spacing: { before: 150 },
            children: [
              new TextRun({
                text: "OPCIÓN C: Socio Capitalista Minoritario (Venta de Acciones / Equity)",
                bold: true,
                size: 24,
                color: "64748B",
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 150 },
            children: [
              new TextRun("• "),
              new TextRun({ text: "Cuándo se justifica: ", bold: true }),
              new TextRun("ÚNICAMENTE si el inversionista aporta valor estratégico insustituible (bodega propia sin costo de alquiler, vehículos de reparto, o contratos corporativos cerrados).\n"),
              new TextRun("• "),
              new TextRun({ text: "Porcentaje máximo: ", bold: true }),
              new TextRun({ text: "10% al 15% como techo absoluto.", bold: true }),
              new TextRun(" Jamás otorgar 20% o más. Se debe estipular el sueldo operativo del fundador ($800/mes) como gasto prioritario antes de repartir dividendos."),
            ],
          }),

          // ── SECCIÓN 4: RESGUARDO Y MITIGACIÓN DE RIESGOS ──
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 350, after: 150 },
            children: [
              new TextRun({
                text: "4. Estructura de Resguardo y Garantías (Contexto Venezuela)",
                bold: true,
                size: 28,
                color: brandGreen,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun("1. "),
              new TextRun({ text: "Garantía Real Tangible: ", bold: true }),
              new TextRun("Los empaques, domos y envases no son perecederos ni sufren merma biológica. Si la operación llegara a detenerse, la mercancía se liquida en 48 horas al costo en el mercado mayorista de Caracas, recuperando el capital.\n"),
              new TextRun("2. "),
              new TextRun({ text: "Blindaje Cambiario en USD / USDT: ", bold: true }),
              new TextRun("Los fondos y cobros se mantienen en divisas o USDT (plataforma Binance P2P / El Dorado), neutralizando el riesgo de devaluación del bolívar.\n"),
              new TextRun("3. "),
              new TextRun({ text: "Contrato Privado de Mutuo Mercantil: ", bold: true }),
              new TextRun("Acuerdo formal con reconocimiento de firmas donde se deja constancia del monto en divisas, destino exclusivo a inventario y cronograma de amortización.\n"),
              new TextRun("4. "),
              new TextRun({ text: "Transparencia de Auditoría: ", bold: true }),
              new TextRun("El inversionista puede recibir acceso de solo lectura al panel administrativo para verificar en tiempo real las entradas, salidas y estatus de los pedidos."),
            ],
          }),

          // ── SECCIÓN 5: HOJA DE RUTA Y TABLA DE NEGOCIACIÓN ──
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 350, after: 150 },
            children: [
              new TextRun({
                text: "5. Resumen de Propuestas para Llevar a la Mesa",
                bold: true,
                size: 28,
                color: brandGreen,
              }),
            ],
          }),

          // Tabla Final Resumen
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: tableBorder,
            rows: [
              new TableRow({
                children: [
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: brandGreen }, children: [new Paragraph({ children: [new TextRun({ text: "Esquema", bold: true, color: "FFFFFF" })] })] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: brandGreen }, children: [new Paragraph({ children: [new TextRun({ text: "Monto Sugerido", bold: true, color: "FFFFFF" })] })] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: brandGreen }, children: [new Paragraph({ children: [new TextRun({ text: "Retorno Inversionista", bold: true, color: "FFFFFF" })] })] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: brandGreen }, children: [new Paragraph({ children: [new TextRun({ text: "Plazo", bold: true, color: "FFFFFF" })] })] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: brandGreen }, children: [new Paragraph({ children: [new TextRun({ text: "Impacto en Sumilisto", bold: true, color: "FFFFFF" })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: lightGreen }, children: [new Paragraph({ children: [new TextRun({ text: "Opción 1: Préstamo Interés Fijo (Mutuo)", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph("$3,000 - $10,000 USD")] }),
                  new TableCell({ children: [new Paragraph("18% a 24% anual en USD (1.5% - 2% mes)")] }),
                  new TableCell({ children: [new Paragraph("6 a 12 meses")] }),
                  new TableCell({ shading: { type: ShadingType.CLEAR, fill: lightGreen }, children: [new Paragraph({ children: [new TextRun({ text: "ÓPTIMO: Mantienes 100% de la empresa.", bold: true, color: brandGreen })] })] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Opción 2: Revenue Share por Lote", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph("$3,000 - $7,000 USD")] }),
                  new TableCell({ children: [new Paragraph("25% - 35% margen bruto (tope 1.25x)")] }),
                  new TableCell({ children: [new Paragraph("4 a 8 meses")] }),
                  new TableCell({ children: [new Paragraph("BUENO: Se paga con las ventas reales del lote.")] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Opción 3: Socio Minoritario", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph("$10,000+ USD")] }),
                  new TableCell({ children: [new Paragraph("10% a 15% utilidades netas")] }),
                  new TableCell({ children: [new Paragraph("Permanente")] }),
                  new TableCell({ children: [new Paragraph("RIESGO: Cedes dividendos futuros de por vida.")] }),
                ],
              }),
            ],
          }),

          new Paragraph({ spacing: { before: 300, after: 100 } }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: "Documento preparado para la Dirección Ejecutiva de Sumilisto · Caracas, Venezuela",
                italics: true,
                size: 20,
                color: "64748B",
              }),
            ],
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath1 = path.join(process.cwd(), "Dossier_Inversion_Stock_Sumilisto.docx");
  const outPath2 = "C:\\Users\\Familia\\.gemini\\antigravity\\brain\\9baba8b0-8c57-4bf6-9457-cab894c88ec6\\Dossier_Inversion_Stock_Sumilisto.docx";

  fs.writeFileSync(outPath1, buffer);
  fs.writeFileSync(outPath2, buffer);
  console.log("Dossier generado exitosamente en:", outPath1, "y", outPath2);
}

generateDossier().catch(console.error);
