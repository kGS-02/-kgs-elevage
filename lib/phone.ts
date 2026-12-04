// Normalise un numéro au format international (+221 par défaut). Retourne null si invalide.
export function normalizePhone(input: string): string | null {
  let s = input.replace(/[\s.\-()]/g, "");
  if (s.startsWith("00")) s = "+" + s.slice(2);
  if (!s.startsWith("+")) {
    if (/^221\d{9}$/.test(s)) s = "+" + s;
    else if (/^\d{9}$/.test(s)) s = "+221" + s;
    else return null;
  }
  if (s.startsWith("+221") && s.length !== 13) return null;
  return /^\+[1-9]\d{7,14}$/.test(s) ? s : null;
}

// Identifiant technique de connexion dérivé du téléphone (évite les SMS payants).
export const authEmail = (phone: string) => `${phone.slice(1)}@phone.kgs-elevage.com`;
