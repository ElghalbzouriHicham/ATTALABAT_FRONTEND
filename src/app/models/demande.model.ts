export type TypeDemande =
  'PROLONGATION' | 'SOLDE' | 'MODIFICATION' | 'CREATION' | 'ANNULATION' | 'AUTRE';

export interface LigneBlocage {
  numero: string;
  date: string | null;
  nb_jours: number | null;
  info: string;
}

export interface GroupeBlocage {
  regle: string;
  libelle: string;
  type_piece: string;
  delai_jours: number;
  pieces: LigneBlocage[];
  erreur: string | null;
}

export interface PieceChoisie {
  numero: string;
  type_piece: string;
  regle: string | null;
}

export interface Signature {
  cycle: number;
  role: string;
  nom: string;
  statut: string;
  commentaire: string | null;
  canal: string | null;
  signe_le: string | null;
  signataire_id: number;
  echeance_proposee?: string | null;
  image?: string | null;
}

export interface Demande {
  id: number;
  type: TypeDemande;
  statut: string;
  motif: string;
  cree_le: string;
  demandeur: string;
  sujet?: string | null;
  x3?: EtatX3;
  nouvelle_echeance: string | null;
  echeance_validee?: string | null;
  etape: string | null;
  demandeur_id?: number;
  condition?: string | null;          // prolongation : condition indiquée par le demandeur
  info?: { nom: string | null; email: string } | null;  // personne informée de la prolongation
  superieur_saisi?: { email: string; nom: string | null; postes: string } | null;  // poste du responsable vacant : adresse saisie par le demandeur
  contact?: { email: string; telephone: string };
  pieces?: { numero: string; type_piece: string; instantane: LigneBlocage | null }[];
  fichiers?: { id: number; nom: string; taille: number }[];
  signatures?: Signature[];
}

export interface NouvelleDemande {
  type: TypeDemande;
  motif: string;
  sujet?: string | null;   // saisi seulement pour le type « Autre »
  nouvelle_echeance: string | null;
  info_nom?: string | null;
  info_email?: string | null;
  condition?: string | null;
  pieces: PieceChoisie[];
}
export interface EtatX3 {
  actif: boolean;                 // la création dans X3 est activée côté serveur
  statut: 'EN_COURS' | 'NUMERO_RECU' | 'CREEE' | 'ERREUR' | null;
  numero: string | null;          // n° de la demande créée dans X3
  erreur: string | null;
  fichier_id: number | null;      // PDF de la demande X3, dans les pièces jointes
}
export interface Decision {
  approuve: boolean;
  commentaire: string;
  echeance?: string | null;
  definitive?: boolean;
}

export interface VueSignatureEmail {
  signataire: string;
  role: string;
  demande: Demande;
}
