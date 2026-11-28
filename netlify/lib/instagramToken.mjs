import { getStore } from "@netlify/blobs";

// Le token Instagram vit côté serveur uniquement (jamais dans le JS public).
// - INSTAGRAM_TOKEN (variable d'env Netlify) = token de départ.
// - Le token renouvelé chaque semaine est stocké dans Netlify Blobs.
// Si tu colles un nouveau token dans INSTAGRAM_TOKEN, il reprend la main automatiquement.

const STORE_NAME = "instagram";
const KEY = "token";

export async function readToken() {
  const envToken = process.env.INSTAGRAM_TOKEN;
  let store = null;
  let saved = null;
  try {
    store = getStore(STORE_NAME);
    saved = await store.get(KEY, { type: "json" });
  } catch (e) {
    // Hors Netlify (ex. tests locaux sans "netlify dev") : on utilise juste INSTAGRAM_TOKEN.
    console.warn("Netlify Blobs indisponible, utilisation de INSTAGRAM_TOKEN:", e.message);
  }
  if (saved && saved.token && saved.seed === envToken) {
    return { store, token: saved.token, saved };
  }
  return { store, token: envToken, saved: null };
}

export async function refreshToken() {
  const { store, token } = await readToken();
  if (!token) throw new Error("INSTAGRAM_TOKEN n'est pas défini dans Netlify.");

  const res = await fetch(
    "https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=" +
      encodeURIComponent(token)
  );
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error ? data.error.message : "HTTP " + res.status);
  }

  if (!store) throw new Error("Netlify Blobs indisponible : impossible de sauvegarder le nouveau token.");
  await store.setJSON(KEY, {
    token: data.access_token,
    seed: process.env.INSTAGRAM_TOKEN,
    refreshedAt: new Date().toISOString(),
    expiresInSeconds: data.expires_in,
  });
  return data.expires_in;
}
