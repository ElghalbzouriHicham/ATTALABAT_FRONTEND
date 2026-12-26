import { Component, effect, inject, input, model, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfilService } from '../../services/profil.service';

/** Poste du responsable vacant : le demandeur saisit l'e-mail de son supérieur, sans blocage. */
@Component({
  selector: 'app-superieur-vacant',
  imports: [FormsModule],
  templateUrl: './superieur-vacant.component.html',
  styleUrl: './superieur-vacant.component.css',
})
export class SuperieurVacantComponent {
  private profil = inject(ProfilService);

  /** Poste vacant (null : rien à saisir) et adresse saisie : lus par la page qui envoie la demande. */
  poste = model<string | null>(null);
  email = model('');
  /** Adresse déjà saisie sur la demande (nouvel envoi après un refus). */
  initial = input('');

  constructor() {
    this.profil.monCircuit().subscribe({ next: c => this.poste.set(c.vacant_poste ?? null), error: () => {} });
    effect(() => {
      const i = this.initial();
      if (i && !untracked(() => this.email())) this.email.set(i);
    });
  }
}