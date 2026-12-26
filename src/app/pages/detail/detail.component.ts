import { Component, OnDestroy, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Decision, Demande } from '../../models/demande.model';
import { DemandeService } from '../../services/demande.service';
import { SessionService } from '../../services/session.service';
import { ToastService } from '../../services/toast.service';
import { messageErreur } from '../../utils/erreur';
import { FicheDemandeComponent } from '../../components/fiche-demande/fiche-demande.component';
import { IconeComponent } from '../../components/icone/icone.component';
import { ModalComponent } from '../../components/modal/modal.component';
import { PanneauDecisionComponent } from '../../components/panneau-decision/panneau-decision.component';
import { SaisineJuridiqueComponent } from '../../components/saisine-juridique/saisine-juridique.component';
import { emailValide } from '../../utils/email';
import { SuperieurVacantComponent } from '../../components/superieur-vacant/superieur-vacant.component';

@Component({
  selector: 'app-detail',
  imports: [RouterLink, FicheDemandeComponent, IconeComponent, ModalComponent, PanneauDecisionComponent, SaisineJuridiqueComponent, SuperieurVacantComponent],
  templateUrl: './detail.component.html',
})
export class DetailComponent implements OnDestroy {
  private service = inject(DemandeService);
  private session = inject(SessionService);
  private toasts = inject(ToastService);
  private router = inject(Router);

  id = input.required({ transform: numberAttribute });
  demande = signal<Demande | null>(null);
  erreur = signal('');
  occupe = signal(false);
  confirmation = signal(false);

  modifiable = computed(() => {
    const d = this.demande();
    return !!d && d.demandeur_id === this.session.utilisateur()?.id
      && ['BROUILLON', 'REJETEE'].includes(d.statut);
  });
  monTour = computed(() => !!this.demande()?.signatures?.some(
    s => s.statut === 'EN_ATTENTE' && s.signataire_id === this.session.utilisateur()?.id));

    /** Le PDG peut saisir le juridique dès que la demande est arrivée jusqu'à lui. */
  peutSaisir = computed(() => !!this.session.utilisateur()?.est_pdg && !!this.demande()?.signatures?.some(
    s => s.role === 'PDG' && ['EN_ATTENTE', 'APPROUVEE', 'REJETEE'].includes(s.statut)));

    /** Niveau auquel je dois signer (vide si ce n'est pas mon tour). */
  monRole = computed(() => this.demande()?.signatures?.find(
    s => s.statut === 'EN_ATTENTE' && s.signataire_id === this.session.utilisateur()?.id)?.role ?? '');

  /** Création dans X3 (robot) : actif, en attente du PDF, prête à signer. */
  x3Actif = computed(() => !!this.demande()?.x3?.actif);
  x3EnCours = computed(() => ['EN_COURS', 'NUMERO_RECU'].includes(this.demande()?.x3?.statut ?? ''));
  /** Poste du responsable vacant : adresse du supérieur saisie par le demandeur (obligatoire pour envoyer). */
  superieurEmail = signal('');
  posteVacant = signal<string | null>(null);
  peutSigner = computed(() => (!this.x3Actif() || this.demande()?.x3?.statut === 'CREEE')
    && (!this.posteVacant() || emailValide(this.superieurEmail())));
  private sondage = setInterval(() => {
    if (this.x3EnCours()) this.service.detail(this.id()).subscribe({ next: d => this.demande.set(d), error: () => {} });
  }, 3000);

  ngOnInit() {
    this.service.detail(this.id()).subscribe({
      next: d => this.demande.set(d),
      error: e => this.erreur.set(messageErreur(e)),
    });
  }
  ngOnDestroy() {
    clearInterval(this.sondage);
  }
  creerX3() {
    this.appliquer(this.service.creerDansX3(this.id()), 'Demande envoyée à X3 : création en cours.');
  }

  private appliquer(requete: Observable<Demande>, message: string) {
    this.occupe.set(true);
    requete.subscribe({
      next: d => {
        this.demande.set(d);
        this.occupe.set(false);
        this.toasts.succes(message);
        this.service.aSigner().subscribe({ error: () => {} });
      },
      error: e => { this.occupe.set(false); this.toasts.erreur(messageErreur(e)); },
    });
  }

  soumettre() {
    this.appliquer(this.service.soumettre(this.id(), this.posteVacant() ? this.superieurEmail().trim() : undefined), 'Demande envoyée.');
  }
  decider(decision: Decision) {
    this.appliquer(this.service.decider(this.id(), decision), 'Décision enregistrée.');
  }
  joindre(e: Event) {
    const champ = e.target as HTMLInputElement;
    const fichier = champ.files?.[0];
    champ.value = '';
    if (fichier) this.appliquer(this.service.joindre(this.id(), fichier), 'Fichier ajouté.');
  }
  annuler() {
    this.confirmation.set(false);
    this.service.annuler(this.id()).subscribe({
      next: () => { this.toasts.succes('Demande annulée.'); this.router.navigateByUrl('/demandes'); },
      error: e => this.toasts.erreur(messageErreur(e)),
    });
  }
  imprimer() {
    window.print();
  }
}
