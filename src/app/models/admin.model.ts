import { Utilisateur } from './utilisateur.model';

export interface ServiceEntreprise {
  code: string;
  intitule: string;
  responsable_code: string | null;
}

export interface RegleBlocage {
  code: string;
  libelle: string;
  service_code: string | null;
  delai_jours: number;
  actif: boolean;
}

export interface DonneesAdmin {
  utilisateurs: Utilisateur[];
  services: ServiceEntreprise[];
  regles: RegleBlocage[];
}
