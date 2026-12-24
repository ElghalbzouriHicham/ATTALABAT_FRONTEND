import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { messageErreur } from '../../utils/erreur';

@Component({
  selector: 'app-inscription',
  imports: [FormsModule, RouterLink],
  templateUrl: './inscription.component.html',
  styleUrl: '../auth-commun.css',
})
export class InscriptionComponent {
  private auth = inject(AuthService);
  f = { code_x3: '', email: '', telephone: '', mot_de_passe: '' };
  code = '';
  etape = signal(1);
  attente = signal(false);
  erreur = signal('');

  demanderCode() {
    this.erreur.set('');
    this.attente.set(true);
    this.auth.demanderCode(this.f).subscribe({
      next: () => { this.attente.set(false); this.etape.set(2); },
      error: e => { this.attente.set(false); this.erreur.set(messageErreur(e)); },
    });
  }

  confirmer() {
    this.auth.confirmerInscription(this.f.email, this.code).subscribe({
      next: () => { this.erreur.set(''); this.etape.set(3); },
      error: e => this.erreur.set(messageErreur(e)),
    });
  }
}
