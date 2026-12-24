export interface Utilisateur {
  id: number;
  code_x3: string;
  nom: string;
  email: string;
  telephone: string;
  poste: string;
  service_code: string | null;
  actif: boolean;
  est_admin: boolean;
  est_dga: boolean;
  est_pdg: boolean;
}

export interface Collegue {
  code_x3: string;
  nom: string;
  poste: string;
  actif: boolean;      // actif dans Sage RH
  a_compte?: boolean;  // a déjà un compte Attalabat actif
}
