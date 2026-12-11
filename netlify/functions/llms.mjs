// Serves /llms.txt: a plain-language summary for AI assistants (llmstxt.org), including every
// live shop product from Salubrious HQ. The shop renders products with JavaScript, which most
// AI crawlers do not run, so this is how they can see the catalog.
const BASE = "https://salubriousbotanica.com";
const HQ = "https://salubrious-admin.netlify.app";
const clean = (s) => String(s || "").replace(/\s*—\s*/g, ", ").replace(/\s+/g, " ").trim();
const usd = (cents) => `$${(cents / 100).toFixed(2).replace(/\.00$/, "")}`;

export default async () => {
  let products = [];
  try {
    const r = await fetch(`${HQ}/api/public/products`, { signal: AbortSignal.timeout(6000) });
    if (r.ok) products = (await r.json()).products || [];
  } catch {}

  const byCat = {};
  for (const p of products) {
    if (!p || !p.id || !p.name) continue;
    const cat = p.category || "Other";
    if (!byCat[cat]) byCat[cat] = [];
    byCat[cat].push(p);
  }
  const shop = Object.entries(byCat).flatMap(([cat, list]) => [
    `### ${cat}`,
    ...list.map((p) => {
      const bits = [usd(p.price), p.format === "digital" ? "digital download" : "ships within the US"];
      if (p.inStock === false) bits.push("currently unavailable");
      const url = `${BASE}/product/?id=${encodeURIComponent(p.id)}`;
      return `- [${clean(p.name)}](${url}) (${bits.join(", ")}): ${clean(p.short)} ${clean(p.description)}`.trim();
    }),
    "",
  ]);

  const text = [
    "# Salubrious Botanica",
    "",
    "> Salubrious Botanica is the non-clinical life strategy and intentional-living home of T. Nicole Ellis, LCSW, BCD, MAC, CSAC. It offers life strategy for high-achieving women (virtual sessions, group programs and retreats), wellness and life-phase guidance, and an online shop of prompted journals, guides and workbooks, the signature Rooted blend and staple loose herbs. It is not a traditional botanica: no candles, readings or tarot. Online only, serving the United States.",
    "",
    "## Key facts",
    "- Founder and Life Strategist: T. Nicole Ellis, LCSW, BCD, MAC, CSAC, a licensed clinical social worker with more than 20 years of clinical experience",
    "- Life strategy is a non-clinical service for personal growth, clarity and alignment. It is not therapy. For therapy, see Salubrious Therapy Solutions (https://salubrioustherapy.com)",
    "- Email: T.Nicole@salubriousbotanica.com",
    "- Phone: 757-593-2496",
    `- Book a discovery call online: ${BASE}/book/`,
    "- Wellness guidance and articles are educational, not medical advice",
    "- In a crisis, call or text 988",
    "",
    "## Life strategy programs",
    "- Rooted: The Self-Study: self-paced digital course, $47 to $197",
    "- Rooted: The Foundation: 30-day live group program, $997",
    `- [The Inner Authority Method](${BASE}/inner-authority/): signature 12-week 1:1 program for high-achieving women, by application only, $10,000 to $12,000`,
    "- Rooted: Retreat Intensive: 2 to 3 days in person (pricing coming soon)",
    "- Inner Authority Retreat Intensive: 5-day immersion (pricing coming soon)",
    "- Signature Shadow Manuals: guided digital manuals, women's and men's editions, $37",
    "",
    "## Pages",
    `- [Home](${BASE}/): overview`,
    `- [Life Strategy](${BASE}/life-strategy/): what life strategy is, how it works, programs and pricing`,
    `- [The Inner Authority Method](${BASE}/inner-authority/): the flagship 12-week 1:1 program and application`,
    `- [Wellness](${BASE}/wellness/): wellness and hormonal life-phase guidance (cycles, perimenopause, menopause and beyond)`,
    `- [Shop](${BASE}/shop/): journals, guides and workbooks, books, the Rooted blend and loose herbs`,
    `- [Free natal chart](${BASE}/astrology/): create a natal chart from birth date, time and city, with a reading for reflection`,
    `- [Book a call](${BASE}/book/): book a life strategy discovery call online`,
    `- [Our story](${BASE}/about/): about Salubrious Botanica`,
    `- [Contact](${BASE}/contact/): email, phone and message form`,
    "",
    ...(shop.length ? ["## Shop (live catalog)", "", ...shop] : []),
    "## Related",
    "- [Salubrious Therapy Solutions](https://salubrioustherapy.com/llms.txt): Nicole's licensed therapy practice in Newport News, VA",
    "",
  ].join("\n");

  return new Response(text, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
};

export const config = { path: "/llms.txt" };
