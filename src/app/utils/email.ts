/** Vérification simple d'une adresse e-mail saisie (la vraie vérification se fait côté serveur). */
export const emailValide = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());