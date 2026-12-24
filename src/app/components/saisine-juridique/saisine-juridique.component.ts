import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JuridiqueService } from '../../services/juridique.service'
import { messageErreur } from '../../utils/erreur';

/** Bouton « Saisir le service juridique » du PDG. */
@Component({
  selector: 'app-saisine-juridique',
  imports: [FormsModule],
  templateUrl: './saisine-juridique.component.html',
})
export class SaisineJuridiqueComponent {
  private service = inject(JuridiqueService);
  url = input.required<string>();
  ouvert = signal(false);
  motif = signal('');
  occupe = signal(false);
  envoyee = signal(false);
  erreur = signal('');

  envoyer() {
    this.occupe.set(true);
    this.erreur.set('');
    this.service.saisir(this.url(), this.motif().trim()).subscribe({
      next: () => this.envoyee.set(true),
      error: e => { this.occupe.set(false); this.erreur.set(messageErreur(e)); },
    });
  }
}