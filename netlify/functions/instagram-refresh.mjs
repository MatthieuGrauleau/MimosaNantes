import { refreshToken } from "../lib/instagramToken.mjs";

// Tâche programmée : renouvelle le token Instagram chaque lundi à 4h (UTC).
// Un token renouvelé repart pour 60 jours, donc il n'expire plus tant que le site est en ligne.
// Lancement manuel possible depuis Netlify : Logs > Functions > instagram-refresh > Run now.

export default async () => {
  try {
    const seconds = await refreshToken();
    console.log(`Token Instagram renouvelé, valable ${Math.round(seconds / 86400)} jours.`);
  } catch (e) {
    console.error("Échec du renouvellement du token Instagram:", e.message);
  }
};

export const config = { schedule: "0 4 * * 1" };
