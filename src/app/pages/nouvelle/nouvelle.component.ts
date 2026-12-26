import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  GroupeBlocage, LigneBlocage, PieceChoisie, TypeDemande,
} from '../../models/demande.model';
import { DemandeService } from '../../services/demande.service';
import { ToastService } from '../../services/toast.service';
import { messageErreur } from '../../utils/erreur';
import { IconeComponent } from '../../components/icone/icone.component';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { emailValide } from '../../utils/email';
import { SuperieurVacantComponent } from '../../components/superieur-vacant/superieur-vacant.component';
@Component({
  selector: 'app-nouvelle',
  imports: [FormsModule, IconeComponent, LibellePipe, SuperieurVacantComponent],
  templateUrl: './nouvelle.component.html',
  styleUrl: './nouvelle.component.css',
})
export class NouvelleComponent {
  private service = inject(DemandeService);
  private toasts = inject(ToastService);
  private router = inject(Router);

  readonly types: { code: TypeDemande; icone: string; aide: string }[] = [
    { code: 'PROLONGATION', icone: 'horloge', aide: 'Repousser une échéance' },
    { code: 'SOLDE', icone: 'check', aide: 'Clôturer des pièces' },
    { code: 'MODIFICATION', icone: 'crayon', aide: 'Corriger une pièce' },
    { code: 'CREATION', icone: 'plus', aide: 'Créer un élément' },
    { code: 'ANNULATION', icone: 'interdit', aide: 'Annuler une pièce' },
    { code: 'AUTRE', icone: 'points', aide: 'Autre besoin' },
  ];
  readonly aujourdhui = new Date().toISOString().slice(0, 10);

  type = signal<TypeDemande>('PROLONGATION');
  avecBlocages = computed(() => ['PROLONGATION', 'SOLDE'].includes(this.type()));
  groupes = signal<GroupeBlocage[]>([]);
  selection = signal<PieceChoisie[]>([]);
  ouvert = signal('');
  filtre = signal('');
  chargement = signal(false);
  envoi = signal(false);
  erreur = signal('');
  fichiers = signal<File[]>([]);
  motif = signal('');
  echeance = signal('');
  infoNom = signal('');
  infoEmail = signal('');
  condition = signal('');
  saisie = signal('');
  sujetLibre = signal('');
  x3Actif = signal(false);
    /** Poste du responsable vacant : adresse du supérieur saisie par le demandeur (sans blocage). */
  superieurEmail = signal('');
  posteVacant = signal<string | null>(null);
  vacantSansEmail = computed(() => !!this.posteVacant() && !emailValide(this.superieurEmail()));
  typePiece = signal('DA');
  sujetModifie = signal<string | null>(null);
  sujetFinal = computed(() => this.sujetModifie() ?? this.sujet());
  private saisies = computed(() => this.saisie().split('\n').map(n => n.trim()).filter(Boolean));
  nbPieces = computed(() => this.avecBlocages() ? this.selection().length : this.saisies().length);

    /** Sujet affiché (même règle que le serveur) : « Prolongation de la DA175523 ». Pour « Autre » : le sujet saisi. */
  sujet = computed(() => {
    const type = this.type();
    if (type === 'AUTRE') return this.sujetLibre().trim();
    const libelle: Record<string, string> = { PROLONGATION: 'Prolongation', SOLDE: 'Solde', MODIFICATION: 'Modification',
      CREATION: 'Création', ANNULATION: 'Annulation' };
    const pieces = this.avecBlocages() ? this.selection().map(p => ({ t: p.type_piece, n: p.numero }))
      : this.saisies().map(n => ({ t: this.typePiece(), n }));
    if (!pieces.length) return libelle[type] ?? '';
    if (pieces.length === 1) return `${libelle[type]} ${['BC', 'BR', 'BL'].includes(pieces[0].t) ? 'du' : 'de la'} ${pieces[0].n}`;
    const liste = pieces.slice(0, 4).map(p => p.n).join(', ') + (pieces.length > 4 ? ` (+${pieces.length - 4})` : '');
    return `${libelle[type]} des pièces ${liste}`;
  });

