import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Demande } from '../../models/demande.model';
import { DemandeService } from '../../services/demande.service';
import { SessionService } from '../../services/session.service';
import { messageErreur } from '../../utils/erreur';
import { IconeComponent } from '../../components/icone/icone.component';
import { StatutBadgeComponent } from '../../components/statut-badge/statut-badge.component';
import { LibellePipe } from '../../pipes/libelle.pipe';

@Component({
  selector: 'app-liste',
  imports: [DatePipe, FormsModule, RouterLink, IconeComponent, StatutBadgeComponent, LibellePipe],
  templateUrl: './liste.component.html',
  styleUrl: './liste.component.css',
})
export class ListeComponent {
  aSigner = inject(ActivatedRoute).snapshot.data['aSigner'] === true;
  demandes = signal<Demande[]>([]);
  chargement = signal(true);
  erreur = signal('');
  filtre = signal('');
  recherche = signal('');

  private session = inject(SessionService);
  prenom = computed(() => this.session.utilisateur()?.nom.split(' ')[0] ?? '');
  private readonly niveaux = ['Demandeur', 'Responsable hiérarchique', 'Responsable de service', 'DGA', 'PDG'];

  /** Nombre de niveaux franchis (sur 5), pour la barre de progression. */
  franchis(d: Demande): number {
    if (['APPROUVEE', 'VISEE', 'ARCHIVEE'].includes(d.statut)) return 5;
    const rang = this.niveaux.indexOf(d.etape?.split(' : ')[0] ?? '');
    return rang < 0 ? 0 : rang;
  }
  initiales(nom: string): string {
    return nom.split(' ').filter(Boolean).slice(0, 2).map(m => m[0]).join('').toUpperCase();
  }

  compteurs = computed(() => [
    { icone: 'liste', statut: '', titre: 'Toutes' },
    { icone: 'horloge', statut: 'EN_SIGNATURE', titre: 'En signature' },
    { icone: 'check', statut: 'APPROUVEE', titre: 'Approuvées' },
    { icone: 'croix', statut: 'REJETEE', titre: 'Refusées' },
    { icone: 'crayon', statut: 'BROUILLON', titre: 'Brouillons' },
    { icone: 'signature', statut: 'VISEE', titre: 'Visées' },
    { icone: 'check', statut: 'ARCHIVEE', titre: 'Archivées' },
  ].map(c => ({ ...c, total: this.demandes().filter(d => !c.statut || d.statut === c.statut).length })));

  visibles = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    return this.demandes().filter(d =>
      (!this.filtre() || d.statut === this.filtre()) &&
      `${d.id} ${d.type} ${d.demandeur} ${d.motif}`.toLowerCase().includes(q));
  });

  constructor() {
    const service = inject(DemandeService);
    (this.aSigner ? service.aSigner() : service.mesDemandes()).subscribe({
      next: l => { this.demandes.set(l); this.chargement.set(false); },
      error: e => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }
}
