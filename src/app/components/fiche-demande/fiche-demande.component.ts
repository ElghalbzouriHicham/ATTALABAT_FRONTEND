import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Demande } from '../../models/demande.model';
import { FichierService } from '../../services/fichier.service';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { CircuitComponent } from '../circuit/circuit.component';
import { IconeComponent } from '../icone/icone.component';
import { StatutBadgeComponent } from '../statut-badge/statut-badge.component';

/** Contenu d'une demande : utilisé dans l'application et depuis le lien e-mail. */
@Component({
  selector: 'app-fiche-demande',
  imports: [DatePipe, LibellePipe, CircuitComponent, IconeComponent, StatutBadgeComponent],
  templateUrl: './fiche-demande.component.html',
  styleUrl: './fiche-demande.component.css',
})
export class FicheDemandeComponent {
  fichiers = inject(FichierService);
  demande = input.required<Demande>();
  baseFichiers = input.required<string>();
}
