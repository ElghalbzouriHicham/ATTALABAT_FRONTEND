import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SignatureService {
  private http = inject(HttpClient);

  ma() {
    return this.http.get<{ image: string | null }>('/api/moi/signature');
  }
  /** Extrait la signature du scan sans l'enregistrer. */
  apercu(fichier: File) {
    const corps = new FormData();
    corps.append('fichier', fichier);
    return this.http.post<{ image: string; methode: string }>('/api/moi/signature/apercu', corps);
  }
  enregistrer(image: string) {
    return this.http.put<{ image: string }>('/api/moi/signature', { image });
  }
}