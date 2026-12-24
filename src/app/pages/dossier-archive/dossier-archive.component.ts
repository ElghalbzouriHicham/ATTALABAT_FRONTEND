import { Component, inject, input, numberAttribute, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheDemandeComponent } from '../../components/fiche-demande/fiche-demande.component';
import { DossierArchive } from '../../models/archive.model';
import { ArchiveService } from '../../services/archive.service';
import { messageErreur } from '../../utils/erreur';

@Component({
  selector: 'app-dossier-archive',
  imports: [RouterLink, FicheDemandeComponent],
  templateUrl: './dossier-archive.component.html',
})
export class DossierArchiveComponent {
  private service = inject(ArchiveService);
  id = input.required({ transform: numberAttribute });
  dossier = signal<DossierArchive | null>(null);
  erreur = signal('');

  ngOnInit() {
    this.service.dossier(this.id()).subscribe({
      next: d => this.dossier.set(d),
      error: e => this.erreur.set(messageErreur(e)),
    });
  }

  imprimer() {
    window.print();
  }
}