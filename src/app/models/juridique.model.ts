import { Demande } from './demande.model';

export interface Intervention {
  id: number;
  demande_id: number;
  type: string;
  demandeur: string;
  motif: string;
  statut: 'OUVERTE' | 'CLOTUREE';
  cree_le: string;
  pdg: string;
  nb_avertis: number;
}

export interface Personne {
  id: number;
  nom: string;
  role: string;
  groupes: ('demandeur' | 'responsable' | 'circuit')[];
}

export interface Dossier extends Intervention {
  rapport: string | null;
  message: string | null;
  juriste: string | null;
  cloturee_le: string | null;
  avertis: number[];
  personnes: Personne[];
  demande: Demande;
}

export interface Cloture {
  rapport: string;
  avertis: number[];
  message: string;
}