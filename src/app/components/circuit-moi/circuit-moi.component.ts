import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MonCircuit } from '../../models/circuit-moi.model';
import { ProfilService } from '../../services/profil.service';
import { SessionService } from '../../services/session.service';
import { ToastService } from '../../services/toast.service';
import { messageErreur } from '../../utils/erreur';

/** Mon circuit de signature (calculé selon mon poste) + réclamation au responsable RH. */
@Component({
  selector: 'app-circuit-moi',
  imports: [FormsModule],
  templateUrl: './circuit-moi.component.html',
  styleUrl: './circuit-moi.component.css',
})
export class CircuitMoiComponent {
  private profil = inject(ProfilService);
  private toasts = inject(ToastService);
  session = inject(SessionService);

  circuit = signal<MonCircuit | null>(null);
  erreur = signal('');
  reclamation = signal('');
  occupe = signal(false);

  constructor() {
    this.profil.monCircuit().subscribe({
      next: c => this.circuit.set(c),
      error: e => this.erreur.set(messageErreur(e)),
    });
  }

  envoyer() {
    this.occupe.set(true);
    this.profil.reclamer(this.reclamation().trim()).subscribe({
      next: () => {
        this.reclamation.set('');
        this.occupe.set(false);
        this.toasts.succes('Réclamation envoyée au service RH.');
      },
      error: e => { this.occupe.set(false); this.toasts.erreur(messageErreur(e)); },
    });
  }
}