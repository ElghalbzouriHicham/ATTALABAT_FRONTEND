import { HttpClient } from '@angular/common/http';
import { DatePipe, NgTemplateOutlet, formatDate } from '@angular/common';
import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Demande } from '../../models/demande.model';
import { FichierService } from '../../services/fichier.service';
import { Cachet, PdfPagesService } from '../../services/pdf-pages.service';
import { LibellePipe } from '../../pipes/libelle.pipe';
import { CircuitComponent } from '../circuit/circuit.component';
import { IconeComponent } from '../icone/icone.component';
import { StatutBadgeComponent } from '../statut-badge/statut-badge.component';

/** Contenu d'une demande : utilisé dans l'application et depuis le lien e-mail. */
@Component({
  selector: 'app-fiche-demande',
  imports: [DatePipe, NgTemplateOutlet, LibellePipe, CircuitComponent, IconeComponent, StatutBadgeComponent],
  templateUrl: './fiche-demande.component.html',
  styleUrl: './fiche-demande.component.css',
})
export class FicheDemandeComponent {
  fichiers = inject(FichierService);
  private http = inject(HttpClient);
  private pdf = inject(PdfPagesService);

  demande = input.required<Demande>();
  baseFichiers = input.required<string>();

  /** Pages du PDF créé par X3, avec son tableau de signatures rempli : à l'impression, elles remplacent la fiche. */
  pagesX3 = signal<string[]>([]);
  incruste = signal(false);
  preparation = signal(false);
  private blob: Blob | null = null;
  private blobId: number | null = null;
  private cle: string | null = null;
  private version = 0;

  constructor() {
    effect(() => {
      const id = this.demande().x3?.fichier_id ?? null;
      const base = this.baseFichiers();
      const cachets = this.cachets();
      // on refait le rendu quand le PDF change ou quand une signature est ajoutée
      const cle = id == null ? null : `${id}|${cachets.map(c => `${c.role}${c.date}${c.refusee}`).join(';')}`;
      if (cle === this.cle) return;
      this.cle = cle;
      if (id == null) return;
      untracked(() => this.preparer(id, `${base}/${id}`, cachets));
    });
  }

  /** Dernier envoi de la demande : approuvé ou refusé par chaque niveau. */
  private cachets(): Cachet[] {
    const toutes = this.demande().signatures ?? [];
    const cycle = Math.max(0, ...toutes.map(s => s.cycle));
    return toutes.filter(s => s.cycle === cycle && s.signe_le && (s.statut === 'APPROUVEE' || s.statut === 'REJETEE'))
      .map(s => ({ role: s.role, nom: s.nom, date: formatDate(s.signe_le!, 'dd/MM/yyyy HH:mm', 'en-US'),
                   image: s.image ?? null, refusee: s.statut === 'REJETEE' }));
  }

  /** Page d'annexe (commentaires, échéances proposées, refus, plusieurs envois) : seulement si elle apporte quelque chose. */
  annexe(): boolean {
    const sig = this.demande().signatures ?? [];
    return !this.incruste() || !!this.demande().superieur_saisi  || sig.some(s => s.commentaire || s.echeance_proposee || s.statut === 'REJETEE' || s.cycle > 1);
  }

  /** Autres pièces jointes (le PDF de X3 est imprimé à part). */
  autresFichiers(): string {
    const d = this.demande();
    return (d.fichiers ?? []).filter(f => f.id !== d.x3?.fichier_id).map(f => f.nom).join(', ');
  }

  private async preparer(id: number, url: string, cachets: Cachet[]) {
    const version = ++this.version;
    this.preparation.set(true);
    try {
      if (this.blobId !== id || !this.blob) {
        this.blob = await firstValueFrom(this.http.get(url, { responseType: 'blob' }));
        this.blobId = id;
      }
      const r = await this.pdf.pages(this.blob, cachets);
      if (version === this.version) { this.pagesX3.set(r.images); this.incruste.set(r.incruste); }
    } catch {
      // PDF illisible : on imprime la fiche habituelle
      if (version === this.version) { this.pagesX3.set([]); this.incruste.set(false); }
    } finally {
      if (version === this.version) this.preparation.set(false);
    }
  }
}