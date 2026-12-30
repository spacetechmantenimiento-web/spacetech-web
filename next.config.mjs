/**
 * Solo para "npm run dev": las escenas piden sus estilos siempre con el mismo nombre y Safari reutiliza los viejos,
 * aun al recargar. Aquí cada petición lleva un número distinto. En producción no hace falta: el nombre cambia solo.
 * Next copia esta función al navegador, por eso no puede usar nada de afuera.
 */
function freshStyles(linkTag) {
  const href = linkTag.getAttribute("href");
  const fresh = href + "?v=" + Date.now();
  // Marca vacía con el nombre original: así Next encuentra estos estilos cuando guardas un cambio.
  const mark = document.createElement("style");
  mark.setAttribute("data-href", href);
  document.head.appendChild(mark);
  if (typeof _N_E_STYLE_LOAD === "function") {
    const { onload, onerror } = linkTag;
    _N_E_STYLE_LOAD(fresh).then(() => onload?.call(linkTag, { type: "load" }), () => onerror?.call(linkTag, {}));
  } else {
    linkTag.href = fresh;
    document.head.appendChild(linkTag);
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Oculta solo la insignia de desarrollo, que tapaba el porcentaje de la escena.
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"]
  },
  webpack(config, { dev, isServer }) {
    if (dev && !isServer) {
      for (const plugin of config.plugins) {
        if (plugin?.constructor?.name === "NextMiniCssExtractPlugin") plugin.runtimeOptions.insert = freshStyles;
      }
    }
    return config;
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
        ]
      }
    ];
  }
};

export default nextConfig;
