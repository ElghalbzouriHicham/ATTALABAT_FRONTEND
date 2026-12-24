import { Component, inject, output, signal } from '@angular/core';
import { SignatureService } from '../../services/signature.service';
import { ToastService } from '../../services/toast.service';
import { messageErreur } from '../../utils/erreur';

/** Envoi du scan de signature, aperçu à fond transparent, puis confirmation. */
@Component({
  selector: 'app-signature-scan',
  templateUrl: './signature-scan.component.html',
  styleUrl: './signature-scan.component.css',
})
export class SignatureScanComponent {
  private service = inject(SignatureService);
  private toasts = inject(ToastService);

  actuelle = signal<string | null>(null);
  apercu = signal<string | null>(null);
  occupe = signal(false);
  erreur = signal('');
  enregistree = output<void>();

  constructor() {
    this.service.ma().subscribe({ next: r => this.actuelle.set(r.image), error: () => {} });
  }

  choisir(e: Event) {
    const champ = e.target as HTMLInputElement;
    const fichier = champ.files?.[0];
    champ.value = '';
    if (!fichier) return;
    this.erreur.set('');
    this.apercu.set(null);
    this.occupe.set(true);
    this.service.apercu(fichier).subscribe({
      next: r => { this.apercu.set(r.image); this.occupe.set(false); },
      error: e => { this.erreur.set(messageErreur(e)); this.occupe.set(false); },
    });
  }

  confirmer() {
    const image = this.apercu();
    if (!image) return;
    this.occupe.set(true);
    this.service.enregistrer(image).subscribe({
      next: r => {
        this.actuelle.set(r.image);
        this.apercu.set(null);
        this.occupe.set(false);
        this.toasts.succes('Signature enregistrée.');
        this.enregistree.emit();
      },
      error: e => { this.erreur.set(messageErreur(e)); this.occupe.set(false); },
    });
  }
}