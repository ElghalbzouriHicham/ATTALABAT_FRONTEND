import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfilService } from '../../services/profil.service';
import { SessionService } from '../../services/session.service';
import { ToastService } from '../../services/toast.service';
import { messageErreur } from '../../utils/erreur';
import { CircuitMoiComponent } from '../../components/circuit-moi/circuit-moi.component';
import { SignatureScanComponent } from '../../components/signature-scan/signature-scan.component';
import { ModalComponent } from '../../components/modal/modal.component';

@Component({
  selector: 'app-profil',
  imports: [FormsModule, ModalComponent, SignatureScanComponent, CircuitMoiComponent],
  templateUrl: './profil.component.html',
  styleUrl: './profil.component.css',
})
export class ProfilComponent {
  private profil = inject(ProfilService);
  private toasts = inject(ToastService);
  session = inject(SessionService);

  email = this.session.utilisateur()?.email ?? '';
  telephone = this.session.utilisateur()?.telephone ?? '';
  code = '';
  aVerifier = signal(false);

  modalMdp = signal(false);
  erreurMdp = signal('');
  mdp = { ancien: '', nouveau: '', confirmation: '' };

  enregistrer() {
    this.profil.modifier({ email: this.email, telephone: this.telephone }).subscribe({
      next: r => {
        this.session.maj(r.utilisateur);
        this.aVerifier.set(r.a_verifier);
        this.toasts.succes(r.a_verifier ? 'Confirmez la nouvelle adresse avec le code.' : 'Enregistré.');
      },
      error: e => this.toasts.erreur(messageErreur(e)),
    });
  }

  confirmer() {
    this.profil.confirmerEmail(this.email, this.code).subscribe({
      next: u => {
        this.session.maj(u);
        this.aVerifier.set(false);
        this.toasts.succes('Adresse modifiée.');
      },
      error: e => this.toasts.erreur(messageErreur(e)),
    });
  }

  ouvrirMdp() {
    this.mdp = { ancien: '', nouveau: '', confirmation: '' };
    this.erreurMdp.set('');
    this.modalMdp.set(true);
  }

  changerMotDePasse() {
    if (this.mdp.nouveau.length < 8) {
      this.erreurMdp.set('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (this.mdp.nouveau !== this.mdp.confirmation) {
      this.erreurMdp.set('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }
    this.profil.changerMotDePasse(this.mdp.ancien, this.mdp.nouveau).subscribe({
      next: () => {
        this.modalMdp.set(false);
        this.toasts.succes('Mot de passe modifié.');
      },
      error: e => this.erreurMdp.set(messageErreur(e)),
    });
  }
}