import { readToken } from "../lib/instagramToken.mjs";

// GET /.netlify/functions/instagram -> { data: [...] } ou { error: { code, message } }

const FIELDS =
  "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_url,thumbnail_url,media_type}";

const json = (body, status, extraHeaders = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders },
  });

export default async () => {
  const { token } = await readToken();
  if (!token) {
    return json({ error: { code: 0, message: "Token Instagram non configuré sur Netlify." } }, 500);
  }

  try {
    const res = await fetch(
      `https://graph.instagram.com/me/media?fields=${FIELDS}&limit=24&access_token=${encodeURIComponent(token)}`
    );
    const data = await res.json();

    if (data.error) {
      console.error("Erreur API Instagram:", data.error.code, data.error.message);
      return json({ error: { code: data.error.code, message: data.error.message } }, 502);
    }

    // Mis en cache 1 h sur le CDN Netlify : moins d'appels à Instagram, site plus rapide.
    return json({ data: data.data || [] }, 200, {
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": "public, durable, max-age=3600, stale-while-revalidate=86400",
    });
  } catch (e) {
    console.error("Appel Instagram impossible:", e.message);
    return json({ error: { code: -1, message: "Instagram injoignable pour le moment." } }, 502);
  }
};
