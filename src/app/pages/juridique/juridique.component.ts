import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Intervention } from '../../models/juridique.model';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { JuridiqueService } from '../../services/juridique.service';
import { messageErreur } from '../../utils/erreur';

@Component({
  selector: 'app-juridique',
  imports: [DatePipe, RouterLink, LibellePipe],
  templateUrl: './juridique.component.html',
})
export class JuridiqueComponent {
  private service = inject(JuridiqueService);
  dossiers = signal<Intervention[] | null>(null);
  erreur = signal('');

  ngOnInit() {
    this.service.liste().subscribe({
      next: l => this.dossiers.set(l),
      error: e => this.erreur.set(messageErreur(e)),
    });
  }
}