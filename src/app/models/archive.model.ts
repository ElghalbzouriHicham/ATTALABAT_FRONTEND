import { Demande } from './demande.model';

export interface DossierArchive extends Demande {
  service: string | null;
  archivee_le: string | null;
}