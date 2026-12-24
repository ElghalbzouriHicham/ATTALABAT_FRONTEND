import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SessionService } from '../../services/session.service';
import { messageErreur } from '../../utils/erreur';

@Component({
  selector: 'app-connexion',
  imports: [FormsModule, RouterLink],
  templateUrl: './connexion.component.html',
  styleUrl: '../auth-commun.css',
})
export class ConnexionComponent {
  private auth = inject(AuthService);
  private session = inject(SessionService);
  email = '';
  mot_de_passe = '';
  erreur = signal('');
  attente = signal(false);

  envoyer() {
    this.erreur.set('');
    this.attente.set(true);
    this.auth.connexion(this.email, this.mot_de_passe).subscribe({
      next: r => this.session.ouvrir(r.jeton, r.utilisateur),
      error: e => { this.attente.set(false); this.erreur.set(messageErreur(e)); },
    });
  }
}
