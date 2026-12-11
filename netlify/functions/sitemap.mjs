// Serves /sitemap.xml: the site's pages plus every live shop product from Salubrious HQ.
const BASE = "https://salubriousbotanica.com";
const HQ = "https://salubrious-admin.netlify.app";
const PAGES = [
  ["/", "1.0", "weekly"],
  ["/life-strategy/", "0.9", "monthly"],
  ["/inner-authority/", "0.9", "monthly"],
  ["/shop/", "0.9", "weekly"],
  ["/wellness/", "0.8", "monthly"],
  ["/book/", "0.8", "monthly"],
  ["/about/", "0.7", "monthly"],
  ["/astrology/", "0.7", "monthly"],
  ["/contact/", "0.6", "monthly"],
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async () => {
  let products = [];
  try {
    const r = await fetch(`${HQ}/api/public/products`, { signal: AbortSignal.timeout(6000) });
    if (r.ok) products = (await r.json()).products || [];
  } catch {}
  const urls = [
    ...PAGES.map(([p, pr, cf]) => `<url><loc>${BASE}${p}</loc><changefreq>${cf}</changefreq><priority>${pr}</priority></url>`),
    ...products
      .filter((p) => p && p.id)
      .map((p) => `<url><loc>${esc(`${BASE}/product/?id=${encodeURIComponent(p.id)}`)}</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, {
    headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};

export const config = { path: "/sitemap.xml" };
