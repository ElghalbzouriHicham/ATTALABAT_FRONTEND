import { Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Decision, Demande } from '../../models/demande.model';
import { IconeComponent } from '../icone/icone.component';

interface OptionEcheance { date: string; qui: string; }

@Component({
  selector: 'app-panneau-decision',
  imports: [FormsModule, IconeComponent],
  templateUrl: './panneau-decision.component.html',
  styleUrl: './panneau-decision.component.css',
})
export class PanneauDecisionComponent {
  occupe = input(false);
  role = input('');
  demande = input<Demande | null>(null);
  pdg = computed(() => this.role() === 'PDG');
  finale = computed(() => this.role() === 'PDG (définitive)');
  prolongation = computed(() => this.demande()?.type === 'PROLONGATION' && !this.finale());
  aujourdhui = new Date().toISOString().slice(0, 10);
  decision = output<Decision>();
  commentaire = signal('');
  proposee = signal('');
  retenue = signal('');

  options = computed<OptionEcheance[]>(() => {
    const d = this.demande();
    if (!d || d.type !== 'PROLONGATION' || !d.nouvelle_echeance) return [];
    const cycle = Math.max(0, ...(d.signatures ?? []).map(s => s.cycle));
    const liste: OptionEcheance[] = [{ date: d.nouvelle_echeance, qui: 'Demandeur' }];
    for (const s of d.signatures ?? []) {
      if (s.cycle === cycle && s.echeance_proposee) liste.push({ date: s.echeance_proposee, qui: `${s.role} : ${s.nom}` });
    }
    return liste;
  });
  choix = computed(() => this.retenue() || this.options()[0]?.date || '');

  envoyer(approuve: boolean, definitive = false) {
    let echeance: string | null = null;
    if (approuve && this.prolongation()) echeance = (this.pdg() ? this.choix() : this.proposee()) || null;
    this.decision.emit({ approuve, definitive, commentaire: this.commentaire().trim(), echeance });
  }
}