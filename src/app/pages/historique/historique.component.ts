import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SignatureHistorique } from '../../models/historique.model';
import { HistoriqueService } from '../../services/historique.service';
import { messageErreur } from '../../utils/erreur';
import { IconeComponent } from '../../components/icone/icone.component';
import { StatutBadgeComponent } from '../../components/statut-badge/statut-badge.component';
import { LibellePipe } from '../../pipes/libelle.pipe';

@Component({
  selector: 'app-historique',
  imports: [DatePipe, FormsModule, RouterLink, IconeComponent, StatutBadgeComponent, LibellePipe],
  templateUrl: './historique.component.html',
  styleUrl: './historique.component.css',
})
export class HistoriqueComponent {
  signatures = signal<SignatureHistorique[]>([]);
  chargement = signal(true);
  erreur = signal('');
  collaborateur = signal('');
  decision = signal('');
  du = signal('');
  au = signal('');

  collaborateurs = computed(() =>
    [...new Map(this.signatures().map(s => [s.code_collaborateur, s.collaborateur]))]
      .sort((a, b) => a[1].localeCompare(b[1])));

  visibles = computed(() => this.signatures().filter(s => {
    const jour = s.signe_le?.slice(0, 10) ?? '';
    return (!this.collaborateur() || s.code_collaborateur === this.collaborateur())
      && (!this.decision() || s.decision === this.decision())
      && (!this.du() || jour >= this.du())
      && (!this.au() || jour <= this.au());
  }));
  approuvees = computed(() => this.visibles().filter(s => s.decision === 'APPROUVEE').length);

  constructor() {
    inject(HistoriqueService).mesSignatures().subscribe({
      next: l => { this.signatures.set(l); this.chargement.set(false); },
      error: e => { this.erreur.set(messageErreur(e)); this.chargement.set(false); },
    });
  }

  /** Fichier lisible par Excel. */
  exporter() {
    const cellule = (v: unknown) => {
      let t = String(v ?? '');
      if (/^[=+@-]/.test(t)) t = "'" + t;  // pas de formule exécutée à l'ouverture
      return `"${t.replace(/"/g, '""')}"`;
    };
    const lignes = [
      ['Date', 'Demande', 'Type', 'Collaborateur', 'Ma décision', 'Commentaire', 'Pièces', 'Statut actuel'],
      ...this.visibles().map(s => [s.signe_le?.replace('T', ' ').slice(0, 16), s.demande_id, s.type,
        s.collaborateur, s.decision, s.commentaire, s.pieces.join(' '), s.statut_demande]),
    ];
    const csv = '\ufeff' + lignes.map(l => l.map(cellule).join(';')).join('\r\n');
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    lien.download = 'mes-signatures.csv';
    lien.click();
    setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
  }
}