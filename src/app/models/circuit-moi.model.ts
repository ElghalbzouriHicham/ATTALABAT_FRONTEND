export interface EtapeMonCircuit {
  role: string;
  nom: string | null;     // null : personne (poste vacant ou responsable sans compte)
  poste: string;
  interim: boolean;       // la personne assure un intérim
  anomalie: string | null;
  vacant: boolean;
}

export interface MonCircuit {
  bloque: boolean;
  vacant_poste: string | null; 
  etapes: EtapeMonCircuit[];
}