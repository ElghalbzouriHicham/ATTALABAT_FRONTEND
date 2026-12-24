import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class FichierService {
  private http = inject(HttpClient);
  private toasts = inject(ToastService);

  telecharger(url: string, nom: string) {
    this.http.get(url, { responseType: 'blob' }).subscribe({
      next: blob => {
        const lien = document.createElement('a');
        lien.href = URL.createObjectURL(blob);
        lien.download = nom;
        lien.click();
        setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
      },
      error: () => this.toasts.erreur('Téléchargement impossible.'),
    });
  }
}
