export interface SignatureHistorique {
  id: number;
  demande_id: number;
  type: string;
  motif: string;
  collaborateur: string;
  code_collaborateur: string;
  role: string;
  decision: string;
  commentaire: string | null;
  canal: string | null;
  signe_le: string | null;
  statut_demande: string;
  pieces: string[];
}