import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FicheDemandeComponent } from '../../components/fiche-demande/fiche-demande.component';
import { Dossier, Personne } from '../../models/juridique.model';
import { JuridiqueService } from '../../services/juridique.service';
import { messageErreur } from '../../utils/erreur';

@Component({
  selector: 'app-intervention',
  imports: [DatePipe, FormsModule, RouterLink, FicheDemandeComponent],
  templateUrl: './intervention.component.html',
  styleUrl: './intervention.component.css',
})
export class InterventionComponent {
  service = inject(JuridiqueService);
  id = input.required({ transform: numberAttribute });
  dossier = signal<Dossier | null>(null);
  erreur = signal('');
  occupe = signal(false);

  rapport = signal('');
  message = signal('');
  avertis = signal<number[]>([]);

  nomsAvertis = computed(() => {
    const d = this.dossier();
    return d?.personnes.filter(p => d.avertis.includes(p.id)).map(p => p.nom).join(', ') || 'aucune';
  });

  ngOnInit() {
    this.service.droits().subscribe({ error: () => {} });
    this.charger();
  }

  private charger() {
    this.service.dossier(this.id()).subscribe({
      next: d => this.dossier.set(d),
      error: e => this.erreur.set(messageErreur(e)),
    });
  }

  basculer(id: number) {
    this.avertis.update(l => l.includes(id) ? l.filter(x => x !== id) : [...l, id]);
  }

  choisir(groupe: Personne['groupes'][number] | null) {
    const personnes = this.dossier()!.personnes;
    this.avertis.set(groupe ? personnes.filter(p => p.groupes.includes(groupe)).map(p => p.id) : []);
  }

  cloturer() {
    this.occupe.set(true);
    this.erreur.set('');
    const avertis = this.avertis();
    this.service.cloturer(this.id(), {
      rapport: this.rapport().trim(), avertis, message: avertis.length ? this.message().trim() : '',
    }).subscribe({
      next: () => this.charger(),
      error: e => { this.occupe.set(false); this.erreur.set(messageErreur(e)); },
    });
  }
}