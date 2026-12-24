import { Component, inject, input, signal } from '@angular/core';
import { Decision, VueSignatureEmail } from '../../models/demande.model';
import { SignatureEmailService } from '../../services/signature-email.service';
import { messageErreur } from '../../utils/erreur';
import { FicheDemandeComponent } from '../../components/fiche-demande/fiche-demande.component';
import { PanneauDecisionComponent } from '../../components/panneau-decision/panneau-decision.component';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { SaisineJuridiqueComponent } from '../../components/saisine-juridique/saisine-juridique.component';
/** Page ouverte depuis le lien e-mail. Rien n'est signé tant qu'on ne clique pas. */
@Component({
  selector: 'app-signature-email',
  imports: [FicheDemandeComponent, PanneauDecisionComponent, LibellePipe, SaisineJuridiqueComponent],
  templateUrl: './signature-email.component.html',
  styleUrl: './signature-email.component.css',
})
export class SignatureEmailComponent {
  private service = inject(SignatureEmailService);
  jeton = input.required<string>();
  vue = signal<VueSignatureEmail | null>(null);
  resultat = signal('');
  erreur = signal('');
  occupe = signal(false);

  ngOnInit() {
    this.service.voir(this.jeton()).subscribe({
      next: v => this.vue.set(v),
      error: e => this.erreur.set(messageErreur(e)),
    });
  }

  decider(decision: Decision) {
    this.erreur.set('');
    this.occupe.set(true);
    this.service.decider(this.jeton(), decision).subscribe({
      next: r => this.resultat.set(r.statut),
      error: e => { this.occupe.set(false); this.erreur.set(messageErreur(e)); },
    });
  }
}
