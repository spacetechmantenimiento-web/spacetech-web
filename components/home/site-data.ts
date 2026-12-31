import {
  Activity,
  Bot,
  Cloud,
  Code2,
  Database,
  Globe2,
  Gauge,
  HardDrive,
  LayoutTemplate,
  MemoryStick,
  MonitorCog,
  Network,
  Power,
  ShoppingBag,
  Store,
  Thermometer,
  TriangleAlert,
  Wrench
} from "lucide-react";

export const whatsappUrl =
  "https://wa.me/525655745468?text=Hola%20Space%20Tech%2C%20quiero%20conocer%20sus%20soluciones%20tecnol%C3%B3gicas";
export const quoteWhatsappUrl =
  "https://wa.me/525655745468?text=Hola%20SpaceTech%2C%20quiero%20cotizar%20un%20proyecto%20para%20mi%20negocio.";
export const businessWhatsappUrl =
  "https://wa.me/525655745468?text=Hola%20SpaceTech%2C%20quiero%20hablar%20de%20la%20tecnolog%C3%ADa%20de%20mi%20negocio.";
export const appointmentWhatsappUrl =
  "https://wa.me/525655745468?text=Hola%2C%20quiero%20agendar%20una%20cita%20en%20Space%20Tech%20para%20un%20servicio%20t%C3%A9cnico.";
export const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Eje%201%20Nte.%20135%2C%20Moctezuma%202da%20Secc%2C%20Venustiano%20Carranza%2C%2015530%20Ciudad%20de%20M%C3%A9xico%2C%20CDMX";
export const mapsEmbedUrl =
  "https://www.google.com/maps?q=Eje%201%20Nte.%20135%2C%20Moctezuma%202da%20Secc%2C%20Venustiano%20Carranza%2C%2015530%20Ciudad%20de%20M%C3%A9xico%2C%20CDMX&output=embed";

/** Cambia a `true` para volver a mostrar Proyectos: la sección, el menú y el pie de página. */
export const mostrarProyectos: boolean = false;

export const navItems = [
  { label: "Soluciones", href: "#servicios" },
  ...(mostrarProyectos ? [{ label: "Proyectos", href: "#proyectos" }] : []),
  { label: "Soporte y PC", href: "/soporte-tecnico" },
  { label: "Nosotros", href: "#nosotros" },
  { label: "Contacto", href: "#contacto" }
];

export const serviceGroups = [
  {
    id: "tech-care",
    eyebrow: "01 / TECH CARE",
    descriptor: "Soporte técnico, reparación y mantenimiento.",
    title: "Tu equipo vuelve a funcionar como debe.",
    description: "Diagnosticamos, reparamos, mantenemos y optimizamos computadoras para que puedas volver a trabajar, estudiar, crear o jugar sin complicaciones.",
    icon: MonitorCog,
    tone: "cyan",
    needs: [
      { label: "Mi equipo está lento", icon: Gauge, focus: "performance" },
      { label: "Se calienta", icon: Thermometer, focus: "cooling" },
      { label: "No enciende", icon: Power, focus: "power" },
      { label: "Necesito mantenimiento", icon: Wrench, focus: "maintenance" },
      { label: "Quiero mejorarlo", icon: MemoryStick, focus: "upgrade" },
      { label: "Tengo un error", icon: TriangleAlert, focus: "system" }
    ],
    items: ["Diagnóstico y reparación", "Mantenimiento preventivo y correctivo", "Hardware e instalación de software", "Actualización de RAM, SSD y almacenamiento", "Optimización de equipos", "Respaldo y recuperación de información, sujetos a viabilidad", "Armado y actualización de PCs", "Gaming, trabajo, estudio y diseño", "Servicio a domicilio, sujeto a cobertura"],
    cta: "Necesito soporte técnico",
    href: "/soporte-tecnico"
  },
  {
    id: "digital",
    eyebrow: "02 / DIGITAL",
    descriptor: "Páginas web y presencia digital.",
    title: "Haz que tu negocio también funcione online.",
    description: "Diseñamos experiencias digitales profesionales, rápidas y preparadas para convertir atención en oportunidades.",
    icon: Globe2,
    tone: "blue",
    needs: [
      { label: "Necesito una página web", icon: Globe2, focus: "website" },
      { label: "Quiero vender en línea", icon: ShoppingBag, focus: "commerce" },
      { label: "Quiero mostrar mis servicios", icon: LayoutTemplate, focus: "catalog" },
      { label: "Necesito una landing page", icon: Code2, focus: "landing" },
      { label: "Quiero una presencia profesional", icon: Store, focus: "brand" }
    ],
    items: ["Páginas y sitios corporativos", "Landing pages", "Catálogos digitales", "Tiendas en línea", "SEO básico"],
    cta: "Quiero una página web",
    href: "#contacto"
  },
  {
    id: "business-systems",
    eyebrow: "03 / BUSINESS SYSTEMS",
    descriptor: "Software, POS y automatización para negocios.",
    title: "Tecnología que hace más fácil operar.",
    description: "Creamos herramientas que organizan procesos, conectan información y reducen tareas repetitivas.",
    icon: Network,
    tone: "violet",
    needs: [
      { label: "Necesito un punto de venta", icon: Store, focus: "sale" },
      { label: "Quiero automatizar procesos", icon: Bot, focus: "automation" },
      { label: "Necesito un sistema administrativo", icon: Database, focus: "administration" },
      { label: "Quiero organizar mi negocio", icon: Network, focus: "operation" },
      { label: "Necesito software a medida", icon: Code2, focus: "custom" }
    ],
    items: ["Sistemas administrativos y POS", "Automatización de procesos", "Software personalizado", "Herramientas empresariales", "Integraciones"],
    cta: "Quiero optimizar mi negocio",
    href: "#contacto"
  }
];

export const storyItems = [
  { label: "Web.", detail: "Experiencias digitales rápidas y memorables.", icon: Code2 },
  { label: "Software.", detail: "Herramientas hechas alrededor de tu operación.", icon: Database },
  { label: "Automatización.", detail: "Menos tareas repetitivas. Más enfoque.", icon: Bot },
  { label: "Infraestructura.", detail: "La base técnica que mantiene todo en marcha.", icon: HardDrive }
];

export const ecosystemNodes = [
  { label: "Soporte", icon: Wrench, position: "node-support" },
  { label: "Web", icon: Globe2, position: "node-web" },
  { label: "Software", icon: Code2, position: "node-software" },
  { label: "POS", icon: ShoppingBag, position: "node-pos" },
  { label: "Cloud", icon: Cloud, position: "node-cloud" },
  { label: "Automatización", icon: Bot, position: "node-automation" },
  { label: "Datos", icon: Database, position: "node-data" },
  { label: "Infraestructura", icon: Activity, position: "node-infrastructure" }
];

export const testimonials = [
  { quote: "Mi laptop quedó mucho más rápida y el servicio fue muy claro desde el inicio.", author: "Cliente en CDMX", service: "Optimización de equipo" },
  { quote: "Space Tech nos ayudó a tener una página profesional para nuestro negocio.", author: "Emprendedor local", service: "Desarrollo web" },
  { quote: "Me explicaron todo el proceso y recuperaron información importante de mi equipo.", author: "Cliente particular", service: "Recuperación de información" }
];
