import { Pipe, PipeTransform } from '@angular/core';

const LIBELLES: Record<string, string> = {
  PROLONGATION: 'Prolongation', SOLDE: 'Solde', MODIFICATION: 'Modification',
  CREATION: 'Création', ANNULATION: 'Annulation', AUTRE: 'Autre',
  BROUILLON: 'Brouillon', EN_SIGNATURE: 'En signature', APPROUVEE: 'Approuvée',
  REJETEE: 'Refusée', ANNULEE: 'Annulée', EN_ATTENTE: 'En attente', A_VENIR: 'À venir',
  VISEE: 'Visée (à exécuter)', ARCHIVEE: 'Archivée',
};

@Pipe({ name: 'libelle' })
export class LibellePipe implements PipeTransform {
  transform(code: string): string {
    return LIBELLES[code] ?? code;
  }
}
