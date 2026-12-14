const pages = {
  work: ["Caso de estudio no encontrado.", "/es#work", "Volver al trabajo seleccionado"],
  cv: ["CV no encontrado.", "/es/cv", "Volver a los CV"],
  writing: ["Artículo no encontrado.", "/es/writing", "Volver a los artículos"],
  other: ["Página no encontrada.", "/es#work", "Volver al trabajo seleccionado"],
} as const;

export async function GET(_request: Request, { params }: { params: Promise<{ missing: string[] }> }) {
  const { missing } = await params;
  const kind = missing[0] === "no-encontrado" ? missing[1] : missing[0];
  const [title, href, label] = pages[kind === "cv" || kind === "work" || kind === "writing" ? kind : "other"];
  // This response must work before hydration, on repeat requests and without JS.
  // Interpolate only fixed localized strings, never the incoming path.
  return new Response(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>${title} | Jorge Gasca</title><style>:root{color-scheme:light dark}body{font:1.1rem/1.6 system-ui,sans-serif;max-width:64rem;margin:auto;padding:clamp(1rem,5vw,4rem)}header{border-bottom:1px solid;padding-block:1rem}a{color:inherit;text-underline-offset:.2em}main{margin-block:12vh}h1{font:clamp(2.5rem,7vw,5rem)/1.1 Georgia,serif}nav{display:flex;flex-wrap:wrap;gap:1.5rem}a:focus-visible{outline:3px solid;outline-offset:4px}</style></head><body><header><a href="/es">Jorge Gasca</a></header><main><p>404 / No encontrado</p><h1>${title}</h1><p>Esa dirección no forma parte del portafolio publicado.</p><a href="${href}">${label}</a></main><nav aria-label="Navegación de recuperación"><a href="/es">Inicio</a><a href="/es/cv">CV</a><a href="/es/writing">Artículos</a><a href="/es#contact">Contacto</a></nav></body></html>`, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8", "Content-Language": "es", "X-Robots-Tag": "noindex, follow" },
  });
}
