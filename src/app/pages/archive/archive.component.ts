import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DossierArchive } from '../../models/archive.model';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { ArchiveService } from '../../services/archive.service';
import { messageErreur } from '../../utils/erreur';

@Component({
  selector: 'app-archive',
  imports: [DatePipe, FormsModule, RouterLink, LibellePipe],
  templateUrl: './archive.component.html',
})
export class ArchiveComponent {
  private service = inject(ArchiveService);
  dossiers = signal<DossierArchive[]>([]);
  recherche = signal('');
  erreur = signal('');

  visibles = computed(() => {
    const q = this.recherche().trim().toLowerCase();
    return this.dossiers().filter(d =>
      `${d.id} ${d.type} ${d.demandeur} ${d.service} ${d.motif}`.toLowerCase().includes(q));
  });

  ngOnInit() {
    this.service.liste().subscribe({
      next: l => this.dossiers.set(l),
      error: e => this.erreur.set(messageErreur(e)),
    });
  }
}