  /** Ce qui manque avant de pouvoir enregistrer (vide = prêt). */
  manque = computed(() => {
    const type = this.type();
    if (!['CREATION', 'AUTRE'].includes(type) && !this.nbPieces()) return 'Sélectionnez au moins une pièce.';
    if (type === 'PROLONGATION' && this.echeance() <= this.aujourdhui) return 'Choisissez une date future.';
    if (type === 'PROLONGATION' && this.infoEmail().trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.infoEmail().trim()))
      return 'L\'e-mail de la personne à informer est invalide.';
    if (type === 'AUTRE' && this.sujetLibre().trim().length < 3) return 'Saisissez le sujet de la demande.';
    if (this.motif().trim().length < 5) return 'Saisissez le motif (5 caractères minimum).';
    return '';
  });

  constructor() {
    this.service.x3Etat().subscribe({ next: r => this.x3Actif.set(r.actif), error: () => {} });
    this.choisir('PROLONGATION');
  }

  choisir(type: TypeDemande) {
    this.type.set(type);
    this.selection.set([]);
    this.groupes.set([]);
    this.ouvert.set('');
    this.erreur.set('');
    this.chargement.set(false);
    if (!this.avecBlocages()) return;
    this.chargement.set(true);
    this.service.blocages(type).subscribe({
      next: g => { if (this.type() === type) { this.groupes.set(g); this.chargement.set(false); } },
      error: e => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }

  basculerGroupe(regle: string) {
    this.filtre.set('');
    this.ouvert.update(o => o === regle ? '' : regle);
  }
  visibles(g: GroupeBlocage): LigneBlocage[] {
    const q = this.filtre().toLowerCase();
    return g.pieces.filter(p => `${p.numero} ${p.info}`.toLowerCase().includes(q)).slice(0, 100);
  }
  nbCoches(g: GroupeBlocage): number {
    return this.selection().filter(c => c.regle === g.regle).length;
  }
  coche(g: GroupeBlocage, p: LigneBlocage): boolean {
    return this.selection().some(c => c.regle === g.regle && c.numero === p.numero);
  }
  basculer(g: GroupeBlocage, p: LigneBlocage) {
    this.selection.update(s => this.coche(g, p)
      ? s.filter(c => !(c.regle === g.regle && c.numero === p.numero))
      : [...s, { numero: p.numero, type_piece: g.type_piece, regle: g.regle }]);
  }

  ajouterFichiers(e: Event) {
    const champ = e.target as HTMLInputElement;
    this.fichiers.update(f => [...f, ...Array.from(champ.files ?? [])]);
    champ.value = '';
  }
  retirerFichier(index: number) {
    this.fichiers.update(f => f.filter((_, i) => i !== index));
  }

  async enregistrer(soumettre: boolean, creerX3 = false) {
    this.erreur.set('');
    this.envoi.set(true);
    const pieces = this.avecBlocages() ? this.selection()
      : this.saisies().map(numero => ({ numero, type_piece: this.typePiece(), regle: null }));
    let id: number | undefined;
    try {
      const d = await firstValueFrom(this.service.creer({
        type: this.type(), motif: this.motif().trim(), pieces,
        sujet: this.type() === 'AUTRE' ? this.sujetLibre().trim() : null,
        nouvelle_echeance: this.type() === 'PROLONGATION' ? this.echeance() : null,
        info_nom: this.type() === 'PROLONGATION' ? this.infoNom().trim() || null : null,
        info_email: this.type() === 'PROLONGATION' ? this.infoEmail().trim() || null : null,
        condition: this.type() === 'PROLONGATION' ? this.condition().trim() || null : null,
      }));
      id = d.id;
      for (const f of this.fichiers()) await firstValueFrom(this.service.joindre(id, f));
      if (soumettre) await firstValueFrom(this.service.soumettre(id, this.posteVacant() ? this.superieurEmail().trim() : undefined));
      if (creerX3) await firstValueFrom(this.service.creerDansX3(id));
      this.toasts.succes(soumettre ? 'Demande signée et envoyée.' : creerX3 ? 'Demande envoyée à X3 : création en cours.' : 'Brouillon enregistré.');
      this.router.navigate(['/demandes', id]);
    } catch (e: any) {
      // le brouillon existe déjà : on l'ouvre pour corriger sans créer de doublon
      if (id) { this.toasts.erreur(messageErreur(e)); this.router.navigate(['/demandes', id]); }
      else this.erreur.set(messageErreur(e));
    } finally {
      this.envoi.set(false);
    }
  }
}
