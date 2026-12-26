import { HttpClient, HttpErrorResponse } from '@angular/common/http';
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
      error: async (e: HttpErrorResponse) => this.toasts.erreur(await this.message(e)),
    });
  }

  /** Avec responseType « blob », le détail de l'erreur du serveur arrive lui aussi en blob : on le lit. */
  private async message(e: HttpErrorResponse): Promise<string> {
    try {
      const detail = JSON.parse(await (e.error as Blob).text()).detail;
      if (typeof detail === 'string' && detail) return detail;
    } catch { /* pas de détail lisible */ }
    return 'Téléchargement impossible.';
  }
}